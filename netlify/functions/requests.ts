import {getStore} from '@netlify/blobs'
import {timingSafeEqual} from 'node:crypto'
import {options,artwork,billing,thanks,limited} from '../../app/options'
import {OAuth2Client} from 'google-auth-library'
export const config={path:'/api/requests',rateLimit:{windowLimit:30,windowSize:60,aggregateBy:['ip','domain']}}
const google=new OAuth2Client()
async function identity(req:Request,audience:string){
 const token=req.headers.get('authorization')?.match(/^Bearer ([^ ]+)$/)?.[1]
 if(!token||token.length>8192)return null
 try{
  const ticket=await google.verifyIdToken({idToken:token,audience})
  const user=ticket.getPayload()
  if(!user?.sub||!user.email||user.email_verified!==true||user.exp*1000<=Date.now())return null
  return {name:user.name||'',email:user.email}
 }catch{return null}
}
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store'}})
export default async function handler(req:Request){
 try { return await handle(req) }
 catch { return reply({error:'Storage unavailable'},503) }
}
const blobs=()=>getStore({name:'swara-2027',consistency:'strong'})
async function handle(req:Request){
 const clientId=process.env.GOOGLE_CLIENT_ID?.trim()
 const view=new URL(req.url).searchParams.get('view')
 if(req.method==='GET' && view==='google')return clientId?reply({clientId}):reply({},503)
 if(req.method==='GET'||req.method==='DELETE'){
  if(req.method==='GET' && new URL(req.url).searchParams.get('view')==='availability'){
   const {taken}=await inventory(blobs())
   return reply({soldOut:[...taken]})
  }
  const password=process.env.COMMITTEE_PASSWORD
  if(!password)return reply([],503)
  const actual=Buffer.from(req.headers.get('authorization')||'')
  const expected=Buffer.from('Bearer '+password)
  if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return reply([],403)
  if(req.method==='DELETE')return removeRequest(req)
  const rows=await listBlobs()
  const response=reply(rows.filter(row=>row && !row.vacant).sort((a,b)=>String(b.submitted).localeCompare(String(a.submitted))))
  response.headers.set('X-Register-Source','Netlify Blobs')
  return response
 }
 if(req.method!=='POST')return reply({},405)
 const invalid=()=>reply({error:'Please check your details and links.'},400)
 if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')!=='application/json')return invalid()
 if(Number(req.headers.get('content-length'))>20000)return invalid()
 if(!clientId)return reply({},503)
 const user=await identity(req,clientId)
 if(!user)return reply({},401)
 if(view==='identity')return reply(user)
 const v=await req.json().catch(()=>null) as Record<string,string>
 if(!v||typeof v.choice!=='string'||typeof v.id!=='string'||!/^\d$/.test(v.choice)||!options[Number(v.choice)]||!/^[-a-f0-9]{36}$/.test(v.id)||v.consent!=='on')return invalid()
 const [placement,aud,size]=options[Number(v.choice)]
 const data:Record<string,string>={}
 for(const k of 'business contact phone email artwork link logo billing invoiceName billingEmail abn acknowledgement social referrer notes orientation'.split(' ')){
 const val=v[k]??''
 if(typeof val!=='string'||val.length>1000)return invalid()
 data[k]=val.trim()
 }
 data.email=user.email
 const {business,contact,email,phone,...extra}=data
 const mail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/
 if(!business||!contact||!phone||!mail.test(email)||(extra.billingEmail&&!mail.test(extra.billingEmail))||!artwork.includes(extra.artwork)||!billing.includes(extra.billing)||!thanks.includes(extra.acknowledgement))return invalid()
 if(extra.artwork===artwork[0]&&!extra.link)return invalid()
 for(const link of [extra.link,extra.logo])if(link&&!/^https:\/\/[^\s]+$/i.test(link))return invalid()
 const portrait=v.choice==='5'&&extra.orientation==='Portrait'
 const row={id:v.id,submitted:new Date().toISOString(),placement,aud,business,contact,email,phone,...extra,size:portrait?'74 × 210 mm':size,consent:'Yes'}
 const store=blobs()
 const slot=limited.get(placement)
 if(slot){
  const {legacy}=await inventory(store)
  const conflict=()=>reply({error:'Sold out'},409)
  if(legacy.some(r=>r.placement===placement)){
   return legacy.some(r=>r.placement===placement && r.id===row.id)?reply({id:v.id}):conflict()
  }
  // The request itself occupies the slot. Concurrent writes cannot both win.
  const current=await store.getWithMetadata(slot,{type:'json'})
  if(current && !current.data?.vacant)return current.data?.id===row.id?reply({id:v.id}):conflict()
  const condition=current?{onlyIfMatch:current.etag}:{onlyIfNew:true}
  const {modified}=await store.setJSON(slot,row,condition)
  if(!modified){
   const existing=await store.get(slot,{type:'json'})
   if(existing?.id!==row.id)return conflict()
  }
 }else{
  await store.setJSON('general-'+v.id,row,{onlyIfNew:true})
 }
 return reply({id:v.id})
}

async function removeRequest(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin ||
    req.headers.get('content-type')!=='application/json')return reply({},403)
 const input=await req.json().catch(()=>null)
 if(typeof input?.id!=='string'||!/^[-a-f0-9]{36}$/.test(input.id)||
    typeof input.submitted!=='string'||!input.submitted||
    !options.some(([name])=>name===input.placement))return reply({},400)
 const {id,placement,submitted}=input
 const store=blobs()
 const slot=limited.get(placement)
 // Only derive keys from validated fields. Also support original UUID-only entries.
 for(const key of [slot??'general-'+id,id]){
  const entry=await store.getWithMetadata(key,{type:'json'})
  const row=entry?.data
  if(!entry||row?.id!==id||row.placement!==placement||row.submitted!==submitted)continue
  if(key===slot){
   // Clear all sponsor details atomically. A stale delete cannot erase a replacement.
   const cleared=await store.setJSON(key,{vacant:true},{onlyIfMatch:entry.etag})
   if(!cleared.modified)return reply({},409)
  }else{
   await store.delete(key)
  }
  return reply({deleted:true})
 }
 return reply({},404)
}

async function listBlobs(){
 const store=blobs()
 const {blobs:items}=await store.list()
 return Promise.all(items.map(({key})=>store.get(key,{type:'json'})))
}

// Original register entries were keyed by UUID. Read those for compatibility.
// An empty slot marker is reusable and does not count as a request.
async function inventory(store:ReturnType<typeof blobs>){
 const {blobs:items}=await store.list()
 const keys=new Set(items.map(item=>item.key))
 const legacy=(await Promise.all(items.filter(({key})=>/^[-a-f0-9]{36}$/.test(key))
  .map(({key})=>store.get(key,{type:'json'})))).filter(Boolean)
 const taken=new Set<string>()
 await Promise.all([...limited].map(async ([name,key])=>{
  const row=keys.has(key)?await store.get(key,{type:'json'}):null
  if((row&&!row.vacant)||legacy.some(item=>item.placement===name))taken.add(name)
 }))
 return {taken,legacy}
}
