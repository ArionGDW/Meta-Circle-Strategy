#!/usr/bin/env node
// Read-only, offline. --weekly bypasses all history. --evidence adds selected local excerpts.
import { parseArgs } from 'node:util'
import path from 'node:path'
import os from 'node:os'

const H = 3600000, DAY = 24*H, OFFSET = 8*H
const date = ms => new Date(ms+OFFSET).toISOString().slice(0,10)
const sum = xs => xs.reduce((v,x) => v+x,0)
const div = (x,y) => y>0 ? x/y : null
const mid = values => {
  if (!values.length) return null
  const a = [...values].sort((x,y)=>x-y), i = Math.floor(a.length/2)
  return a.length%2 ? a[i] : (a[i-1]+a[i])/2
}
function stop(message) { console.error(message); process.exit(2) }
const str = {type:'string'}, many = {type:'string',multiple:true,default:[]}
let a
try {
  a = parseArgs({options:{root:many, exclude:many, focus:many, group:many, end:str, weeks:str,
    sources:str, page:str, export:many, detail:many, evidence:{type:'boolean'},
    human:str, weekly:str, extra:str, help:{type:'boolean'}}}).values
} catch { stop('参数格式有误。用 --help 查看示例。') }
if (a.help) {
  console.log([
    'node assess.mjs --evidence [--human 48]   从本地可读历史自测',
    '可选 --sources codex,claude,other 或 --export "会话文件"（仅该导出）或 --detail 会话短码。',
    '--root "项目目录" 仅限指定 Codex 项目。--group 会话短码 可重复，合计已核实的同项目会话。',
    'node assess.mjs --weekly 8,12,0,16,24 --human 40,48,0,42,50',
    '可选 --weeks 5 --end YYYY-MM-DD（北京时间已结束的周六）。按周从早到晚填写。',
    '--human 为平均周工时或逐周工时。省略则只算组织倍数。',
    '日志模式可选 --exclude 主会话ID、--focus 标题关键词（可重复）、--extra 逐周已去重外部 Agent 小时。',
    '手填 --weekly 只接受每周 Agent 总小时，完全跳过本机日志。'
  ].join('\n'))
  process.exit(0)
}
const manual = a.weekly!==undefined
if (manual && (a.root.length || a.focus.length || a.exclude.length || a.extra!==undefined || a.page || a.sources || a.detail.length || a.group.length || a.export.length || a.evidence))
  stop('--weekly 独立使用，不能混入本机日志参数。')
const sources=a.sources?.split(',')??(a.root.length?['codex']:a.export.length?['other']:['codex','claude','other'])
if(sources.some(v=>!['codex','claude','other'].includes(v))) stop('来源支持 codex,claude,other。')
if(a.root.length && sources.some(v=>v!=='codex')) stop('--root 用于单独评估 Codex 项目，不能同时混入其他来源。')
if(a.export.length&&!sources.includes('other')) stop('--export 需要 other 来源。')
if (a.page!==undefined && (!Number.isSafeInteger(Number(a.page)) || Number(a.page)<1)) stop('--page 应为正整数。')
const n=Number(a.weeks ?? 5)
if (!Number.isInteger(n) || n<1 || n>260) stop('周数应为 1 至 260 的整数。')
const now=Date.now(), previous=now-(new Date(now+OFFSET).getUTCDay()+1)*DAY
const last=a.end ?? date(previous)
const saturday=Date.parse(last+'T00:00:00+08:00')
if (!Number.isFinite(saturday) || date(saturday)!==last ||
    new Date(saturday+OFFSET).getUTCDay()!==6 || saturday+DAY>now)
  stop('--end 必须是已经结束的真实周六，格式 YYYY-MM-DD。')
