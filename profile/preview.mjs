import http from 'node:http'
import fs from 'node:fs'
const page=theme=>'<!doctype html><html lang="en" style="color-scheme:'+theme+'"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Qaid / '+theme+'</title><style>body{margin:0 auto;max-width:896px;padding:18px;font:16px/1.5 system-ui;background:'+(theme==='dark'?'#0d1117;color:#e6edf3':'#fff;color:#1f2328')+'}img{max-width:100%;vertical-align:middle}p{margin:16px 0}a{color:'+(theme==='dark'?'#ff8585':'#9a0b10')+'}summary{cursor:pointer}details{margin:12px 0}nav{display:flex;gap:22px}nav b{margin-right:auto}</style><nav><b>qaid-u / README.md</b><a href="/light">Light</a><a href="/dark">Dark</a><a href="/">Both</a></nav>'+fs.readFileSync('profile/data/'+theme+'.html','utf8')+'</html>'
const both='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Qaid / Profile preview</title><style>body{display:flex;margin:0;background:#888;gap:1px}iframe{border:0;width:50%;height:100vh}@media(max-width:1100px){body{display:block}iframe{width:100%;height:90vh}}</style><iframe title="Dark" src="/dark"></iframe><iframe title="Light" src="/light"></iframe>'
for(const theme of ['light','dark'])fs.writeFileSync('profile/data/'+theme+'-preview.html',page(theme).replaceAll('src="','src="../../').replace('href="/light"','href="light-preview.html"').replace('href="/dark"','href="dark-preview.html"').replace('href="/"','href="preview.html"'))
fs.writeFileSync('profile/data/preview.html',both.replaceAll('src="/dark"','src="dark-preview.html"').replaceAll('src="/light"','src="light-preview.html"'))
http.createServer((req,res)=>{
 const path=req.url.slice(1)
 res.setHeader('Cache-Control','no-store')
 if(!path||['dark','light'].includes(path)){
  res.setHeader('Content-Type','text/html; charset=utf-8')
  res.end(path?page(path):both)
 }else if(/^(profile\/cards\/[\w-]+|red-spider-lily-preview)\.svg$/.test(path)&&fs.existsSync(path)){
  res.setHeader('Content-Type','image/svg+xml')
  fs.createReadStream(path).pipe(res)
 }else res.writeHead(404).end()
}).listen(53827,'127.0.0.1',()=>console.log('http://127.0.0.1:53827/'))
