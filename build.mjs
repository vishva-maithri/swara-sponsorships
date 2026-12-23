import {build} from 'esbuild'
import {cp, mkdir, copyFile} from 'node:fs/promises'
await cp('public','dist',{recursive:true})
await mkdir('dist/committee',{recursive:true})
await copyFile('public/index.html','dist/committee/index.html')
await build({entryPoints:['app/main.tsx'],bundle:true,external:['/swara-2027.webp'],jsx:'automatic',minify:true,outdir:'dist'})