const end=saturday+DAY, start=end-7*n*DAY
function series(s, human=false) {
  const nums=s.split(',').map(x=>/^\d+(\.\d+)?$/.test(x.trim()) ? Number(x) : NaN)
  if (!nums.every(x=>Number.isFinite(x) && x>=0 && (!human || x<=168)) || !Number.isFinite(sum(nums)))
    stop('请使用非负十进制小时。人工每周至多 168 小时。缺失值不能填 0。')
  if (human && nums.length===1) return Array(n).fill(nums[0])
  if (nums.length!==n) stop('逐周数据须与 --weeks 周数相同，请按时间顺序填写。')
  return nums
}
const human=a.human===undefined ? null : series(a.human,true)
const extras=a.extra===undefined ? Array(n).fill(0) : series(a.extra)
const common={
  method:'ai-native-v1', start:date(start), end:last, timezone:'UTC+08:00', weeks:n,
  source:manual?'supplied_weekly_hours':a.extra!==undefined?'history_plus_supplied':'history',
  humanBasis:!human?'unknown':a.human.includes(',')?'weekly':'average',
  humanHours:human ? sum(human) : null, standardHours:n*40
}
const vector=manual?series(a.weekly):null
const ratios=h=>({agentHours:h, meanWeek:h/n, actualX:div(h,common.humanHours), standardX:h/(40*n)})
function report(hours) {
  const total=sum(hours), peak=Math.max(...hours)
  return {...ratios(total), medianWeek:mid(hours), peakWeek:peak, peakShare:div(peak,total),
    weeksWithActivity:hours.filter(h=>h>0).length,
    weeksTable:hours.map((h,i)=>({from:date(start+i*7*DAY),to:date(start+(i*7+6)*DAY),
      agentHours:h, humanHours:human?.[i]??null, actualX:div(h,human?.[i]), standardX:h/40}))}
}
function output(obj) {
  console.log(JSON.stringify(obj,(_,v)=>typeof v==='number'?+v.toFixed(8):v,2))
}
if (manual) {
  output({...common, totals:report(vector)})
  await new Promise(r=>process.stdout.write("",r));process.exit(0)
}
if (a.root.some(x=>!x.trim() || [path.parse(path.resolve(x)).root,os.homedir()].includes(path.resolve(x))))
  stop('请限定具体工作目录，不能扫描整个磁盘或用户主目录。')
if (a.focus.some(x=>!x.trim()) || a.exclude.some(x=>!x.trim())) stop('关键词与排除 ID 不得为空。')
const {collect}=await import('./evidence.mjs')
const {runtime}=await import('./runtime.mjs')
const opts={start,end,n,roots:a.root.map(x=>path.resolve(x)),excluded:a.exclude,terms:a.focus,
  exports:a.export,page:Number(a.page??0),detail:a.detail,show:!!a.evidence,focusKeys:a.group}
const history=collect(opts), clock=runtime(opts)
const checks={}
for(const source of new Set(sources)) {
  try {
    const read=source==='codex'?(await import('./codex.mjs')).readCodex
      :source==='claude'?(await import('./claude.mjs')).readClaude:(await import('./other.mjs')).readOther
    checks[source]=await read({...opts,emit:history.emit,add:clock.add})
  } catch {checks[source]={status:'read_failed'}}
}
const normal=clock.finish()
const evidence=history.finish(normal.largest.map(x=>x.key))
if (!normal.turns) {
  output({...common,status:'no_valid_runtime',checks,totals:null,history:evidence})
  await new Promise(r=>process.stdout.write("",r));process.exit(0)
}
const local=report(normal.weekly)
const totals=a.extra===undefined?local:report(normal.weekly.map((x,i)=>x+extras[i]))
for (let i=0;i<n;i++) Object.assign(totals.weeksTable[i],
  {main:normal.main[i], child:normal.child[i], extra:extras[i]})
const active=normal.days.filter(x=>x>0)
const child=sum(normal.child)
const top=normal.largest[0].hours
const focus=a.focus.length || a.group.length ? {
  matchedRoots:normal.focusCount, hours:normal.focusHours,
  share:div(normal.focusHours,local.agentHours), meanWeekWithout:(local.agentHours-normal.focusHours)/n
} : undefined
output({...common,checks,totals,measured:{
  ...ratios(local.agentHours),perTool:normal.perTool,mainHours:sum(normal.main),childHours:child,childShare:div(child,local.agentHours),
  mainThreads:normal.mainThreads,childThreads:normal.childThreads,activeTurns:normal.turns,
  activeDays:active.length,meanActiveDay:div(sum(active),active.length),medianActiveDay:mid(active),
  peakConcurrency:normal.peak,largestRootHours:top,largestRootShare:div(top,local.agentHours),
  meanWeekWithoutLargestRoot:(local.agentHours-top)/n,focus,
  topGroups:normal.largest.slice(0,15),gap15:ratios(normal.strictHours)
},history:evidence})
