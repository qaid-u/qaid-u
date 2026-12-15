import fs from 'node:fs'
import sharp from 'sharp'
const config=JSON.parse(fs.readFileSync('profile/config.json'))
const raw=await sharp(process.argv[2]).extract({left:67,top:157,width:660,height:660}).resize(40,40).removeAlpha().raw().toBuffer()
const portrait=Array.from({length:40},(_,y)=>Array.from({length:40},(_,x)=>{
 const [r,g,b]=raw.subarray((y*40+x)*3,(y*40+x)*3+3)
 return b-r>23 && b>g*1.13 ? ' ' : '@#%*+=: '[Math.min(6,Math.floor((r*.3+g*.6+b*.1)/34))]
}).join(''))
config.portrait=portrait
fs.writeFileSync('profile/config.json',JSON.stringify(config,null,2)+'\n')
