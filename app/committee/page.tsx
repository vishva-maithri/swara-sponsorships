import {fields,headers,workbook,csv,type Entry} from './export'
import {limited} from '../options'
import {useState,useRef} from 'react'
const columns=['business','placement','id',...fields.filter(k=>!['business','placement','id'].includes(k))]
export default function Committee(){
const [data,rows]=useState<Entry[]>([]),[status,set]=useState('')
const [open,unlock]=useState(false)
const token=useRef('')
const [busy,loading]=useState(false)
async function login(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault()
 const password=String(new FormData(e.currentTarget).get('password'))
 await load(password)
}
async function load(password:string):Promise<Entry[]|undefined>{
 loading(true)
 set('Loading…')
 try {
  const r=await fetch('/api/requests',{cache:'no-store',headers:{Authorization:'Bearer '+password}})
  if(!r.ok){set(r.status===403?'Access denied. Check the committee password.':'Register unavailable. Contact the organiser.');return}
  const d:Entry[]=await r.json()
  token.current=password
  rows(d)
  unlock(true)
  set(d.length+' requests · '+r.headers.get('X-Register-Source'))
  return d
 } catch {set('Unable to load the register.')} finally { loading(false) }
}
if(!open)return <article><a href="/">Souvenir advertising</a><h1>Committee register</h1>
<form onSubmit={login}><label>Committee password<input name="password" type="password" autoComplete="current-password" required/></label>
<button className="primary" disabled={busy}>Sign in</button><p role="status">{status}</p></form></article>
async function remove(row:Entry){
 const {id,placement,submitted,business}=row
 const reference=String(id).slice(0,8).toUpperCase()
 const release=limited.has(String(placement))?' This placement will reopen if no other request holds it.':''
 if(!window.confirm(`Permanently delete request ${reference}?\n\n${business} — ${placement}\n\nThis cannot be undone.${release}`))return
 loading(true)
 set('Deleting request…')
 try{
  const result=await fetch('/api/requests',{
   method:'DELETE',
   headers:{Authorization:'Bearer '+token.current,'Content-Type':'application/json'},
   body:JSON.stringify({id,placement,submitted})
  })
  if(result.status===404||result.status===409){
   if(await load(token.current))set('This request changed or was already removed. Register refreshed.')
   return
  }
  if(!result.ok){set('Could not delete the request. Refresh the register and try again.');return}
  rows(old=>old.filter(r=>r!==row))
  const latest=await load(token.current)
  set(latest?`Deleted ${reference}. ${latest.length} requests · Netlify Blobs`:'Request deleted. Refresh to see the latest register.')
 }catch{set('Unable to confirm deletion. Refresh the register before trying again.')}
 finally{loading(false)}
}
async function download(format:'xlsx'|'csv'){
 const latest=await load(token.current)
 if(!latest)return
 try{
  const file=format==='xlsx'?workbook(latest):csv(latest)
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file)
  a.download='SWARA-requests-'+new Date().toISOString().slice(0,10)+'.'+format
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }catch{set('Download failed. Please try again.')}
}
return <div className="register">
 <a href="/">Souvenir advertising</a>
 <button disabled={busy} onClick={()=>{token.current="";rows([]);unlock(false);set("")}}>Sign out</button>
 <h1>Committee register</h1>
 <p role="status">{status}</p>
 <div className="register-actions">
  <button className="primary" disabled={busy} onClick={()=>download('xlsx')}>Download Excel (.xlsx)</button>
  <button className="back" disabled={busy} onClick={()=>download('csv')}>Download CSV</button>
  <button className="back" disabled={busy} onClick={()=>load(token.current)}>Refresh register</button>
 </div>
 {!!data.length&&<div className="scroll"><table>
  <thead><tr><th className="action-cell">Action</th>{columns.map(k=><th key={k}>{headers[fields.indexOf(k)]}</th>)}</tr></thead>
  <tbody>{data.map(r=><tr key={String(r.id)+r.placement}>
   <td className="action-cell"><button className="delete-request" disabled={busy} onClick={()=>remove(r)}
    aria-label={`Delete ${r.placement} request for ${r.business}`}>Delete</button></td>
   {columns.map(k=><td key={k}>{r[k]}</td>)}</tr>)}</tbody>
 </table></div>}
</div>}
