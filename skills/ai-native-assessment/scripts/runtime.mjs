import {alias} from './evidence.mjs'
const H=3600000, DAY=24*H
export function runtime({start,end,n,excluded,focusKeys}) {
  const zeros=()=>Array(n).fill(0)
  const points=[],byRoot=new Map(),focus=new Set(),days=Array(n*7).fill(0)
  const main=zeros(),child=zeros(),weekly=zeros(),keys=new Map(),perTool={}
  const turns=new Set(),mains=new Set(),children=new Set()
  let focusHours=0,strictHours=0
  function add(e) {
    if(!(Number.isFinite(e.from) && Number.isFinite(e.to)) || e.from>=end || e.to<=start ||
       e.to<=e.from || e.to-e.from>30*60000) return
    const key=e.source+'/'+e.root
    if(!keys.has(key)) keys.set(key,alias(e.source,e.root))
    const code=keys.get(key)
    if(excluded.includes(code)) return
    let x=Math.max(e.from,start),y=Math.min(e.to,end)
    const scale=(e.factor??1)/H
    const h=(y-x)*scale
    // Codex computes caps and wait subtraction separately for each threshold.
    if(e.gap===15 || (!e.gap && e.to-e.from<=15*60000)) strictHours+=h
    if(e.gap===15) return
    const id=e.source+'/'+e.id
    turns.add(id+'/'+e.turn)
    ;(e.child?children:mains).add(id)
    byRoot.set(code,(byRoot.get(code)||0)+h)
    if(e.focus || focusKeys.includes(code)){focus.add(code);focusHours+=h}
    if(!perTool[e.source]) perTool[e.source]={hours:0,weekly:zeros()}
    perTool[e.source].hours+=h
    points.push([x,1],[y,-1])
    while(x<y) {
      const d=Math.floor((x-start)/DAY),w=Math.floor(d/7)
      const z=Math.min(y,start+(d+1)*DAY),part=(z-x)*scale
      days[d]+=part;weekly[w]+=part
      perTool[e.source].weekly[w]+=part
      ;(e.child?child:main)[w]+=part
      x=z
    }
  }
  function finish(){
    points.sort((a,b)=>a[0]-b[0] || a[1]-b[1])
    let count=0,peak=0
    for(const [,delta] of points){count+=delta;peak=Math.max(peak,count)}
    const largest=[...byRoot].sort((a,b)=>b[1]-a[1]).map(([key,hours])=>({key,hours}))
    return {turns:turns.size,mainThreads:mains.size,childThreads:children.size,peak,main,child,weekly,
      days,largest,perTool,strictHours,focusHours,focusCount:focus.size}
  }
  return {add,finish}
}
