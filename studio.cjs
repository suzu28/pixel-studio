#!/usr/bin/env node
'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {parseArgs}=require('node:util')
const P=require('./src/core.cjs')
const png=require('./src/png.cjs')
const build=require('./build.cjs')
const help=`Pixel Studio ・ Node.js 20+
  node studio.cjs new art.json --size 48x32 --frames 8 --ms 120
  node studio.cjs check art.json
  node studio.cjs render art.json --motion float --amount 3 --frames 8
  node studio.cjs render examples/cat.cjs --out dist/cat --scale 8
  node studio.cjs render art.json --palette sunset.palette.json --out dist/sunset
  node studio.cjs serve art.json [--port 4173]
  node studio.cjs palettes

render は編集用JSON、単体HTML、透過GIF、等倍PNG・シート、拡大PNGを出力します。
.cjs はローカルで実行されます。自作または信頼できるコードだけを指定してください。`
function main(){
  const strings=['size','frames','ms','palette','name','out','scale','port','motion','layer','amount','frame']
  const options=Object.fromEntries(strings.map(k=>[k,{type:'string'}]))
  const {values:v,positionals:[cmd,input]}=parseArgs({options:{...options,help:{type:'boolean'}} ,allowPositionals:true})
  if(!cmd||v.help)return console.log(help)
  if(cmd==='palettes')return console.log(JSON.stringify(P.presets,null,2))
  if(!input)throw Error('入力ファイルを指定してください\n'+help)
  const file=path.resolve(input)
  if(cmd==='serve')return require('./src/server.cjs')(file,Number(v.port??4173))
  const json=file=>JSON.parse(fs.readFileSync(file,'utf8'))
  function apply(a){
    if(v.palette){
      const p=Object.hasOwn(P.presets,v.palette)?{colors:P.presets[v.palette],name:v.palette}:json(v.palette)
      P.recolor(a,p.colors||p,p.name||'カスタム')
    }
    if(v.name)a.name=v.name
    return P.validate(a)
  }
  if(cmd==='new'){
    const size=(v.size||'32x32').split(/[x×]/).map(Number)
    if(size.length!==2)throw Error('サイズ指定例　--size 48x32')
    const a=apply(P.create({w:size[0],h:size[1],name:path.parse(file).name,frames:Number(v.frames??1),ms:Number(v.ms??120)}))
    fs.mkdirSync(path.dirname(file),{recursive:true})
    return fs.writeFileSync(file,JSON.stringify(a,null,2),{flag:'wx'})
  }
  if(!['check','render'].includes(cmd))throw Error(help)
  let a=apply(P.read(file.endsWith('.cjs')?require(file)(P):json(file)))
  if(v.motion)a=P.animate(a,{effect:v.motion,layer:v.layer===undefined?undefined:Number(v.layer),
    frame:Number(v.frame??0),amount:Number(v.amount??2),frames:Number(v.frames??8),ms:Number(v.ms??120)})
  console.log(a.name+'　'+a.w+' × '+a.h+' px　'+a.layers.length+' 層　'+a.palette.length+' 色　'+a.frames.length+' コマ　'+P.order(a).reduce((s,i)=>s+a.frames[i].ms,0)+' ms')
  if(cmd==='check')return
  const scale=Number(v.scale??Math.min(8,Math.max(1,Math.floor(512/Math.max(a.w,a.h)))))
  const dir=path.resolve(v.out||path.join('dist',path.parse(file).name))
  if(path.join(dir,'art.json')===file&&(v.motion||v.palette||v.name))throw Error('変換した作品には別の --out フォルダを指定してください')
  const outputs={
    'preview.gif':P.gif(a,scale),
    'still.png':png(a),'sheet.png':png(a,1,true),'preview.png':png(a,scale),
    'editor.html':build(a),'art.json':JSON.stringify(a,null,2)
  }
  fs.mkdirSync(dir,{recursive:true})
  for(const [name,data] of Object.entries(outputs)){
    const dest=path.join(dir,name)
    if(dest===file)continue
    if(fs.existsSync(dest)&&!fs.lstatSync(dest).isFile())throw Error('出力先を確認してください　'+dest)
    const tmp=dest+'.'+process.pid+'.tmp'
    fs.writeFileSync(tmp,data,{flag:'wx'})
    fs.renameSync(tmp,dest)
  }
  console.log(dir)
}
try{main()}catch(err){console.error(err.message);process.exitCode=1}
