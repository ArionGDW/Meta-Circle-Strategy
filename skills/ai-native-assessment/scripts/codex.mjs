// Scan Codex metadata locally. Only user requests and final answers enter the evidence sampler.
import {alias} from './evidence.mjs'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import zlib from 'node:zlib'

// JSONL records end at LF. Generic line readers may split other characters
// embedded in an otherwise valid event. Decode UTF-8 across chunk boundaries.
async function* jsonLines(stream) {
  stream.setEncoding('utf8')
  let pending=''
  for await(const part of stream) {
    const lines=part.split('\n')
    if(lines.length===1){pending+=part;continue}
    yield pending+lines[0]
    for(let i=1;i<lines.length-1;i++) yield lines[i]
    pending=lines.at(-1)
  }
  if(pending) yield pending
}


const inside=(base,f)=>{
  const rel=path.relative(base,f)
  return rel==='' || (rel!=='..' && !rel.startsWith('..'+path.sep) && !path.isAbsolute(rel))
}
const resolveParent=s=>{
  try {return JSON.parse(s)?.subagent?.thread_spawn?.parent_thread_id} catch {return null}
}
function ancestor(row,index) {
  const visited=new Set()
  while(row?.kind==='subagent') {
    if(visited.has(row.id)) return null
    visited.add(row.id)
    row=index.get(row.parent)
  }
  return row?.kind==='user'?row:null
}
async function indexProject(home,opts,checks){
  const {roots,excluded,terms}=opts
  let DatabaseSync
  try {({DatabaseSync}=await import('node:sqlite'))}
  catch {return null}
  const dbfile=path.join(home,'state_5.sqlite')
  if(!fs.existsSync(dbfile)) return null
  let db, rows
  try {
    db=new DatabaseSync(dbfile,{readOnly:true,allowExtension:false})
    db.exec('PRAGMA query_only=ON; PRAGMA trusted_schema=OFF')
    const columns=new Set(db.prepare('PRAGMA table_info(threads)').all().map(v=>v.name))
    let label='NULL'
    if(terms.length) label=columns.has('name')?'COALESCE(name,title)':'title'
    const ownership=['creator_user_id','creator_account_id'].filter(x=>columns.has(x))
    // Only retrieve titles when explicitly matching a project.
    const ownerFields=ownership.length?', '+ownership.join(', '):''
    rows=db.prepare('SELECT id,cwd,thread_source AS kind,source,rollout_path AS file,created_at,updated_at'+
      ownerFields+' FROM threads WHERE thread_source IN (\'user\',\'subagent\',\'voice_chat\',\'realtime_voice\')').all()
    const selected=new Map()
    for(const row of rows) {
      if (roots.length && (!row.cwd || !roots.some(x=>inside(x,path.resolve(row.cwd))))) continue
      if(row.kind!=='subagent') row.kind='user'
      if(row.kind==='subagent') row.parent=resolveParent(row.source)
      delete row.source
      selected.set(row.id,row)
    }
    const blocked=new Set(excluded)
    const project=new Map(), owners=ownership.map(()=>new Set())
    const titles=terms.length?db.prepare('SELECT '+label+' AS label FROM threads WHERE id=?'):null
    for(const row of selected.values()) {
      const root=ancestor(row,selected)
      if(!root) {checks.unlinkedChildren++; continue}
      if(blocked.has(root.id)||blocked.has(row.id)||blocked.has(alias('codex',root.id))) continue
      ownership.forEach((k,i)=>{if(row[k]) owners[i].add(row[k])})
      if(titles && root.focus===undefined) {
        const name=titles.get(root.id)?.label??''
        root.focus=terms.some(t=>name.includes(t))
      }
      row.root=root.id
      row.focus=!!root.focus
      project.set(row.id,row)
    }
    if(owners.some(set=>set.size>1)) {checks.multipleAccounts=true;return new Map()}
    checks.indexed=project.size
    return project
  } catch {
    return null
  } finally { db?.close() }
}
function locate(home,project,checks) {
  const files=new Map(), found=new Set()
  function add(f,r) {
    if(!/\.jsonl(\.zst)?$/.test(f) || !fs.existsSync(f)) return
    const real=fs.realpathSync(f)
    if(!inside(home,real) || !fs.statSync(real).isFile()) return
    files.set(real,r); found.add(r.id)
  }
  function walk(dir) {
    if(!fs.existsSync(dir) || !inside(home,fs.realpathSync(dir))) return
    for(const ent of fs.readdirSync(dir,{withFileTypes:true})){
      const f=path.join(dir,ent.name)
      if(ent.isDirectory()){ walk(f); continue }
      if(!ent.isFile()) continue
      const m=ent.name.match(/^rollout-.*?([a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12})(?:_|\.jsonl)/i)
      if(m && !project) files.set(f,null)
      if(m && project?.has(m[1])) add(f,project.get(m[1]))
    }
  }
  walk(path.join(home,'sessions')); walk(path.join(home,'archived_sessions'))
  if(!project) return [...files].sort(([l],[r])=>path.basename(l).localeCompare(path.basename(r)))
  for(const r of project.values()) {
    if(!found.has(r.id) && r.file) {
      const f=path.resolve(home,r.file)
      if(inside(home,f)) {add(f,r); add(f+'.zst',r)}
    }
  }
  checks.missingFiles=project.size-found.size
  return [...files].sort(([l],[r])=>path.basename(l).localeCompare(path.basename(r)))
}
function applyTurn(t,row,cap,gap,add) {
  const pieces=[]
  let total=0
  for(let i=1;i<t.events.length;i++) {
    const x=t.events[i-1],y=t.events[i]
    if (y<=x || y-x>gap*60000) continue
    let active=[[x,y]]
    for(const [l,r] of t.waits) {
      if(l>=y || r<=x) continue
      active=active.flatMap(([a,b])=>[[a,Math.min(b,l)],[Math.max(a,r),b]].filter(([u,v])=>u<v))
    }
    for(const piece of active){pieces.push(piece);total+=piece[1]-piece[0]}
  }
  if(!total || cap===0) return
  const factor=Number.isFinite(cap)&&cap>0 ? Math.min(1,cap/total) : 1
  for(const [from,to] of pieces) add({source:'codex',id:row.id,root:row.root,child:row.kind==='subagent',
    turn:t.id,from,to,gap,factor,focus:row.focus})
}

