// Claude Code 本机 JSONL。只串联同一轮中相邻、可归属的事件，不用会话跨度。
import {createReadStream} from 'node:fs'
import {readdir} from 'node:fs/promises'
import {createInterface} from 'node:readline'
import {createHash} from 'node:crypto'
import {homedir} from 'node:os'
import path from 'node:path'

const source='claude'
const textOf=content=>typeof content==='string' ? content.trim() :
  (Array.isArray(content)?content:[]).filter(b=>b?.type==='text' && typeof b.text==='string')
    .map(b=>b.text).join('\n').trim()
const systemText=/^(?:<(?:local-command-|command-|bash-|task-notification|system-reminder|teammate-message|ide_opened_file|ide_selection|tool_result|scheduled-task)|\[Request interrupted|This session is being continued from a previous conversation|Another Claude session sent a message:)/i
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,32)
function time(v) {
  if(typeof v==='string' && /^\d{10,13}$/.test(v)) v=Number(v)
  const ms=typeof v==='number' ? (v>=1e9 && v<1e11?v*1000:v) :
    typeof v==='string' && /^\d{4}-\d\d-\d\dT/.test(v)?Date.parse(v):NaN
  return Number.isFinite(ms) && ms>=0 && ms<8.6e15 ? Math.trunc(ms) : null
}

async function discover(dir,counts,files,parts=[]) {
  let entries
  try {entries=await readdir(dir,{withFileTypes:true})}
  catch(e) {
    if(!parts.length && e.code==='ENOENT') counts.missingDirectory=true
    else counts.readErrors++
    return
  }
  for(const entry of entries) {
    const name=entry.name, file=path.join(dir,name)
    // 不跟随软链接，不读工具输出、工作流 journal 或其他非会话文件。
    if(entry.isDirectory()) {
      if(parts.length<2 || parts[2]==='subagents' || name==='subagents')
        await discover(file,counts,files,[...parts,name])
    } else if(entry.isFile() && name.endsWith('.jsonl') && name!=='journal.jsonl') {
      const stem=name.slice(0,-6), nested=parts[2]==='subagents'
      if(parts.length>1 && !nested) continue
      const agent=nested || stem.startsWith('agent-') ? stem.replace(/^agent-/,'') : null
      files.push({file,agent,stem,parent:nested?parts[1]:null})
    }
  }
}

