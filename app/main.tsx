import {createRoot} from 'react-dom/client'
import Home from './page'
import Committee from './committee/page'
import {Masthead,Colophon} from './branding'
import './globals.css'
import './poster.css'
createRoot(document.getElementById('root')!).render(<>
 <Masthead/>
 {location.pathname.startsWith('/committee')?<Committee/>:<Home/>}
 <Colophon/>
</>)
