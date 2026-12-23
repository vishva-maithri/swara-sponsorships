export const fields = ["id","submitted","business","placement","aud","contact","email","phone","size","orientation","artwork","link","logo","billing","invoiceName","billingEmail","abn","acknowledgement","social","referrer","notes","consent"]
export const headers = ["Request ID","Submitted (UTC)","Business","Placement","Price (AUD)","Contact","Email","Phone","Size","Orientation","Artwork","Artwork link","Logo link","Billing","Invoice name","Billing email","ABN","Acknowledgement","Social handles","Referred by","Notes","Consent"]
import {strToU8,zipSync} from 'fflate'
export type Entry=Record<string,string|number>

export function csv(rows:Entry[]){
 const quote=(value:unknown)=>{
  const s=String(value??'')
  return '"'+(/^\s*[=+@-]/.test(s)?"'":"")+s.replaceAll('"','""')+'"'
 }
 return new Blob(['\ufeff',[headers,...rows.map(row=>fields.map(k=>row[k]))]
   .map(line=>line.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})
}

// Minimal single-sheet Office Open XML workbook. Only the AUD price is numeric.
// Explicit inline strings keep phone numbers, ABNs and formula-like input literal.
export function workbook(rows:Entry[]){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 const pkg='http://schemas.openxmlformats.org/package/2006/relationships'
 const mime='application/vnd.openxmlformats-officedocument.spreadsheetml'
 const xml=(value:unknown)=>String(value??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'')
   .replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
 const widths=[40,28,30,24,16,26,35,21,21,18,26,40,40,24,30,35,18,30,25,25,55,14]
 const cols=widths.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')
 const lines=[headers,...rows.map(row=>fields.map(k=>row[k]))].map((line,i)=>{
  const cells=line.map((value,j)=>{
   const addr=String.fromCharCode(65+j)+(i+1)
   if(fields[j]==='aud' && Number.isFinite(value))return `<c r="${addr}"><v>${value}</v></c>`
   return `<c r="${addr}" t="inlineStr" s="${i?0:1}"><is><t xml:space="preserve">${xml(value)}</t></is></c>`
  })
  return `<row r="${i+1}">${cells.join('')}</row>`
 }).join('')
 const files={
  '[Content_Types].xml':strToU8(`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
   <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
   <Override PartName="/xl/workbook.xml" ContentType="${mime}.sheet.main+xml"/>
   <Override PartName="/xl/styles.xml" ContentType="${mime}.styles+xml"/>
   <Override PartName="/xl/worksheets/sheet1.xml" ContentType="${mime}.worksheet+xml"/></Types>`),
  '_rels/.rels':strToU8(`<Relationships xmlns="${pkg}"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),
  'xl/workbook.xml':strToU8(`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="SWARA 2027" sheetId="1" r:id="rId1"/></sheets></workbook>`),
  'xl/_rels/workbook.xml.rels':strToU8(`<Relationships xmlns="${pkg}">
   <Relationship Id="rId1" Type="${rel}/worksheet" Target="worksheets/sheet1.xml"/>
   <Relationship Id="rId2" Type="${rel}/styles" Target="styles.xml"/></Relationships>`),
  'xl/styles.xml':strToU8(`<styleSheet xmlns="${ns}">
   <fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts>
   <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF832916"/></patternFill></fill></fills>
   <borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
   <cellXfs count="2"><xf xfId="0" fontId="0" fillId="0" borderId="0" numFmtId="0"/><xf xfId="0" fontId="1" fillId="2" borderId="0" numFmtId="0" applyFont="1" applyFill="1"/></cellXfs>
   <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`),
  'xl/worksheets/sheet1.xml':strToU8(`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${lines}</sheetData><autoFilter ref="A1:V${rows.length+1}"/></worksheet>`)
 }
 return new Blob([zipSync(files)],{type:mime+'.sheet'})
}
