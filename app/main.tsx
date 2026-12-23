import {createRoot} from 'react-dom/client'
import Home from './page'
import Committee from './committee/page'
import './globals.css'
createRoot(document.getElementById('root')!).render(location.pathname.startsWith('/committee')?<Committee/>:<Home/>)
