import {fields,headers,workbook,csv,type Entry} from './export'
import {useState,useRef} from 'react'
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
  <thead><tr>{headers.map(h=><th key={h}>{h}</th>)}</tr></thead>
  <tbody>{data.map(r=><tr key={r.id}>{fields.map(k=><td key={k}>{r[k]}</td>)}</tr>)}</tbody>
 </table></div>}
</div>}
