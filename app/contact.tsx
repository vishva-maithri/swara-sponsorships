import {Illustration} from './branding'

export default function Contact(){
 return <main className="contact-page">
  <Illustration/>
  <div className="eyebrow">Euphony Australia</div>
  <h1>Contact us</h1>
  <p>For SWARA 2027 sponsorship and souvenir advertising enquiries, email Euphony or call Devin or Aaron.</p>
  <address>
   <a href="mailto:contact@euphony.au"><strong>Email Euphony</strong><span>contact@euphony.au</span></a>
   <a href="tel:+61404988662"><strong>Devin Weerakoon</strong><span>+61 404 988 662</span></a>
   <a href="tel:+61497237267"><strong>Aaron Nonis</strong><span>+61 497 237 267</span></a>
  </address>
  <a href="/">Back to souvenir advertising</a>
 </main>
}
