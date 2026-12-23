import {sheetsEnabled,sheetStore} from '../../server/sheets'
import {getStore} from '@netlify/blobs'
import {timingSafeEqual} from 'node:crypto'
import {options,artwork,billing,thanks} from '../../app/options'
export const config={path:'/api/requests'}
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'private, no-store'}})
export default async function handler(req:Request){
 try { return await handle(req) }
 catch { return reply({error:'Storage unavailable'},503) }
}
const blobs=()=>getStore({name:'swara-2027',consistency:'strong'})
async function handle(req:Request){
 const sheets=sheetsEnabled()
 if(req.method==='GET'){
  const password=process.env.COMMITTEE_PASSWORD
  if(!password)return reply([],503)
  const actual=Buffer.from(req.headers.get('authorization')||'')
  const expected=Buffer.from('Bearer '+password)
  if(actual.length!==expected.length||!timingSafeEqual(actual,expected))return reply([],403)
  const rows=sheets ? await sheetStore().list() : await listBlobs()
  const response=reply(rows.filter(Boolean).sort((a,b)=>String(b.submitted).localeCompare(String(a.submitted))))
  response.headers.set('X-Register-Source',sheets?'Google Sheets':'Netlify Blobs')
  return response
 }
 if(req.method!=='POST')return reply({},405)
 const invalid=()=>reply({error:'Please check your details and links.'},400)
 if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')!=='application/json')return invalid()
 if(Number(req.headers.get('content-length'))>20000)return invalid()
 const v=await req.json().catch(()=>null) as Record<string,string>
 if(!v||typeof v.choice!=='string'||typeof v.id!=='string'||!/^\d$/.test(v.choice)||!options[Number(v.choice)]||!/^[-a-f0-9]{36}$/.test(v.id)||v.consent!=='on')return invalid()
 const [placement,aud,size]=options[Number(v.choice)]
 const data:Record<string,string>={}
 for(const k of 'business contact phone email artwork link logo billing invoiceName billingEmail abn acknowledgement social referrer notes orientation'.split(' ')){
 const val=v[k]??''
 if(typeof val!=='string'||val.length>1000)return invalid()
 data[k]=val.trim()
 }
 const {business,contact,email,phone,...extra}=data
 const mail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/
 if(!business||!contact||!phone||!mail.test(email)||(extra.billingEmail&&!mail.test(extra.billingEmail))||!artwork.includes(extra.artwork)||!billing.includes(extra.billing)||!thanks.includes(extra.acknowledgement))return invalid()
 if(extra.artwork===artwork[0]&&!extra.link)return invalid()
 for(const link of [extra.link,extra.logo])if(link&&!/^https:\/\/[^\s]+$/i.test(link))return invalid()
 const portrait=v.choice==='5'&&extra.orientation==='Portrait'
 const row={id:v.id,submitted:new Date().toISOString(),placement,aud,business,contact,email,phone,...extra,size:portrait?'74 × 210 mm':size,consent:'Yes'}
 if(sheets) await sheetStore().append(row)
 else await blobs().setJSON(v.id,row,{onlyIfNew:true})
 return reply({id:v.id})
}

async function listBlobs(){
 const store=blobs()
 const {blobs:items}=await store.list()
 return Promise.all(items.map(({key})=>store.get(key,{type:'json'})))
}
