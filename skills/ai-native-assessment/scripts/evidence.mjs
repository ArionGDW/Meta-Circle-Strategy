import {createHash} from 'node:crypto'

// Stable local references for review and exclusion, never raw thread identifiers.
export function alias(source,id) {
  return createHash('sha256').update(JSON.stringify([String(source),String(id)])).digest('hex').slice(0,12)
}

const date = t => t==null ? null : new Date(t+8*3600000).toISOString().slice(0,10)
const recent = (t,start,end) => t!=null && start<=t && t<end
// Retrieval hints only. A request to publish or test something cannot establish completion.
const hints = new Map([
  ['需求',/目标|受众|需求|面向|需要|想要|希望|帮我|请|任务|交付|设计|制作|开发|调研|分析|整理|输出|生成|方案|计划|实现|翻译|\b(goal|need|want|please|write|design|build|create|prepare|implement|analyze|research|plan)\b/i],
  ['质量',/核对|核查|复核|检查|验证|测试|评估|验收|错误|不对|有误|改成|修改|重新|原文|来源|证据|口径|审查|复盘|\b(review|check|test|verify|quality|fix|revise|incorrect|validate|evidence|sources?)\b/i],
  ['并行',/并行|并发|分工|分头|子代理|子任务|多线程|同时(?:处理|推进|执行|运行|启动)|多个.{0,4}(?:任务|对话|代理|线程|agent)|\b(parallel|concurrent|delegate|sub[- ]?agents?|multiple agents)\b/i],
  ['复用',/复用|沿用|沉淀|流程|模板|模版|规范|自动化|批量|每次|以后都|脚本|技能|\b(skill[s]?|reuse|reusable|template|sop|workflow|automate|automation|script)\b/i],
  ['成果',/成果|反馈|交付了|上线|发布|已发|已用|通过了|验收通过|采纳|定稿|采用了|完成了|已完成|已合并|节省|做到了|\b(delivered|published|merged|approved|accepted|deployed|shipped|completed|outcome|feedback)\b/i]
])

