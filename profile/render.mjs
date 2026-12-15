import fs from 'node:fs'
import {createHash} from 'node:crypto'
import * as icons from 'simple-icons'
import subsetFont from 'subset-font'
import {XMLValidator} from 'fast-xml-parser'

const json=p=>JSON.parse(fs.readFileSync(p))
const c=json('profile/config.json')
const cache='profile/data/github.json'
const sample=!fs.existsSync(cache)||json(cache).username!==c.username
const d=sample?{commits:100,prs:12,issues:3,stars:9,repos:6,followers:4,languages:{Python:50,Dart:30,JavaScript:20},
 days:Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10),weekday:(i+3)%7,contributionCount:i%5,contributionLevel:['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'][i%5]}))}:json(cache)
if(sample)d.total=d.days.reduce((s,x)=>s+x.contributionCount,0)
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff')
const fonts=new Map()
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const range=n=>Array.from({length:n},(_,i)=>i)
const hash=s=>createHash('sha1').update(s).digest('hex').slice(0,7)
const dir='profile/cards/'
fs.mkdirSync(dir,{recursive:true})
const cards=new Map()
const css=`
text{font-family:JB,monospace}
.a{transform-box:fill-box;transform-origin:center;animation:pop 12s ease-in-out infinite both;animation-delay:var(--d)}
.flip{animation-name:flip}.drop{animation-name:drop}.line{animation-name:line;transform-origin:top}.shine{animation-name:shine}.ink{animation-name:ink}.tip{animation-name:tip}
@keyframes pop{0%,97%,100%{opacity:0;transform:scale(.15)}4%,91%{opacity:1;transform:scale(1)}}
@keyframes line{0%,97%,100%{transform:scaleY(0)}11%,91%{transform:scaleY(1)}}
@keyframes flip{0%,97%,100%{opacity:0;transform:scaleX(0)}6%,91%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,97%,100%{opacity:0;transform:translateY(-24px)}4%,91%{opacity:1;transform:none}}
@keyframes shine{0%,97%,100%{opacity:0;transform:scale(.3)}4%,91%{opacity:1;transform:none}21%,28%{filter:none}24%{filter:brightness(1.7)}}
@keyframes ink{0%,97%,100%{opacity:0}5%,42%,90%{opacity:1}52%,81%{opacity:.28}}
@keyframes tip{0%,97%,100%{opacity:0}3%,91%{opacity:1}}
@media(prefers-reduced-motion:reduce){.a{animation:none}}
`
const pixel={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f'}
const lineIcons={
 LinkedIn:'M4 10v10M4 5v1M10 20V10m0 5c0-7 10-7 10 0v5',
 Repositories:'M5 19V4h14v16H5a2 2 0 0 1 0-4h14M9 7h6',
 Stars:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 Email:'M2 5h20v14H2zM2 5l10 8L22 5'}
function wrap(s,n){
 const lines=['']
 for(const word of s.split(' ')){
  if(lines.at(-1).length+word.length>=n)lines.push(word)
  else lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
 }
 return lines
}
for(const dark of [false,true]){
 const mode=dark?'dark':'light'
 const [bg,border,fg,muted,...q]=(dark?'140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(x=>'#'+x)
 const red=q[4]
 let body='',letters=''
 const anim=(ms,type='pop')=>ms==null?'':` class="a ${type}" style="--d:${Math.round(ms)}ms"`
 function box(x,y,w,h,color,ms,type,r=3,stroke='none'){
  body+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}" stroke="${stroke}"${anim(ms,type)}/>`
 }
 const dot=(x,y,s,color,ms,type)=>box(x,y,s,s,color,ms,type,Math.min(3,s/5))
 function t(x,y,s,size=22,color=fg,ms,anchor='start',type='tip'){
  letters+=s
  body+=`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}"${anim(ms,type)}>${esc(s)}</text>`
 }
 function title(label,w=1280,note=''){
  for(const i of range(3))dot(36+i*16,38,12,q[i+2],i*80)
  t(102,53,label,26,fg,90)
  if(note)t(w-36,51,note,19,muted,240,'end')
 }
 function icon(name,x,y,s){
  const key=({SQL:'postgresql','Node.js':'nodedotjs'})[name]||name.toLowerCase().replace(/\W/g,'')
  const path=icons['si'+key[0].toUpperCase()+key.slice(1)]?.path
  body+=`<path transform="translate(${x} ${y}) scale(${s/24})" ${path?'fill="'+red+'"':'fill="none" stroke="'+red+'" stroke-width="2" stroke-linejoin="round"'} d="${path||lineIcons[name]||'M8 5L1 12l7 7M16 5l7 7-7 7'}"/>`
 }
 async function save(id,w,h,alt,link='',data=false){
  if(sample&&data)t(w-30,h-10,'Sample data',15,red,null,'end')
  const glyphs=[...new Set(letters)].sort().join('')
  if(!fonts.has(glyphs))fonts.set(glyphs,(await subsetFont(font,glyphs,{targetFormat:'woff2'})).toString('base64'))
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img"><title>${esc(alt)}</title><style>@font-face{font-family:JB;src:url(data:font/woff2;base64,${fonts.get(glyphs)}) format('woff2')}${css}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="22" fill="${bg}" stroke="${border}" stroke-width="2"/>${body}</svg>`
  const valid=XMLValidator.validate(svg)
  if(valid!==true||/href=|<script|@import/.test(svg))throw Error(id+JSON.stringify(valid))
  fs.writeFileSync(dir+id+'-'+mode+'.svg',svg)
  cards.set(id,{w,alt,link})
  body=letters=''
 }
 // The face alternates between solid tiles and a more visible ASCII layer.
 const shades=(dark?'451116 781319 a31c22 d93239 ff6162 ff9891 ffd3c7':'540608 83090e ab1015 d52227 ed534d f4897d f7b3a6').split(' ')
 for(const [y,row] of c.portrait.entries())for(const [x,ch] of [...row].entries()){
  const k='@#%*+=:'.indexOf(ch),X=31+x*9,Y=30+y*9,delay=12*(x+y)
  dot(X,Y,8,k<0?q[0]:'#'+shades[k],delay,'ink')
  if(k>=0)t(X+4,Y+7,ch,9,k<3?(dark?'#ff9189':'#ffc0b8'):(dark?'#ffdad3':'#8e1014'),delay,'middle')
 }
 t(438,63,'@'+c.username,23,red,100)
 t(1236,63,c.name,23,muted,160,'end')
 const name=c.shortName.toUpperCase(),step=Math.min(26,Math.floor(800/(name.length*6-1)))
 for(const x of range(Math.floor(800/step)))for(const y of range(7)){
  const X=438+x*step,Y=90+y*step,k=Math.floor(x/6),bits=pixel[name[k]]?.slice(y*2,y*2+2)
  dot(X,Y,step-4,q[parseInt(hash(x+','+y),16)%12>9?1:0])
  if(parseInt(bits,16)&(16>>(x%6)))dot(X,Y,step-4,red,250+x*32+y*10,'shine')
 }
 t(438,320,c.role,30,fg,700)
 t(438,367,c.study+'   /   '+c.location,23,muted,850)
 await save('header',1280,420,c.name+' · '+c.role+' · '+c.study+' · '+c.location)
 title('git log --graph',1280,c.status)
 box(51,105,4,(c.about.length-1)*53, q[2],0,'line')
 c.about.forEach(([date,msg],i)=>{
  const y=114+i*53,delay=i*225
  dot(43,y-16,20,i?q[2]:red,delay)
  t(83,y,hash(msg),22,red,delay)
  if(!i)t(201,y,'(HEAD -> main)',21,red,delay)
  t(i?201:402,y,msg,22,fg,delay)
  t(1238,y,date,21,muted,delay,'end')
 })
 await save('about',1280,115+c.about.length*53,c.about.map(a=>a.join(' · ')).join(' / '))
 title('Education · experience · awards',1280,'A short record of the work behind the projects')
 const journey=[
  ['Education',c.background.split('\n').slice(0,1)],
  ['Building now',c.background.split('\n').slice(1,2)],
  ['Experience',c.background.split('\n').slice(2,5)],
  ['Credentials & awards',c.background.split('\n').slice(5)]
 ]
 journey.forEach(([heading,items],column)=>{
  const x=36+column*302
  box(x,87,282,285,q[0],column*180,'flip',12,border)
  t(x+20,120,heading,20,red,column*180)
  let y=153
  items.forEach((item,index)=>{
   const clean=item.replace(/^-\\s*/,'').replaceAll('**','')
   const lines=wrap(clean,25)
   dot(x+20,y-14,12,q[2+Math.min(2,column)],column*180+index*130)
   lines.forEach(line=>{t(x+43,y,line,16,fg,column*180+index*130);y+=24})
   y+=16
  })
 })
 await save('experience',1280,402,'Education, experience, credentials and awards')
 title('Tech stack',1280,'Languages / frameworks / tools')
 c.stack.slice(0,16).forEach((name,i)=>{
  const x=36+i%8*152,y=84+Math.floor(i/8)*149
  body+=`<g${anim(i*70,'flip')}>`
  box(x,y,139,139,q[0],null,null,12)
  icon(name,x+43,y+26,53)
  t(x+69.5,y+113,name,19,fg,null,'middle')
  body+='</g>'
 })
 await save('stack',1280,105+Math.ceil(c.stack.length/8)*149,c.stack.join(', '))

 title('GitHub',630,d.followers+' followers')
 const stats=[d.commits,d.prs,d.issues,d.stars,d.repos],labels=['Commits','PRs','Issues','Stars','Repos']
 const scale=Math.log1p(Math.max(1,...stats))
 stats.forEach((n,i)=>{
  const x=83+i*116,count=Math.ceil(Math.log1p(n)/scale*10)
  for(const j of range(10))for(const k of range(4)){
   const X=x-37+k*19,Y=293-j*19
   dot(X,Y,16,q[0])
   if(j<count)dot(X,Y,16,q[2+Math.floor(j*3/count)],i*92+j*65+k*17,'drop')
  }
  t(x,294-count*19,n,24,fg,450+i*100,'middle')
  t(x,345,labels[i],20,muted,200,'middle')
 })
 await save('stats',630,386,stats.map((n,i)=>n+' '+labels[i]).join(', '),'',true)
 title('Languages',630,'1 tile = 1%')
 const entries=Object.entries(d.languages).sort((a,b)=>b[1]-a[1])
 const sum=arr=>arr.reduce((s,e)=>s+e[1],0)
 const total=sum(entries)
 const parts=entries.length>5?[...entries.slice(0,4),['Other',sum(entries.slice(4))]]:entries
 const colors=[red,q[3],dark?'#ff9d91':'#69080b',dark?'#b32b3c':'#f08473',muted]
 let end=0,cumulative=0
 parts.forEach(([name,size],i)=>{
  cumulative+=size
  const next=Math.round(cumulative*100/total)
  dot(325,102+i*52,17,colors[i],i*110)
  t(355,118+i*52,name,20,fg,i*110)
  t(596,118+i*52,(next-end)+'%',21,muted,i*110,'end')
  while(end<next){
   dot(36+(end%10)*26,90+Math.floor(end/10)*26,22,colors[i],end*13)
   end++
  }
 })
 if(!total)t(40,180,'No language data',22)
 await save('languages',630,386,'Public repository languages by byte size · '+parts.map(e=>e[0]).join(', '),'',true)
 const days=d.days
 let longest=[],current=[]
 for(const day of days){
  if(day.contributionCount)current.push(day)
  else if(day!==days.at(-1))current=[]
  if(current.length>longest.length)longest=current.slice()
 }
 const date=day=>new Date(day.date+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})
 const dates=arr=>arr.length?date(arr[0])+(arr.length>1?' - '+date(arr.at(-1)):''):'No active days'
 const period=days[0].date+' / '+days.at(-1).date
 title('Contribution calendar',1280,period)
 let last=-5
 for(const [i,day] of days.entries()){
  const col=Math.floor((i+days[0].weekday)/7),x=36+col*15,y=136+day.weekday*15
  if(day.date.endsWith('-01')&&col-last>=3&&col<51){
   t(x,117,date(day).split(' ')[1],16,muted,100)
   last=col
  }
  const level=['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'].indexOf(day.contributionLevel)
  dot(x,y,12,q[level],col*16+day.weekday*12)
  const idx=longest.indexOf(day)
  if(idx>=0)box(x,y,12,12,red,1350+idx*(1400/longest.length),'tip',2,fg)
 }
 t(36,286,'Less',17,muted)
 q.forEach((color,i)=>dot(90+i*19,274,14,color,150+i*60))
 t(197,286,'More',17,muted)
 box(610,274,13,13,red,350,'tip',2,fg)
 t(637,286,'Longest streak',17,muted)
 ;[[d.total,'Contributions','Past year'],[current.length,'Current streak',dates(current)],[longest.length,'Longest streak',dates(longest)]].forEach(([n,label,sub],i)=>{
  t(956,126+i*76,n,35,red,230+i*200,'end')
  t(982,116+i*76,label,22,fg,230+i*200)
  t(982,143+i*76,sub,18,muted,230+i*200)
 })
 await save('streak',1280,328,d.total+' contributions · current streak '+current.length+' days · longest '+longest.length+' days · '+period,'',true)
 const featured=c.projects.filter(p=>p.video&&p.screens).slice(0,4)
 title('Selected projects',1280,'Video demos + screenshots')
 await save('projects',1280,88,'Selected projects with demo videos and screenshots')
 for(const [i,p] of featured.entries()){
  t(33,62,'0'+(i+1),24,red,70)
  t(87,63,p.name,32,fg,120)
  for(const j of range(5))dot(489+j*22,46,16,q[j],j*85)
  wrap(p.description,41).forEach((l,j)=>t(33,116+j*33,l,22,fg,200+j*105))
  let x=33
  p.tags.forEach((tag,j)=>{
   const w=tag.length*11.5+24
   box(x,214,w,36,q[0],310+j*100,'flip',6)
   t(x+12,239,tag,19,fg,400+j*100)
   x+=w+10
  })
  dot(34,284,15,p.language==='Python'?'#3572A5':red,300)
  t(62,300,p.language,21,muted,370)
  t(596,300,'View repository +',20,red,500,'end')
  await save('project-'+i,630,334,p.name+' · '+p.description,'https://github.com/'+c.username+'/'+p.repo)
 }
 for(const [i,[label,url]] of c.links.entries()){
  body+=`<g${anim(i*100,'flip')}>`
  icon(label,30,31,34)
  t(84,56,label,23)
  body+='</g>'
  await save('link-'+i,294,96,label,url)
 }
 t(36,65,'git push origin main',24,fg,40)
 for(const i of range(31)){
  dot(368+i*18,50,14,q[0])
  dot(368+i*18,50,14,q[2+Math.floor(i/11)],i*50)
 }
 t(1242,65,'Everything up-to-date',22,red,1700,'end')
 await save('footer',1280,114,'git push origin main · Everything up-to-date')
}
function image(id,mode){
 const {w,alt,link}=cards.get(id),path=dir+id+'-'
 const img=`<img src="${path}${mode||'light'}.svg" alt="${esc(alt)}" width="${w===1280?100:w===630?49:23}%">`
 const pic=mode?img:`<picture><source media="(prefers-color-scheme: dark)" srcset="${path}dark.svg">${img}</picture>`
 return link?`<a href="${esc(link)}">${pic}</a>`:pic
}
function layout(mode){
 const row=(...ids)=>'<p align="center">'+ids.map(id=>image(id,mode)).join(' ')+'</p>'
 const detail=(label,md)=>'<details><summary>'+esc(label)+'</summary>\n\n'+md+'\n\n</details>'
 const media=c.projects.filter(p=>p.video&&p.screens).slice(0,4)
 const items=[row('header'),row('about'),row('experience'),
 `<p align="center"><b>${esc(c.flower.title)}</b><br><img src="${c.flower.file}" alt="Animated red spider lily" width="720"><br><sub>${esc(c.flower.caption)}</sub></p>`,
 row('stack'),detail('More tools',c.more.join(' · ')),row('stats','languages'),row('streak'),row('projects')]
 for(let i=0;i<media.length;i+=2){
  const pair=media.slice(i,i+2)
  items.push(row(...pair.map((p,j)=>'project-'+(i+j))))
  items.push('<p align="center">'+pair.map(p=>{
   const root='https://github.com/'+c.username+'/'+p.repo
   const videoRoot=p.video.startsWith('profile/')?'https://github.com/'+c.username+'/'+c.username:root
   return `<b>${esc(p.name)}</b> · <a href="${videoRoot}/blob/main/${p.video}">Video</a> / <a href="${root}/tree/main/${p.screens}">Screenshots</a>`
  }).join(' &nbsp; · &nbsp; ')+'</p>')
 }
 const notes=c.archive.join('\n\n')
 const previewNotes=notes.replace(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g,'<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replaceAll('\n\n','<br><br>')
 items.push(detail('All project notes',mode?previewNotes:notes),row(...c.links.map((_,i)=>'link-'+i)),row('footer'))
 if(!mode)items.push('<p align="center"><img src="https://komarev.com/ghpvc/?username='+encodeURIComponent(c.username)+'&amp;style=flat-square&amp;color=9A0B10&amp;label=Profile+views" alt="Profile views"></p>')
 return items.join('\n\n')
}
fs.writeFileSync('README.md',layout()+'\n')
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.svg'))){
 if(XMLValidator.validate(fs.readFileSync(dir+f,'utf8'))!==true)throw Error(f)
}
if(XMLValidator.validate(fs.readFileSync(c.flower.file,'utf8'))!==true)throw Error(c.flower.file)
console.log('Validated',cards.size*2,'cards and the original lily.',sample?'Sample data':'GitHub data')
fs.mkdirSync('profile/data',{recursive:true})
for(const theme of ['dark','light'])fs.writeFileSync('profile/data/'+theme+'.html',layout(theme))
