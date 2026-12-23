import { GoogleAuth } from 'google-auth-library'

const fields = ["id","submitted","business","placement","aud","contact","email","phone","size","orientation","artwork","link","logo","billing","invoiceName","billingEmail","abn","acknowledgement","social","referrer","notes","consent"]
const headers = ["Request ID","Submitted (UTC)","Business","Placement","Price (AUD)","Contact","Email","Phone","Size","Orientation","Artwork","Artwork link","Logo link","Billing","Invoice name","Billing email","ABN","Acknowledgement","Social handles","Referred by","Notes","Consent"]
type Row = Record<string, string | number>

export function sheetsEnabled() {
  return Boolean(process.env.GOOGLE_SHEET_ID || process.env.GOOGLE_SERVICE_ACCOUNT_BASE64)
}

export function sheetStore() {
  const id = process.env.GOOGLE_SHEET_ID
  const secret = process.env.GOOGLE_SERVICE_ACCOUNT_BASE64
  if (!id || !/^[\w-]+$/.test(id) || !secret) throw Error('Incomplete Sheets settings')
  const {client_email, private_key} = JSON.parse(Buffer.from(secret, 'base64').toString('utf8'))
  if (!client_email || !private_key) throw Error('Missing service account credentials')
  const auth = new GoogleAuth({
    credentials: {client_email, private_key},
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  })
  const base = 'https://sheets.googleapis.com/v4/spreadsheets/' + id + '/values/Requests!'
  async function read(range:string): Promise<string[][]> {
    const result = await auth.request<{values?:string[][]}>({
      url:base + range, timeout:10000, headers:{'Cache-Control':'no-cache'}
    })
    return result.data.values || []
  }
  function check(first:string[]) {
    if (!first || headers.some((title,i)=>first[i]!==title)) throw Error('Unexpected column order')
  }
  return {
    async list() {
      const [head,...values] = await read('A1:V')
      check(head)
      return values.filter(row=>row[0]).map(row=>
        Object.fromEntries(fields.map((field,i)=>[field,row[i]??''])))
    },
    async append(row:Row) {
      check((await read('A1:V1'))[0])
      // Reconcile repeat submissions after a lost response before appending.
      if ((await read('A2:A')).some(([id])=>id===row.id)) return
      const response = await auth.request<{updates?:{updatedRows:number}}>({
        method:'POST', url:base+'A1:V:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS',
        data:{majorDimension:'ROWS',values:[fields.map(k=>row[k]??'')]},
        timeout:10000, retry:false
      })
      if (response.data.updates?.updatedRows!==1) throw Error('Unconfirmed append')
    }
  }
}