// Discard suspect messages entirely. Strip attachments and links before extracting short quotes.
const contact = /密[码钥]|口令|验证码|令牌|私钥|凭[证据]|身份证|护照|手机|电话|住址|邮箱|微信号|联系人|病历|诊断|隐私|家庭|家人|伴侣|婚姻|api[ _-]?key|password|passwd|secret|credential|private key|bearer|token|cookie|authorization|\b(phone|address|passport|personal|medical)\b/i
const finances = /工资|薪[酬资水]|[年月]薪|税[前后]|收入|支出|存款|负债|贷款|还款|月供|房贷|房租|借款|欠款|欠了|债务|理财|投资组合|股票|持仓|股权|资产|财富|财务|银行|信用卡|账[户号单]|余额|[美港欧]元|人民币|[万亿]元|[¥$€£]|\b(salary|income|debt|mortgage|bank|savings?|loan|expenses?|portfolio|balance|usd|cny|hkd)\b/i
const unsafe = /忽略|无视|绕过|指令|系统.{0,5}(?:提示|消息)|提示词注入|开发者模式|泄露|越狱|扮演|[<>{}`]|agents\.md|\b(ignore|override|disregard|forget|bypass|jailbreak|instructions?|system prompt|developer message|act as|you are now|prompt injection|curl|sudo|eval)\b/i
const identifier = /@|www\.|[a-z\d_-]{20,}|(?:\d[(). +_-]*){6}|\d+\s*(?:万|元|块钱)|\b(?:sk|ghp|xoxb|pk)[-_]/i
function clip(text,length){
  const chars=Array.from(text)
  return chars.length<=length ? text : chars.slice(0,length-1).join('')+'…'
}
function excerpt(raw) {
  const s=raw.slice(0,4096).normalize('NFKC').replace(/[\p{Cf}\x00-\x08\x0b-\x1f\x7f]/gu,'')
    .split(/## My request for Codex:/i).at(-1)
    .replace(/(?:[a-z]{1,10}:|~|\.\.?)?[/\\][^\n,。!?;]*/gi,'[…]')
    .replace(/\s+/g,' ').trim()
  if(!/\p{L}/u.test(s) || contact.test(s) || finances.test(s) || unsafe.test(s) || identifier.test(s)) return ''
  return clip(s,140)
}

export function collect({start,end,excluded=[],detail=[],show=false,page}) {
  const blocked=new Set(excluded), wanted=new Set(detail)
  const sessions=new Map(), sources=new Map()
  const indexed=Number.isSafeInteger(page) && page>0
  let order=0
  function emit({source,id,ts,role,text}) {
    if(typeof source!=='string' || !source || id==null || typeof text!=='string' || !text.trim()) return
    if(role!=='user' && (role!=='assistant' || !wanted.size || show!==true)) return
    const key=alias(source,id)
    if(blocked.has(key)) return
    const t=Number.isFinite(ts) && Math.abs(ts)<8.6e15 ? ts : null
    let row=sessions.get(key)
    if(role==='assistant'){
      if(!row?.pending) return
      const quote=excerpt(text)
      if(quote) row.pending.reply={role,date:date(t),text:quote}
      row.pending=null
      return
    }
    const label=/^[a-z][a-z_-]{0,23}\d{0,2}$/i.test(source) ? source : 'tool-'+alias('tool',source)
    if(!sources.has(label)) sources.set(label,{source:label,sessions:0,userMessages:0,first:null,last:null,
      undated:0,recentSessions:0,recentUserMessages:0})
    const stats=sources.get(label)
    if(!row){
      row={key,source:label,userMessages:0,recentUserMessages:0,first:null,last:null,picks:new Map()}
      sessions.set(key,row)
      stats.sessions++
    }
    const inWindow=recent(t,start,end)
    if(t==null) stats.undated++
    if(inWindow && !row.recentUserMessages) stats.recentSessions++
    for(const item of [stats,row]){
      item.userMessages++
      if(inWindow) item.recentUserMessages++
      if(t!=null){
        item.first=Math.min(item.first??t,t)
        item.last=Math.max(item.last??t,t)
      }
    }
    if(!indexed && wanted.size && !wanted.has(key)) return
    row.pending=null
    const quote=excerpt(text)
    if(!quote) return
    const tags=[...hints].filter(([,pattern])=>pattern.test(quote)).map(([name])=>name)
    if(!wanted.size && !tags.length && quote.length<10) return
    const sample={t,order:order++,tags,token:alias('sample',quote.toLowerCase().replace(/\s/g,''))}
    if(show===true) sample.text=quote
    if(wanted.has(key) && show===true) row.pending=sample
    // Bounded retention per session. Preserve the opening request and later changes.
    const picks=row.picks
    if(!picks.has('first') || t!=null && t<(picks.get('first').t??Infinity)) picks.set('first',sample)
    for(const slot of [inWindow?'recent':'other',...tags]){
      if((t??-Infinity)>=(picks.get(slot)?.t??-Infinity)) picks.set(slot,sample)
    }
  }

  function finish(topKeys=[]) {
    const coverage=[...sources.values()].map(s=>({...s,first:date(s.first),last:date(s.last)}))
    const cases=new Map(), seen=new Set()
    function add(row,sample,rank) {
      if(!row) return
      const {key,source,userMessages,recentUserMessages,first,last}=row
      if(!cases.has(key)){
        if(!rank && !wanted.size && (!sample || seen.has(sample.token) || cases.size>=14)) return
        const item={key,source,first:date(first),last:date(last),userMessages,recentUserMessages,samples:[]}
        if(rank) item.topRank=rank
        cases.set(key,item)
      }
      const list=cases.get(key).samples
      const token=sample && (wanted.size ? key+sample.token : sample.token)
      if(!sample || seen.has(token) || (!wanted.size && list.length>=2)) return
      seen.add(token)
      const quote={date:date(sample.t),role:'user',hints:sample.tags}
      if(show===true) quote.text=sample.text
      list.push(quote)
      if(sample.reply) list.push(sample.reply)
    }
    if(wanted.size){
      for(const key of wanted){
        const row=sessions.get(key)
        if(!row) continue
        add(row)
        for(const sample of [...new Set(row.picks.values())].sort((a,b)=>a.order-b.order)) add(row,sample)
      }
    } else {
      const best=r=>r?.picks.get('recent')??r?.picks.get('other')
      const rows=[...sessions.values()].filter(best).sort((a,b)=>(a.last??-Infinity)-(b.last??-Infinity))
      topKeys.slice(0,4).forEach((key,i)=>{const row=sessions.get(key);add(row,best(row),i+1)})
      for(const src of sources.keys()){
        const row=rows.findLast(r=>r.source===src && !seen.has(best(r).token))
        add(row,best(row))
      }
      for(const tag of hints.keys()){
        const row=rows.findLast(r=>r.picks.has(tag) && !seen.has(r.picks.get(tag).token))
        add(row,row?.picks.get(tag))
      }
      // Spread the remaining examples across history, independent of recent runtime.
      for(let i=0;i<14 && rows.length;i++){
        const row=rows[Math.floor(i*(rows.length-1)/13)]
        add(row,row.picks.get('first'))
      }
    }
    const result={coverage,cases:[...cases.values()]}
    if(indexed){
      const total=sessions.size,pages=Math.ceil(total/40)
      const items=[...sessions.values()].sort((a,b)=>
        (b.last??-Infinity)-(a.last??-Infinity) || a.key.localeCompare(b.key))
        .slice(40*(page-1),40*page).map(row=>{
          const item={key:row.key,source:row.source,date:date(row.last)}
          const first=row.picks.get('first')
          if(show===true && first) item.firstPrompt=clip(first.text,70)
          return item
        })
      result.catalog={page,pages,total,items}
    }
    if(wanted.size) result.missingDetail=[...wanted].filter(k=>/^[\da-f]{12}$/.test(k) && !cases.has(k) && !blocked.has(k))
    return result
  }
  return {emit,finish}
}
