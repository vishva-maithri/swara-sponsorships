"use client"
import {useState,useRef,useLayoutEffect,useEffect} from "react"
import {options,artwork,billing,thanks,limited} from "./options"

import {SignIn,type Sponsor} from './google'
import {Art,Illustration,Sun} from './branding'
function Mini({i,portrait}:{i:number,portrait:boolean}){return <span className={'mini m'+i+(portrait?' vertical':'')}><i/><i/></span>}
type SpreadProps = {i:number, portrait:boolean, size:string, sold?:boolean}
function Spread({i,portrait,size,sold}:SpreadProps){
 const ad=<div className="ad">
  <Sun/>
  <div className="ad-copy">
   {sold?<strong className="sold-stamp">SOLD OUT</strong>:<><span>YOUR</span><em>Advertisement</em></>}<small>{size}</small>
  </div>
  <Art part="flower"/>
 </div>
 const editorial=<div className="page editorial">
  <Art part="title"/>
  <strong>{i===2?'With thanks':i===1?'Welcome':'Programme'}</strong>
  <Illustration/>
  <small>7 February 2027</small>
 </div>
 const cover=<div className="page cover">
  <Art part="logo"/><Art part="signature"/>
  <small>Celebration of Sinhala music through the ages</small>
  <Illustration/>
 </div>
 return <div className={'spread b'+i+(i===5&&portrait?' portrait':'')}>
  {i===3 ? ad : <>
   {i<2 ? <div className="page">{ad}</div> : editorial}
   {i===0 ? cover : i===1 ? editorial : <div className="page">{i===5&&<div className="half-print"><Art part="signature"/></div>}{ad}</div>}
  </>}
 </div>
}

