import {readFile,writeFile,chmod} from 'node:fs/promises'
import {GoogleAuth} from 'google-auth-library'

const [path,link]=process.argv.slice(2)
const id=link?.match(/spreadsheets\/d\/([\w-]+)/)?.[1] || link
if (!path || !id || !/^[\w-]+$/.test(id)) throw Error('Supply the service account JSON path and quoted spreadsheet URL.')
const {client_email,private_key,type}=JSON.parse(await readFile(path,'utf8'))
if(type!=='service_account'||!client_email||!private_key) throw Error('Expected service account JSON.')
const credentials={client_email,private_key}
const auth=new GoogleAuth({credentials,scopes:['https://www.googleapis.com/auth/spreadsheets']})
try {
 const {data}=await auth.request({url:'https://sheets.googleapis.com/v4/spreadsheets/'+id+'/values/Requests!A1:V1'})
 if(data.values?.[0]?.[0]!=='Request ID'||data.values[0][21]!=='Consent') throw Error()
} catch {
 console.error('Check the Sheets API, spreadsheet URL and Requests tab. Give Editor access to',client_email)
 process.exit(1)
}
const old=await readFile('.env','utf8').catch(e=>{if(e.code==='ENOENT')return '';throw e})
const lines=old.split(/\r?\n/).filter(line=>!/^\s*(GOOGLE_SHEET_ID|GOOGLE_SERVICE_ACCOUNT_BASE64)\s*=/.test(line))
lines.push('GOOGLE_SHEET_ID='+id,'GOOGLE_SERVICE_ACCOUNT_BASE64='+Buffer.from(JSON.stringify(credentials)).toString('base64'))
await writeFile('.env',lines.join('\n')+'\n',{mode:0o600})
await chmod('.env',0o600)
console.log('Verified Google Sheet read access. Restart Netlify Dev and test a submission to confirm write access.')
