import {useState,useRef} from 'react'
export default function Committee(){
const [data,rows]=useState<Record<string,string>[]>([]),[status,set]=useState('')
const [open,unlock]=useState(false)
const token=useRef('')
const [busy,loading]=useState(false)
async function login(e:React.FormEvent<HTMLFormElement>){
 e.preventDefault()
 const password=String(new FormData(e.currentTarget).get('password'))
 await load(password)
}
async function load(password:string){
 loading(true)
 set('Loading…')
 try {
  const r=await fetch('/api/requests',{cache:'no-store',headers:{Authorization:'Bearer '+password}})
  if(!r.ok){set(r.status===403?'Access denied. Check the committee password.':'Register unavailable. Contact the organiser.');return}
  const d=await r.json()
  token.current=password
  rows(d)
  unlock(true)
  set(d.length+' requests · '+r.headers.get('X-Register-Source'))
 } catch {set('Unable to load the register.')} finally { loading(false) }
}
if(!open)return <article><a href="/">Souvenir advertising</a><h1>Committee register</h1>
<form onSubmit={login}><label>Committee password<input name="password" type="password" autoComplete="current-password" required/></label>
<button className="primary">Sign in</button><p role="status">{status}</p></form></article>
const keys=Object.keys(data[0]||{})
function download(){
const csv=[keys,...data.map(row=>keys.map(k=>String(row[k]??'')))].map(line=>line.map(x=>'"'+(/^[\s]*[=+@-]/.test(x)?"'":"")+x.replaceAll('"','""')+'"').join(',')).join('\r\n')
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='Swara-requests.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
return <div className="register"><a href="/">Souvenir advertising</a><button disabled={busy} onClick={()=>{token.current="";rows([]);unlock(false);set("")}}>Sign out</button><h1>Committee register</h1><p role="status">{status}</p><button className="back" disabled={busy} onClick={()=>load(token.current)}>Refresh register</button>{!!data.length&&<><button className="primary" onClick={download}>Download CSV</button><div className="scroll"><table><thead><tr>{keys.map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{data.map(r=><tr key={r.id}>{keys.map(k=><td key={k}>{r[k]}</td>)}</tr>)}</tbody></table></div></>}</div>}