// Crop a full spread to each side so centre artwork stays aligned across the fold.
function Book(props:SpreadProps & {direction:number}){
 const previous=useRef<SpreadProps>(props)
 const [turn,setTurn]=useState<{from:SpreadProps,direction:number}|null>(null)
 useLayoutEffect(()=>{
  const from=previous.current
  previous.current=props
  if(from.i===props.i && from.size===props.size){setTurn(null);return}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setTurn(null);return}
  setTurn({from,direction:props.direction})
  const timer=setTimeout(()=>setTurn(null),760)
  return ()=>clearTimeout(timer)
 },[props.i,props.size,props.sold])
 const right=turn?.direction===1
 return <div className="book" aria-hidden="true">
  <Spread {...props}/>
  {turn&&<div key={props.i+props.size} className={'turn '+(right?'forward':'reverse')}>
   <div className="stationary"><Spread {...turn.from}/></div>
   <div className="leaf">
    <div className="face front"><Spread {...turn.from}/></div>
    <div className="face rear"><Spread {...props}/></div>
   </div>
  </div>}
 </div>
}
export default function Home(){
const [user,signIn]=useState<Sponsor|null>(null)
const [contact,editName]=useState('')
const [i,selectPlacement]=useState(1),[portrait,orient]=useState(false),[step,go]=useState(0),[art,setArt]=useState(artwork[1]),[busy,setBusy]=useState(false),[error,fail]=useState(''),[ref,done]=useState('')
const start=useRef<{x:number,y:number}|null>(null),id=useRef('')
const direction=useRef(1)
function pick(j:number,way=j>i?1:-1){
 if(j===i)return
 direction.current=way
 selectPlacement(j)
}
const [name,price,dim]=options[i],size=i===5&&portrait?'74 × 210 mm':dim
const [soldOut,markSold]=useState<string[]>([])
const [availability,setAvailability]=useState<'loading'|'ready'|'error'>('loading')
const sold=soldOut.includes(name)
const checking=limited.has(name)&&availability!=='ready'
useEffect(()=>{
 if(step!==0)return
 let active=true
 let controller:AbortController|undefined
 async function refresh(){
  if(document.hidden || controller)return
  controller=new AbortController()
  const timeout=setTimeout(()=>controller?.abort(),10000)
  try{
   const result=await fetch('/api/requests?view=availability',{cache:'no-store',signal:controller.signal})
   if(!result.ok)throw Error()
   const data=await result.json()
   if(!Array.isArray(data.soldOut))throw Error()
   if(active){markSold(data.soldOut.filter((x:string)=>limited.has(x)));setAvailability('ready')}
  }catch{if(active)setAvailability('error')}
  finally{clearTimeout(timeout);controller=undefined}
 }
 refresh()
 const timer=setInterval(refresh,45000)
 document.addEventListener('visibilitychange',refresh)
 window.addEventListener('focus',refresh)
 return ()=>{
  active=false
  controller?.abort()
  clearInterval(timer)
  document.removeEventListener('visibilitychange',refresh)
  window.removeEventListener('focus',refresh)
 }
},[step])
function next(n:number){go(n);window.scrollTo(0,0)}
async function send(e:React.FormEvent<HTMLFormElement>){
e.preventDefault();if(busy||!user)return
setBusy(true);fail('')
try{
id.current ||= crypto.randomUUID()
const r=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+user.credential},body:JSON.stringify({...Object.fromEntries(new FormData(e.currentTarget)),id:id.current,choice:String(i),orientation:i===5?(portrait?'Portrait':'Landscape'):''})})
if(r.status===401){signIn(null);next(3);return}
if(r.status===429)throw Error('Too many attempts. Wait a minute and try again.')
if(r.status===409){
 markSold(previous=>[...new Set([...previous,name])])
 id.current=''
 next(0)
 return
}
if(!r.ok)throw Error(r.status===400?'Check all fields and use https:// links.':'Could not save. Please retry or contact Euphony.')
const result=await r.json() as {id:string};done(result.id.slice(0,8).toUpperCase());signIn(null);next(2)
}catch(err){fail(err instanceof Error?err.message:'Could not save. Please try again.')}finally{setBusy(false)}
}
return <>
<main hidden={step!==0}><div className="intro"><div className="eyebrow">Souvenir advertising</div>
<h1>Choose your ad placement</h1><p>Preview your advertisement in the A5 concert souvenir.</p></div>
<div className="grid"><section className="stage" aria-label="Booklet preview" onTouchStart={e=>{
 const t=e.touches[0]
 start.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null
}} onTouchCancel={()=>start.current=null} onTouchEnd={e=>{
 const point=start.current
 start.current=null
 if(!point)return
 const t=e.changedTouches[0],dx=point.x-t.clientX
 if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(point.y-t.clientY)*1.3)
  pick((i+(dx>0?1:5))%6,dx>0?1:-1)
}}>
<div className="canvas"><Book sold={sold} direction={direction.current} i={i} portrait={portrait} size={size}/></div>
<div className="controls"><button aria-label="Previous placement" onClick={()=>pick((i+5)%6,-1)}>‹</button><div aria-live="polite"><b>{name}</b><small>{sold?'Sold out · ':''}{size}</small></div><button aria-label="Next placement" onClick={()=>pick((i+1)%6,1)}>›</button></div>
</section>
<section className="choices"><div className="labels">Placement <span>Price (AUD)</span></div>
{options.map(([title,cost],j)=><button key={title} aria-pressed={j===i} className="option" onClick={()=>pick(j)}><Mini i={j} portrait={portrait}/><span className="placement-name">{title}{soldOut.includes(title)&&<span className="sold-label">Sold out</span>}</span><strong>${cost}</strong><span className="radio"/></button>)}
{i===5&&<div className="orient">{['Landscape','Portrait'].map((v,k)=><button key={v} aria-pressed={!!k===portrait} onClick={()=>{direction.current=k?1:-1;orient(!!k)}}>{v}</button>)}</div>}
<button className="primary" disabled={sold||checking} onClick={()=>{fail('');next(user?1:3)}}>
 {checking&&!sold?(availability==='error'?'Availability unknown':'Checking availability…'):`Continue with ${name.toLowerCase()} · $${price}`}
