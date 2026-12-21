// Offline evidence only. No credentials, browser profiles, attachments or duration inference.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {createHash} from 'node:crypto'
import {createInterface} from 'node:readline'

const providers = /^(chatgpt|openai|claude|anthropic|gemini|deepseek|grok|qwen|kimi|doubao|mistral|perplexity|copilot|chatglm|yuanbao)(?:[ ._-]|$)/i
const provider=v=>String(v).match(providers)?.[1]?.toLowerCase()
function namedExport(name){
  const p=provider(name)
  const stem=name.replace(/(?:[ ._-]+(?:part[ ._-]?)?\(?\d+\)?(?:-of-\d+)?)*\.jsonl?$/i,'')
  return stem!==name&&(/^conversations$/i.test(stem)||p&&/^[ ._-]+(?:chat[ ._-]?history|history|conversations?|chats?|export|messages)$/i.test(stem.slice(p.length)))
}
const blocked = /^(?:\.|.*(?:browser|chrome|chromium|firefox|safari|brave|opera|vivaldi|webkit|credentials?|password|keychain|secret|token|cookie|auth|api[ _-]?keys?|private[ _-]?keys?|浏览器|凭证|密码|密钥)|arc$|(?:microsoft )?edge$|profile(?:s| \d+)?$|user data$|node_modules$|library$|appdata$)/i
const digest = v=>createHash('sha256').update(JSON.stringify(v)).digest('hex')
const key = v=>(typeof v==='string'||typeof v==='number') ? String(v) : ''
const thread = v=>key(v.conversation_id??v.conversationId??v.sessionId??v.session_id??v.chat_id??v.thread_id)

function discover(paths,checks){
  const home=os.homedir(), files=new Map()
  function stat(p){
    try{return fs.lstatSync(p)}catch(e){if(e.code!=='ENOENT')checks.unreadable++;return null}
  }
  function list(p){
    if(!stat(p)?.isDirectory()) return []
    try{return fs.readdirSync(p,{withFileTypes:true})}catch{checks.unreadable++;return []}
  }
  function scan(dir,depth,explicit=false){
    let count=0
    for(const d of list(dir)){
      if(blocked.test(d.name))continue
      const f=path.join(dir,d.name)
      if(d.isDirectory()&&depth>0) count+=scan(f,depth-1,explicit)
      if(d.isFile()&&(namedExport(d.name)||explicit&&/^(?:chat|conversation|message|session)s?(?:[-_. ]\d+)*\.jsonl?$/i.test(d.name))){
        if(!files.has(f))files.set(f,false)
        count++
      }
    }
    return count
  }
  if(!paths.length && home && home!==path.parse(home).root){
    const gem=path.join(home,'.gemini'), tmp=path.join(gem,'tmp')
    if(stat(gem)?.isDirectory())for(const d of list(tmp)){
      if(!d.isDirectory()||blocked.test(d.name)) continue
      const dir=path.join(tmp,d.name,'chats')
      for(const f of list(dir))if(f.isFile()&&/^session-.+\.jsonl?$/i.test(f.name))files.set(path.join(dir,f.name),true)
    }
    for(const dir of ['Downloads','Documents'])scan(path.join(home,dir),2)
  }
  for(const raw of paths){
    const p=path.resolve(raw)
    const unsafe=f=>f===home||f===path.parse(f).root||f.split(path.sep).some(v=>blocked.test(v))
    if(!raw.trim()||unsafe(p)){checks.explicitMisses++;continue}
    const s=stat(p)
    try{
      if(!s||s.isSymbolicLink()||unsafe(fs.realpathSync(p))){checks.explicitMisses++;continue}
    }catch{checks.explicitMisses++;continue}
    if(s?.isFile()&&/\.jsonl?$/i.test(p)){if(!files.has(p))files.set(p,false)}
    else if(!s?.isDirectory()||!scan(p,2,true))checks.explicitMisses++
  }
  return files
}