function emitText(row,kind,ev,p,ts,emit) {
  if(row.kind!=='user') return
  if(kind==='event_msg' && ev==='user_message') {
    emit({source:'codex',id:row.id,ts,role:'user',text:p.message})
    return
  }
  if(kind==='response_item' && ev==='message' && ['user','assistant'].includes(p.role) && 
      (p.role==='user'||!p.phase||p.phase==='final_answer') && Array.isArray(p.content)) {
    const text=p.content.filter(x=>['input_text','output_text','text'].includes(x.type)).map(x=>x.text).join('\n')
    if(text && !/^\s*(?:# AGENTS\.md|<environment_context>|<subagent_notification>|<turn_aborted>|<permissions instructions>)/i.test(text))
      emit({source:'codex',id:row.id,ts,role:p.role,text})
  }
}
export async function readCodex(opts) {
  const {start,end,emit,add}=opts
  let home
  try {home=fs.realpathSync(process.env.CODEX_HOME||path.join(os.homedir(),'.codex'))}
  catch {return {status:'not_found'}}
  const checks={indexed:0,missingFiles:0,unlinkedChildren:0,brokenLines:0,unclosed:0,outsideWindowOpen:0,unreadable:0,
    duplicateTurns:0,inheritedOrSkewed:0,noResponse:0,aborted:0,unpairedWaits:0}
  const project=await indexProject(home,opts,checks)
  if(checks.multipleAccounts) return checks
  checks.mode=project?'index':'session_meta'
  let files
  try {files=locate(home,project,checks)}
  catch {return {...checks,status:'directory_unreadable'}}
  checks.files=files.length
  const seen=new Set(), rawIndex=new Map()
  for(const [file,indexRow] of files){
    let row=indexRow, skip=false, lastRequest=null
    function publish(msg){
      if(msg.role==='user' && typeof msg.text==='string'){
        const normalized=msg.text.trim()
        if(lastRequest && normalized===lastRequest.value && Math.abs(msg.ts-lastRequest.ts)<2000) return
        lastRequest={value:normalized,ts:msg.ts}
      }
      emit(msg)
    }
    if(file.endsWith('.zst') && !zlib.createZstdDecompress) {checks.unreadable++;checks.needsZstd=true;continue}
    let t=null
    const input=fs.createReadStream(file)
    const stream=file.endsWith('.zst')?input.pipe(zlib.createZstdDecompress()):input
    if(stream!==input) input.on('error',err=>stream.destroy(err))
    const lines=jsonLines(stream)
    try {
      for await(const line of lines) {
        if(!line.trim()) continue
        let event
        try {event=JSON.parse(line)} catch {checks.brokenLines++;continue}
        const p=event?.payload??{}, kind=event?.type, ev=p.type, ts=Date.parse(event?.timestamp)
        if(!Number.isFinite(ts)){checks.brokenLines++;continue}
        if(!row && kind==='session_meta'){
          if(!p.id || (opts.roots.length && (!p.cwd||!opts.roots.some(dir=>inside(dir,path.resolve(p.cwd)))))) break
          const parent=p.source?.subagent?.thread_spawn?.parent_thread_id
          if(!parent && !['cli','vscode','appServer','exec','desktop'].includes(p.source)) break
          row={id:p.id,kind:parent?'subagent':'user',root:parent?rawIndex.get(parent)?.root:p.id}
          if(!row.root) {checks.unlinkedChildren++;break}
          if(opts.excluded.includes(row.root)||opts.excluded.includes(alias('codex',row.root))) break
          rawIndex.set(p.id,row)
        }
        if(!row) continue
        if(kind==='event_msg' && ev==='task_started'){
          if(t) {
            if(t.events[0]<end && t.events.at(-1)>=start) checks.unclosed++
            else checks.outsideWindowOpen++
          }
          t=null
          skip=true
          if(!p.turn_id){checks.brokenLines++;continue}
          if(p.started_at!=null && Math.abs(ts-p.started_at*1000)>60000){checks.inheritedOrSkewed++;continue}
          if(seen.has(p.turn_id)){checks.duplicateTurns++;continue}
          skip=false
          t={id:p.turn_id,events:[ts],evidence:false,waits:[],pending:new Map()}
          continue
        }
        if(!skip) emitText(row,kind,ev,p,ts,publish)
        if(!t) continue
        if(kind==='event_msg' && ['task_complete','turn_aborted'].includes(ev)){
          if(p.turn_id && p.turn_id!==t.id){checks.unclosed++;t=null;continue}
          if(ts>=start && t.events[0]<end && t.evidence) {
            if(ev==='turn_aborted') checks.aborted++
            else t.events.push(ts)
            for(const from of t.pending.values()){t.waits.push([from,ts]);checks.unpairedWaits++}
            applyTurn(t,row,p.duration_ms,30,add)
            applyTurn(t,row,p.duration_ms,15,add)
          } else if(ts>=start && t.events[0]<end) checks.noResponse++
          seen.add(t.id); t=null; continue
        }
        if(kind==='token_usage_record'){t.evidence=true;t.events.push(ts)}
        if(kind==='event_msg' && ev==='item_completed' && p.item?.type==='web_search') t.events.push(ts)
        if(kind!=='response_item' || ['additional_tools','configuration_update'].includes(ev)) continue
        const tool=['function_call','custom_tool_call'].includes(ev)
        const tag=tool?p.name:ev==='message'?p.role:ev
        if(typeof tag!=='string') continue
        if(['sleep','request_user_input','wait_agent'].includes(tag)) t.pending.set(p.call_id,ts)
        if(tag.endsWith('output') && t.pending.has(p.call_id)){
          t.waits.push([t.pending.get(p.call_id),ts]);t.pending.delete(p.call_id)
        }
        if(['agent_message','user','developer'].includes(tag)) continue
        if(['exec','assistant','token','reasoning'].includes(tag)) t.evidence=true
        t.events.push(ts)
      }
      if(t) {
            if(t.events[0]<end && t.events.at(-1)>=start) checks.unclosed++
            else checks.outsideWindowOpen++
          }
    } catch {checks.unreadable++}
    finally {stream.destroy();input.destroy()}
  }
  return checks
}