</button>
<small role="status">{sold?'This placement is sold out. Please choose another option.':checking&&availability==='error'?<>Unable to check availability. <button className="back" onClick={()=>location.reload()}>Retry</button></>:'Subject to availability. No payment is taken here.'}</small></section></div></main>
 {step===3&&<SignIn selection={name+' · AUD $'+price} back={()=>next(0)} onSuccess={account=>{
  signIn(account)
  editName(account.name)
  fail('')
  next(1)
 }}/>}
<form hidden={step!==1} onSubmit={send}>
<button type="button" disabled={busy} className="back" onClick={()=>next(0)}>Change placement</button>
<h1>Registration details</h1><p className="summary">{name} · {size} · AUD ${price}</p>
<button type="button" className="back" disabled={busy} onClick={()=>{signIn(null);next(3)}}>Use another Google account</button>
<fieldset disabled={busy}><legend>About your business</legend>
{[['business','Business name for print'],['contact','Contact name'],['email','Email','email'],['phone','Phone','tel'],['social','Social handles (optional)'],['referrer','Euphony contact (optional)']].map(([n,l,t],k)=><label key={n}>{l}<input name={n} {...(n==='email'?{value:user?.email||'',readOnly:true}:n==='contact'?{value:contact,onChange:(e:React.ChangeEvent<HTMLInputElement>)=>editName(e.target.value)}:{})} required={k<4} type={t||'text'} maxLength={180} pattern={t?undefined:'.*\\S.*'}/></label>)}</fieldset>
<fieldset disabled={busy}><legend>Artwork</legend>
<p className="wide">Provide a print-ready PDF or high-resolution image at {size}. You can also email it to contact@euphony.au later.</p>
<label className="wide">How will you supply your ad?<select name="artwork" value={art} onChange={e=>setArt(e.target.value)}>{artwork.map(x=><option key={x}>{x}</option>)}</select></label>
{art===artwork[0]&&<label className="wide">Advertisement link<input name="link" type="url" placeholder="https://" required pattern="https://.+" maxLength={1000}/></label>}
<label className="wide">Logo link (optional)<input type="url" name="logo" pattern="https://.+" placeholder="https://" maxLength={1000}/></label>
</fieldset>
<fieldset disabled={busy}><legend>Billing & recognition</legend>
<label>Documentation<select name="billing">{billing.map(x=><option key={x}>{x}</option>)}</select></label>
<label>Billing name (if different)<input name="invoiceName" maxLength={180}/></label>
<label>Billing email (if different)<input type="email" name="billingEmail" maxLength={180}/></label><label>ABN (optional)<input name="abn" maxLength={20}/></label>
<label className="wide">Public acknowledgement<select name="acknowledgement">{thanks.map(x=><option key={x}>{x}</option>)}</select></label>
<label className="wide">Alternative placement or notes (optional)<textarea name="notes" maxLength={1000}/></label></fieldset>
<label className="agree"><input name="consent" type="checkbox" required/>I’m authorised to represent this business and approve the use of the supplied materials for SWARA 2027 in line with my selections.</label>
<p>Euphony will use your details to manage your advertisement and billing. The committee will confirm availability and payment details separately.</p>
{error&&<p role="alert">{error}</p>}<button disabled={busy} className="primary">{busy?'Saving…':'Submit placement request'}</button></form>
{step===2&&<article><Illustration/><div className="eyebrow">SWARA 2027</div><h1>Thank you for your support</h1><p>Request {ref} · {name} · AUD ${price}</p><p>Your request has been saved. Euphony will confirm availability and payment details separately.</p>{art===artwork[1]&&<p>Email your {size} artwork to <a href="mailto:contact@euphony.au">contact@euphony.au</a> with your reference.</p>}<a href="/">Start a new request</a></article>}
</>}
