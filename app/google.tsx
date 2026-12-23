import {useEffect,useRef,useState} from 'react'

export type Sponsor={name:string,email:string,credential:string}
type GoogleID={
 initialize(options:{client_id:string,callback:(result:{credential:string})=>void}):void
 renderButton(element:HTMLElement,options:Record<string,string>):void
}
declare global {interface Window {google?:{accounts?:{id?:GoogleID}}}}

let sdk:Promise<GoogleID>|undefined
let receive:((token:string)=>void)|undefined
function loadGoogle(clientId:string){
 if(!sdk)sdk=new Promise<GoogleID>((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='https://accounts.google.com/gsi/client'
  script.async=true
  script.onerror=()=>reject(Error('Google sign-in could not load.'))
  script.onload=()=>{
   const google=window.google?.accounts?.id
   if(!google)return reject(Error('Google sign-in unavailable.'))
   google.initialize({client_id:clientId,callback:result=>receive?.(result.credential)})
   resolve(google)
  }
  document.head.append(script)
 })
 return sdk
}

export function SignIn({selection,onSuccess,back}:{
 selection:string,onSuccess:(user:Sponsor)=>void,back:()=>void
}){
 const target=useRef<HTMLDivElement>(null)
 const [message,setMessage]=useState('Loading Google sign-in…')
 useEffect(()=>{
  const controller=new AbortController()
  const signal=controller.signal
  async function verify(credential:string){
   setMessage('Verifying your account…')
   try{
    const response=await fetch('/api/requests?view=identity',{
     method:'POST',signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+credential},body:'{}'
    })
    if(response.status===429){setMessage('Too many attempts. Wait a minute and try again.');return}
    if(!response.ok)throw Error()
    const {name,email}=await response.json()
    if(!signal.aborted)onSuccess({name,email,credential})
   }catch{if(!signal.aborted)setMessage('Unable to verify this account. Please sign in again.')}
  }
  async function init(){
   try{
    const response=await fetch('/api/requests?view=google',{signal,cache:'no-store'})
    if(!response.ok)throw Error()
    const {clientId}=await response.json()
    const google=await loadGoogle(clientId)
    if(signal.aborted||!target.current)return
    receive=verify
    google.renderButton(target.current,{theme:'outline',size:'large',text:'continue_with'})
    setMessage('')
   }catch{if(!signal.aborted)setMessage('Google sign-in is unavailable. Reload the page or contact Euphony.')}
  }
  init()
  return ()=>{controller.abort();receive=undefined}
 },[])
 return <article>
  <div className="eyebrow">Souvenir advertising</div>
  <h1>Sign in to continue</h1>
  <p>{selection}</p>
  <p>We’ll use your Google name and verified email to fill in your contact details. Your placement is reserved only after submission.</p>
  <div ref={target} style={{display:'flex',justifyContent:'center',minHeight:44}}/>
  <p role="status">{message}</p>
  <button className="back" onClick={back}>Change placement</button>
 </article>
}
