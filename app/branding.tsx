// Windows into the supplied 1156 × 1435 poster. Preserve the original lettering and linework.
const crops={
  title:[251,261,659,148],
  signature:[420,262,314,204],
  choir:[228,585,707,843],
  flower:[7,0,87,86],
  lotus:[46,753,181,356],
  logo:[491,51,178,165],
} as const

export function Art({part}:{part:keyof typeof crops}){
 const [x,y,w,h]=crops[part]
 return <svg aria-hidden="true" className={'art '+part} viewBox={[x,y,w,h].join(' ')} width={w} height={h} overflow="hidden">
  <image href="/swara-2027.webp" width="1156" height="1435"/>
 </svg>
}

export function Masthead(){
 return <>
  <div className="paper" aria-hidden="true"><i/><i/><i/><i/></div>
  <header className="mast"><Art part="flower"/>
   <a className="euphony" href="/" aria-label="Euphony Australia home"><Art part="logo"/></a>
   <div className="billing">
    <div className="when">07 Feb <span>2027 · 3 PM</span></div>
    <a href="/" className="wordmark" aria-label="ස්වර — Swara"><Art part="title"/><span>“Swara”</span></a>
    <div className="where">Drum Theatre<span>Dandenong</span></div>
   </div>
   <a className="contact" href="mailto:contact@euphony.au">Contact us</a>
  <Art part="flower"/></header>
 </>
}

export function Colophon(){
 return <footer><Art part="flower"/><div>Euphony Australia · SWARA 2027<span>Directed by Rushan Hewawasam</span></div>
 <a href="/committee">Committee register</a><Art part="flower"/></footer>
}

export function Illustration(){
 return <div className="illustration"><Art part="lotus"/><Art part="choir"/><Art part="lotus"/></div>
}

export function Sun(){
 return <svg className="sun" viewBox="0 0 500 710" preserveAspectRatio="none" aria-hidden="true">
  <g stroke="#7a291b" strokeWidth="5" fill="none">
   <path d="M250 290V0M250 290L110 0M250 290L0 112M250 290L390 0M250 290L500 112"/>
   {[248,312,376,440,504,568,632].map(y=><path key={y} d={'M0 '+y+'h500'}/>)}
   <path fill="var(--clay)" d="M52 710V296a198 198 0 0 1 396 0V710"/>
   <path stroke="#e8ac54" strokeWidth="2.5" d="M59 710V296a191 191 0 0 1 382 0V710"/>
  </g>
 </svg>
}
