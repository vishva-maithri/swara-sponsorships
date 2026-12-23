import {createRoot} from 'react-dom/client'
import Contact from './contact'
import Home from './page'
import Committee from './committee/page'
import {Masthead,Colophon} from './branding'
import './globals.css'
import './poster.css'
const route=location.pathname.split('/')[1]
const Page=route==='contact'?Contact:route==='committee'?Committee:Home
createRoot(document.getElementById('root')!).render(<>
 <Masthead/>
 <Page/>
 <Colophon/>
</>)