function time(v){
  if(typeof v==='string'&&/^\d+(?:\.\d+)?$/.test(v))v=Number(v)
  const ms=typeof v==='number' ? v<1e11?v*1000:v>=1e17?v/1e6:v>=1e14?v/1000:v :
    typeof v==='string'?Date.parse(v):NaN
  return Number.isFinite(ms)&&ms>0&&ms<8.64e15 ? Math.trunc(ms) : null
}
function visible(v){
  if(typeof v==='string')return v
  if(Array.isArray(v))return v.map(visible).filter(Boolean).join('\n')
  if(!v||v.thought||v.isThought||v.functionCall||v.functionResponse)return ''
  const type=v.content_type??v.type
  if(type&&!/^(?:text|input_text|output_text|multimodal_text|request|response)$/i.test(type))return ''
  return visible(v.parts??v.text??v.content)
}
function message(m,wrapper){
  if(!m||m.isThought||m.thought||m.is_hidden||m.metadata?.is_visually_hidden_from_conversation||
     /thought|thinking|reasoning|tool|function|analysis|system|internal|context/i.test(m.type)||
     m.channel&&m.channel!=='final'||m.recipient&&!['all','user'].includes(m.recipient))return
  const fragment=Array.isArray(m.fragments)&&m.fragments.find(f=>['REQUEST','RESPONSE'].includes(f?.type))
  const inferred=fragment?(fragment.type==='REQUEST'?'user':'assistant'):null
  const who=String(m.author?.role??m.role??m.sender??inferred??m.type??'').toLowerCase()
  const role=['user','human'].includes(who)?'user':['assistant','gemini','model','gpt'].includes(who)?'assistant':null
  if(!role)return
  let text=visible(m.fragments??m.content??m.parts??m.text)
  if(role==='assistant') text=text.replace(/<(think|thinking|reasoning|tool_call|tool_result)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi,'')
  text=text.trim()
  if(text)return {role,text,ts:time(m.timestamp??m.create_time??m.created_at??m.createdAt??m.inserted_at??m.time??m.start_timestamp??wrapper?.timestamp)}
}
function sourceOf(c,hint){
  if(c.chat_messages)return 'claude-export'
  if(c.mapping&&Object.values(c.mapping).some(x=>x?.message?.fragments))return 'deepseek'
  if(c.chunkedPrompt||c.projectHash||c.type==='gemini'||Array.isArray(c.messages)&&c.messages.some(m=>m?.type==='gemini'))return 'gemini'
  const p=provider(c.provider??c.platform??c.source)||hint
  return ({claude:'claude-export',anthropic:'claude-export',openai:'chatgpt'})[p]||p||(c.mapping?'chatgpt':'other')
}
function entries(c){
  if(c.mapping)return Object.entries(c.mapping).map(([id,v])=>[v?.message,id])
  const a=c.chat_messages??c.messages??c.contents??c.chunkedPrompt?.chunks??c.conversation
  if(Array.isArray(a))return a.map(m=>[m])
  return [[(!c.type||c.type==='message')&&(c.message??c.data??c.payload) || c]]
}
const batchOf=c=>!!(c.mapping||c.messages||c.chat_messages||c.contents||c.chunkedPrompt||Array.isArray(c.conversation))
const owner=c=>key(c.account?.uuid??c.account?.id??c.account_id??c.accountId??c.owner_id??c.user_id??c.user?.id)
async function* records(file,checks){
  if(/\.jsonl$/i.test(file)){
    const lines=createInterface({input:fs.createReadStream(file),crlfDelay:Infinity})
    for await(const line of lines){
      if(!line.trim()) continue
      try{yield JSON.parse(line.trim())}catch{if(checks)checks.malformed++}
    }
  }else{
    const data=JSON.parse((await fs.promises.readFile(file,'utf8')).trim())
    if(Array.isArray(data?.conversations)){
      for(const c of data.conversations)if(c)yield {...c,account_id:owner(c)||owner(data),provider:c.provider??data.provider}
    }else yield* Array.isArray(data)?data:[data]
  }
}

export async function readOther({exports:paths=[],emit}){
  const checks={files:0,parsedFiles:0,unreadable:0,malformed:0,unrecognized:0,duplicates:0,
    undated:0,explicitMisses:0,multipleOwners:false,skippedSources:[],skippedFiles:0,sources:{}}
  const seen=new Set(), chats=new Set(), owners=new Map(), skip=new Set(), candidates=[]
  // Check ownership before emitting anything, including earlier shards of a mixed export.
  for(const [file,gemini] of discover(paths,checks)){
    checks.files++
    let hint=gemini?'gemini':provider(path.basename(file))
    const fingerprint=createHash('sha256')
    try{
      for await(const c of records(file,checks)){
        if(!c||typeof c!=='object')continue
        if(!batchOf(c))fingerprint.update(JSON.stringify(c))
        const source=sourceOf(c,hint), who=owner(c)
        if(!hint&&source==='gemini'&&/\.jsonl$/i.test(file))hint=source
        if(!who)continue
        if(owners.has(source)&&owners.get(source)!==who)skip.add(source)
        owners.set(source,who)
      }
      candidates.push([file,hint,fingerprint.digest('hex')])
    }catch(e){
      if(e instanceof SyntaxError)checks.malformed++
      else checks.unreadable++
    }
  }
  checks.multipleOwners=skip.size>0
  checks.skippedSources=[...skip]
  for(const [file,hint,hash] of candidates){
    let fallback=hash, found=false, skipped=false, emitting=false
    const counts=new Map()
    try{
      for await(const c of records(file)){
        if(!c||typeof c!=='object')continue
        const source=sourceOf(c,hint)
        if(skip.has(source)||owner(c)&&owners.get(source)!==owner(c)){skipped=true;continue}
        const batch=batchOf(c)
        const cid=thread(c)||key(batch?(c.uuid??c.id):null)
        if(cid&&source==='gemini')fallback=cid
        const id=cid||(batch?digest(c):fallback)
        for(const [m,node] of entries(c)){
          const item=message(m,batch?null:c)
          if(!item)continue
          found=true
          const mid=key(m.uuid??m.id??m.message_id??node)
          let k=digest([source,id,item.role,mid||[item.ts,item.text]])
          if(!mid){
            const n=(counts.get(k)??0)+1
            counts.set(k,n); k+=':'+n
          }
          if(seen.has(k)){checks.duplicates++;continue}
          seen.add(k)
          const totals=checks.sources[source]??={conversations:0,user:0,assistant:0}
          const chat=source+'\0'+id
          if(!chats.has(chat)){chats.add(chat);totals.conversations++}
          totals[item.role]++
          if(item.ts===null)checks.undated++
          emitting=true
          await emit({source,id,...item})
          emitting=false
        }
      }
      if(found)checks.parsedFiles++
      else if(skipped)checks.skippedFiles++
      else checks.unrecognized++
    }catch(e){
      if(emitting)throw e
      if(e instanceof SyntaxError)checks.malformed++
      else checks.unreadable++
    }
  }
  return checks
}
