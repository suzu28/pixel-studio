'use strict'
const fs=require('node:fs')
const path=require('node:path')
function build(art){
  const read=name=>fs.readFileSync(path.join(__dirname,'src',name),'utf8')
  const samples=art?'const samples=()=>['+JSON.stringify(art).replace(/</g,'\\u003c')+']':
    'const samples=()=>['+['cat','potion','camp'].map(k=>'P.generate(size=>('+require('./examples/'+k+'.cjs').toString()+')(P,size))').join(',\n')+']'
  return read('studio.html').replace('/*CSS*/',()=>read('style.css'))
    .replace('/*CORE*/',()=>read('core.cjs')).replace('/*SAMPLES*/',()=>samples)
    .replace('/*UI*/',()=>read('ui.js'))
    .replace('/*STORAGE_ID*/',art?require('node:crypto').createHash('sha256').update(JSON.stringify(art)).digest('hex'):'/*STORAGE_ID*/')
}
if(require.main===module){
  const html=build()
  for(const file of ['PixelStudio.html','docs/index.html']){
    fs.writeFileSync(path.join(__dirname,file),html)
  }
}
module.exports=build