export async function readClaude({start,end,emit,add}) {
  const counts={files:0,sessions:0,children:0,missingDirectory:false,readErrors:0,brokenLines:0,
    missingTimestamps:0,duplicateMessages:0,userMessages:0,assistantMessages:0,
    timedTurns:0,unpairedResults:0,excludedGaps:0,untimedTurns:0,skewedTurns:0}
  const base=process.env.CLAUDE_CONFIG_DIR || path.join(homedir(),'.claude')
  const files=[], seen=new Set(), mains=new Set(), children=new Set()
  await discover(path.join(base,'projects'),counts,files)
  // 分支及旧版本子会话可能复制主会话开头。原始消息优先归主会话。
  files.sort((a,b)=>Number(!!a.agent)-Number(!!b.agent))
  for(const {file,agent,stem,parent} of files) {
    const active=new Map(), scheduled=new Set()
    function finish(id,cap) {
      const t=active.get(id)
      if(!t) return
      active.delete(id)
      if(t.answer && !t.child) {
        emit({source,id,role:'assistant',...t.answer})
        counts.assistantMessages++
      }
      // turn_duration 会混入等待，且有时完全缺失。仅作上限，绝不从它倒推开始。
      let left=Number.isFinite(cap) && cap>=0 ? cap : Infinity
      let timed=false
      for(const [from,until] of t.pieces) {
        const to=Math.min(until,from+left)
        left-=to-from
        if(to>from && to>start && from<end) {
          add({source,id,root:t.root,child:t.child,turn:t.turn,from,to})
          timed=true
        }
      }
      if(timed) counts.timedTurns++
      else if(t.begin!=null && t.begin>=start && t.begin<end) counts.untimedTurns++
    }
    function interval(t,ts) {
      const from=t.anchor
      if(t.skewed || from==null || ts==null || ts<=from) return
      if(ts-from>1800000) {counts.excludedGaps++;return}
      t.pieces.push([from,ts])
    }
    const stream=createReadStream(file,{encoding:'utf8'})
    const lines=createInterface({input:stream,crlfDelay:Infinity})
    counts.files++
    try {
      for await(const line of lines) {
        if(!line.trim()) continue
        let e
        try {e=JSON.parse(line.trimStart())} catch {
          counts.brokenLines++
          for(const id of active.keys()) finish(id)
          continue
        }
        if(!['user','assistant','system'].includes(e?.type)) continue
        const root=parent || e.sessionId || stem
        const child=!!(agent || e.isSidechain || e.agentId)
        const id=child ? root+'/agent-'+(agent || e.agentId || stem) : root
        if(e.type==='system') {
          if(e.subtype==='scheduled_task_fire') scheduled.add(id)
          if(e.subtype==='turn_duration') scheduled.delete(id)
          if(['turn_duration','compact_boundary','away_summary','api_error','local_command','scheduled_task_fire'].includes(e.subtype))
            finish(id,e.subtype==='turn_duration'?e.durationMs:null)
          continue
        }
        const m=e.message
        if(!m || (m.role && m.role!==e.type)) continue
        if(e.isCompactSummary || e.isApiErrorMessage || m.model==='<synthetic>' ||
          e.isSynthetic || /^(?:sdk|cron|scheduled|automation)/i.test(e.entrypoint||'')) {
          finish(id)
          continue
        }
        if(e.isMeta || e.isVisibleInTranscriptOnly) continue
        const blocks=Array.isArray(m.content)?m.content:[]
        const text=textOf(m.content).replace(/<(think|thinking|reasoning|tool_call|tool_result)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,'').trim()
        const ts=time(e.timestamp)
        const key=e.uuid || hash(JSON.stringify([id,ts,e.type,m.id,m.content,m.stop_reason]))
        if(seen.has(key)) {counts.duplicateMessages++;continue}
        seen.add(key)
        if(ts==null) counts.missingTimestamps++
        ;(child?children:mains).add(id)
        const t=active.get(id)
        if(t && ts!=null && !t.skewed && ts<t.latest) {
          counts.skewedTurns++
          t.skewed=true
        }
        if(t && ts!=null) t.latest=ts
        if(e.type==='user') {
          const results=blocks.filter(b=>b?.type==='tool_result')
          if(results.length || e.toolUseResult!=null || e.sourceToolAssistantUUID) {
            // 只接续已明确配对的调用。授权、执行命令、等待答复和子代理耗时全部留空。
            if(!t || !results.length || results.some(b=>!t.pending.has(b.tool_use_id))) {
              counts.unpairedResults++; finish(id); continue
            }
            if(t.readOnly && !results.some(b=>b.is_error)) interval(t,ts)
            for(const b of results) t.pending.delete(b.tool_use_id)
            t.anchor=t.pending.size?null:ts
            continue
          }
          finish(id)
          if(scheduled.delete(id) || !text || systemText.test(text) || e.origin?.type==='teammate') continue
          if(!child) {emit({source,id,role:'user',ts,text});counts.userMessages++}
          active.set(id,{root,child,turn:id+'/'+key,begin:ts,anchor:ts,latest:ts,pieces:[],pending:new Set()})
          continue
        }
        if(!t) continue
        const uses=blocks.filter(b=>b?.type==='tool_use')
        const response=m.id || e.requestId
        // 分块推理可提供时间点。思考内容、工具参数和中途说明均不作为终答。
        if(!text && !uses.length && !blocks.some(b=>b?.type==='thinking' || b?.type==='redacted_thinking')) continue
        const same=response && t.response===response
        if(!t.pending.size && (!t.response || same)) interval(t,ts)
        t.response=response
        t.anchor=ts
        if(uses.length || m.stop_reason==='tool_use') {
          t.answer=null
          t.response=null
          t.readOnly=uses.length===1 && ['Read','Glob','Grep'].includes(uses[0].name) && !t.pending.size
          for(const b of uses) if(b.id) t.pending.add(b.id)
          if(!t.readOnly || !t.pending.size) t.anchor=null
          continue
        }
        if(text && !t.pending.size && (!m.stop_reason || m.stop_reason==='end_turn')) {
          const prior=same && t.answer?.text
          t.answer={ts,text:prior && !text.startsWith(prior)?prior+'\n'+text:text}
        } else if(m.stop_reason && m.stop_reason!=='end_turn') t.answer=null
        if(m.stop_reason==='end_turn') t.anchor=null
      }
    } catch(e) {
      if(e!==stream.errored) throw e
      counts.readErrors++
    } finally {
      stream.destroy()
      for(const id of active.keys()) finish(id)
    }
  }
  counts.sessions=mains.size
  counts.children=children.size
  return counts
}
