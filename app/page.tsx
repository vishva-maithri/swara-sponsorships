"use client"
import {useState,useRef,useLayoutEffect} from "react"
import {options,artwork,billing,thanks} from "./options"

function Flower(){return <svg viewBox="-110 -110 220 220" fill="none" stroke="currentColor" strokeWidth=".7" aria-hidden="true">
{[99,95,74,71,44,41,15,11].map(r=><circle key={r} r={r}/>)}
{Array.from({length:24},(_,i)=><g key={i} transform={'rotate('+i*15+')'}>
<path d="M0 -44Q-16 -53 0 -71Q16 -53 0 -44M0 -49Q-8 -55 0 -65Q8 -55 0 -49M0 -74Q-16 -84 0 -95Q16 -84 0 -74M0 -79Q-8 -85 0 -90Q8 -85 0 -79M0 -99Q-7 -100 0 -109Q7 -100 0 -99"/>
<circle cy="-85" r="1.4" fill="currentColor"/><circle cy="-97" r="1"/>
{i%2===0&&<path d="M0 -15C-19 -26 -2 -32 0 -41C2 -32 19 -26 0 -15M0 -19Q-9 -25 0 -34Q9 -25 0 -19"/>}
</g>)}</svg>}
function Mini({i,portrait}:{i:number,portrait:boolean}){return <span className={'mini m'+i+(portrait?' vertical':'')}><i/><i/></span>}
type SpreadProps = {i:number, portrait:boolean, size:string}
function Spread({i,portrait,size}:SpreadProps){
 const ad=<div className="ad"><Flower/><span>YOUR</span>Advertisement<small>{size}</small><Flower/></div>
 const editorial=<div className="page editorial"><Flower/><strong>{i===2?'With thanks':i===1?'Welcome':'Programme'}</strong><div className="lines"/><div className="lines"/><Flower/></div>
 const cover=<div className="page cover"><Flower/><strong>SWARA</strong><small>7 FEBRUARY 2027</small><Flower/></div>
 return <div className={'spread b'+i+(i===5&&portrait?' portrait':'')}>
  {i===3 ? ad : <>
   {i<2 ? <div className="page">{ad}</div> : editorial}
   {i===0 ? cover : i===1 ? editorial : <div className="page">{i===5&&<div className="lines"/>}{ad}</div>}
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
  if(from.i===props.i && from.size===props.size)return
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){setTurn(null);return}
  setTurn({from,direction:props.direction})
  const timer=setTimeout(()=>setTurn(null),760)
  return ()=>clearTimeout(timer)
 },[props.i,props.size])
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
const [i,selectPlacement]=useState(1),[portrait,orient]=useState(false),[step,go]=useState(0),[art,setArt]=useState(artwork[1]),[busy,setBusy]=useState(false),[error,fail]=useState(''),[ref,done]=useState('')
const start=useRef<{x:number,y:number}|null>(null),id=useRef('')
const direction=useRef(1)
function pick(j:number,way=j>i?1:-1){
 if(j===i)return
 direction.current=way
 selectPlacement(j)
}
const [name,price,dim]=options[i],size=i===5&&portrait?'74 × 210 mm':dim
function next(n:number){go(n);window.scrollTo(0,0)}
async function send(e:React.FormEvent<HTMLFormElement>){
e.preventDefault();if(busy)return
setBusy(true);fail('')
try{
id.current ||= crypto.randomUUID()
const r=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(e.currentTarget)),id:id.current,choice:String(i),orientation:i===5?(portrait?'Portrait':'Landscape'):''})})
if(!r.ok)throw Error(r.status===400?'Check all fields and use https:// links.':'Could not save. Please retry or contact Euphony.')
const result=await r.json() as {id:string};done(result.id.slice(0,8).toUpperCase());next(2)
}catch(err){fail(err instanceof Error?err.message:'Could not save. Please try again.')}finally{setBusy(false)}
}
return <>
<header><div className="brand"><img src="/euphony.png" alt="Euphony Australia"/><b>SWARA</b></div><div className="date">7 February 2027 <em>✦</em> Drum Theatre, Dandenong</div><a href="mailto:contact@euphony.au">Contact us</a></header>
<main hidden={step!==0}><div className="intro"><div className="eyebrow">Souvenir advertising</div>
<h1>Choose your ad placement</h1><p>Explore the A5 concert souvenir and see where your advertisement will appear.</p></div>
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
<div className="canvas"><Book direction={direction.current} i={i} portrait={portrait} size={size}/></div>
<div className="controls"><button aria-label="Previous placement" onClick={()=>pick((i+5)%6,-1)}>‹</button><div aria-live="polite"><b>{name}</b><small>{size}</small></div><button aria-label="Next placement" onClick={()=>pick((i+1)%6,1)}>›</button></div>
</section>
<section className="choices"><div className="labels">Placement <span>Price (AUD)</span></div>
{options.map(([title,cost],j)=><button key={title} aria-pressed={j===i} className="option" onClick={()=>pick(j)}><Mini i={j} portrait={portrait}/>{title}<strong>${cost}</strong><span className="radio"/></button>)}
{i===5&&<div className="orient">{['Landscape','Portrait'].map((v,k)=><button key={v} aria-pressed={!!k===portrait} onClick={()=>{direction.current=k?1:-1;orient(!!k)}}>{v}</button>)}</div>}
<button className="primary" onClick={()=>next(1)}>Continue with {name.toLowerCase()} · ${price}</button>
<small>Subject to availability. No payment is taken here.</small></section></div></main>
<form hidden={step!==1} onSubmit={send}>
<button type="button" disabled={busy} className="back" onClick={()=>next(0)}>Change placement</button>
<h1>Registration details</h1><p className="summary">{name} · {size} · AUD ${price}</p>
<fieldset disabled={busy}><legend>About your business</legend>
{[['business','Business name for print'],['contact','Contact name'],['email','Email','email'],['phone','Phone','tel'],['social','Social handles (optional)'],['referrer','Euphony contact (optional)']].map(([n,l,t],k)=><label key={n}>{l}<input name={n} required={k<4} type={t||'text'} maxLength={180} pattern={t?undefined:'.*\\S.*'}/></label>)}</fieldset>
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
{step===2&&<article><div className="eyebrow">SWARA 2027</div><h1>Thank you for your support</h1><p>Request {ref} · {name} · AUD ${price}</p><p>Your request has been saved. Euphony will confirm availability and payment details separately.</p>{art===artwork[1]&&<p>Email your {size} artwork to <a href="mailto:contact@euphony.au">contact@euphony.au</a> with your reference.</p>}<a href="/">Start a new request</a></article>}
<footer>Euphony Australia · SWARA 2027 <a href="/committee">Committee register</a></footer></>}
