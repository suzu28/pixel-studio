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

新規と .cjs は指定なしで32・64・128の3サイズを生成。--size 48x32 または --size 32,64 も指定できます。
既存のJSONは生成済みサイズのみ選択できます。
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
  const json=file=>JSON.parse(fs.readFileSync(file,'utf8'))
  const sizes=v.size===undefined?undefined:v.size.split(',').map(s=>{
    const m=/^(\d+)(?:[x×](\d+))?$/.exec(s.trim())
    if(!m)throw Error('サイズ指定例　--size 48x32 または --size 32,64,128')
    const w=+m[1],h=+(m[2]||m[1])
    P.dimensions(w,h,1,1)
    return {w,h}
  })
  if(cmd==='serve')return require('./src/server.cjs')(file,Number(v.port??4173),sizes)
  function apply(a){
    if(v.palette){
      const p=Object.hasOwn(P.presets,v.palette)?{colors:P.presets[v.palette],name:v.palette}:json(v.palette)
      P.recolor(a,p.colors||p,p.name||'カスタム')
    }
    if(v.name)a.name=v.name
    if(v.motion)a=P.animate(a,{effect:v.motion,layer:v.layer===undefined?undefined:Number(v.layer),
      frame:Number(v.frame??0),amount:Number(v.amount??2),frames:Number(v.frames??8),ms:Number(v.ms??120)})
    return P.validate(a)
  }
  if(cmd==='new'){
    const a=P.generate(size=>apply(P.create({...size,name:path.parse(file).name,frames:Number(v.frames??1),ms:Number(v.ms??120)})),sizes)
    fs.mkdirSync(path.dirname(file),{recursive:true})
    return fs.writeFileSync(file,JSON.stringify(a,null,2),{flag:'wx'})
  }
  if(!['check','render'].includes(cmd))throw Error(help)
  let a
  if(file.endsWith('.cjs')){
    const make=require(file)
    a=P.generate(size=>make(P,{...size}),sizes)
  }else{
    a=P.read(json(file))
    if(sizes){
      if(sizes.length!==1)throw Error('既存作品は生成済みのサイズを1つ指定するか、全サイズを出力してください')
      a=P.single(P.pick(a,sizes[0].w,sizes[0].h))
    }
  }
  if(v.motion||v.name||v.palette){
    const others=(a.alternates||[]).map(apply)
    a=apply(P.single(a))
    if(others.length)a.alternates=others
  }
  for(const b of P.drawings(a))
    console.log(b.name+'　'+b.w+' × '+b.h+' px　'+b.layers.length+' 層　'+b.palette.length+' 色　'+b.frames.length+' コマ　'+P.order(b).reduce((s,i)=>s+b.frames[i].ms,0)+' ms')
  if(cmd==='check')return
  const dir=path.resolve(v.out||path.join('dist',path.parse(file).name))
  if(path.join(dir,'art.json')===file&&(v.motion||v.palette||v.name||sizes))throw Error('変換した作品には別の --out フォルダを指定してください')
  function images(b){
    const scale=Number(v.scale??Math.min(8,Math.max(1,Math.floor(512/Math.max(b.w,b.h)))))
    return {'preview.gif':P.gif(b,scale),'still.png':png(b),'sheet.png':png(b,1,true),'preview.png':png(b,scale)}
  }
  const outputs={...images(a),'editor.html':build(a),'art.json':JSON.stringify(a,null,2)}
  if(a.alternates)for(const b of P.drawings(a)){
    const sub=P.sizeKey(b)
    for(const [name,data] of Object.entries(images(b)))outputs[sub+'/'+name]=data
  }
  fs.mkdirSync(dir,{recursive:true})
  for(const [name,data] of Object.entries(outputs)){
    const dest=path.join(dir,name)
    if(dest===file)continue
    fs.mkdirSync(path.dirname(dest),{recursive:true})
    if(fs.existsSync(dest)&&!fs.lstatSync(dest).isFile())throw Error('出力先を確認してください　'+dest)
    const tmp=dest+'.'+process.pid+'.tmp'
    fs.writeFileSync(tmp,data,{flag:'wx'})
    fs.renameSync(tmp,dest)
  }
  console.log(dir)
}
try{main()}catch(err){console.error(err.message);process.exitCode=1}
