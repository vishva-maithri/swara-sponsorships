import {build} from 'esbuild'
import {cp, mkdir, copyFile, readFile, writeFile} from 'node:fs/promises'
await cp('public','dist',{recursive:true})
await mkdir('dist/committee',{recursive:true})
await copyFile('public/index.html','dist/committee/index.html')
await mkdir('dist/contact',{recursive:true})
const contact=(await readFile('public/index.html','utf8'))
 .replace('SWARA 2027 · Souvenir advertising','Contact us · SWARA 2027')
 .replace(/<meta name="description".*?>/,'<meta name="description" content="Contact Euphony Australia about SWARA 2027 souvenir advertising and sponsorships.">')
await writeFile('dist/contact/index.html',contact)
await build({entryPoints:['app/main.tsx'],bundle:true,external:['/swara-2027.webp'],jsx:'automatic',minify:true,outdir:'dist'})
