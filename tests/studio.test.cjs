'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const {execFileSync}=require('node:child_process')
const P=require('../src/core.cjs')
const build=require('../build.cjs')
const png=require('../src/png.cjs')

test('配布するHTMLとソースが一致する',()=>{
  assert.equal(fs.readFileSync(path.join(__dirname,'../PixelStudio.html'),'utf8'),build())
  assert.equal(fs.readFileSync(path.join(__dirname,'../docs/index.html'),'utf8'),build())
  const b=P.create({name:'</script><script>alert(1)</script>'})
  assert.ok(!build(b).includes(b.name))
})
test('透明、レイヤー順、色番号、検証',()=>{
  const a=P.create({w:3,h:1,layers:['背景','前景'],palette:Array(64).fill('#ffffff')})
  P.pen(a).stamp(1,0,'0-')
  P.pen(a,0,1).dot(1,0,63)
  assert.deepEqual([...P.pixels(P.read(a),0)],[0,64,63])
  a.layers[1].visible=false
  assert.deepEqual([...P.pixels(a,0)],[0,1,63])
  a.frames[0].rows[0][0]='...!'
  assert.throws(()=>P.validate(a))
  assert.throws(()=>P.create({w:0}))
  assert.throws(()=>P.create({w:256,h:256,frames:128,layers:Array(32).fill('L')}))
  assert.throws(()=>P.palette(['#ffffff','#12']))
})
test('旧データの昼を初期表示し、4つの色違いを保持する',()=>{
  const old=P.create({palette:['#ff00ff']})
  delete old.palette
  old.pal=[['#123456'],['#654321'],['#fedcba'],['#abcdef']]
  const a=P.read(old)
  assert.equal(a.palette[0],'#654321')
  assert.equal(a.variants[3].name,'夜')
  assert.deepEqual(P.read(a),a)
})
test('全コマの拡大、透明余白、減色',()=>{
  const a=P.create({w:2,h:1,frames:2,palette:['#fefefe','#000000','#fafafa']})
  for(let i=0;i<2;i++)P.pen(a,i).stamp(0,0,'12')
  P.resize(a,4,2)
  P.resize(a,6,2,'center')
  assert.equal(a.frames[1].rows[0][0],'.1122.')
  P.recolor(a,['#ffffff','#000000'])
  assert.equal(a.frames[0].rows[0][0],'.1100.')
  P.validate(a)
})
test('動きを追加しても元の作品と固定レイヤーは変えない',()=>{
  const a=P.create({w:8,h:8,layers:['底','上']})
  P.pen(a).rect(1,2,5,4,2);P.pen(a,0,1).rect(2,3,2,4,3)
  for(const effect of ['float','jump','wave','breathe']){
    const b=P.animate(a,{effect,layer:1,amount:3})
    assert.equal(b.frames.length,8)
    assert.deepEqual(b.frames[4].rows[0],a.frames[0].rows[0])
    assert.ok(b.frames.some(f=>f.rows[1].join('')!==a.frames[0].rows[1].join('')))
    assert.equal(a.frames.length,1)
  }
})
test('作例を検証し、GIF・PNG のサイズと往復順を確認する',()=>{
  for(const key of ['cat','potion','camp']){
    const a=P.read(require('../examples/'+key+'.cjs')(P))
    const bytes=Buffer.from(P.gif(a,4))
    assert.equal(bytes.toString('ascii',0,6),'GIF89a')
    assert.equal(bytes.readUInt16LE(6),a.w*4)
    assert.equal(bytes.at(-1),59)
    assert.equal(png(a,1,true).readUInt32BE(16),a.w*a.frames.length)
    assert.notEqual(a.frames[0].rows.flat().join(''),a.frames[1].rows.flat().join(''))
  }
  assert.deepEqual(P.order(P.create({frames:4,bounce:true})),[0,1,2,3,2,1])
})
test('CLIで空の作品から6種類のファイルを作成する',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pixelstudio-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const run=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'../studio.cjs'),...args],{cwd:dir})
  run('new','demo.json','--size','48x23')
  run('render','demo.json','--motion','jump','--out','out')
  assert.equal(fs.readdirSync(path.join(dir,'out')).length,6)
  const a=P.read(JSON.parse(fs.readFileSync(path.join(dir,'out/art.json'))))
  assert.deepEqual([a.w,a.h,a.frames.length],[48,23,8])
})

test('未指定の3サイズは独立し、切り替えても画素やコマを失わない',()=>{
  const seen=[]
  const a=P.generate(({w,h})=>{
    seen.push(w)
    const b=P.create({w,h,frames:2})
    P.pen(b,1).dot(w-1,h-1,w/32)
    return b
  })
  assert.deepEqual(seen,[32,64,128])
  const old=structuredClone(a.frames)
  const small=P.pick(a,32,32)
  P.pen(small).rect(0,0,32,32,3)
  const large=P.pick(small,128,128)
  large.frames.pop()
  const b=P.read(JSON.parse(JSON.stringify(P.pick(large,64,64))))
  assert.deepEqual(b.frames,old)
  assert.equal(P.pick(b,32,32).frames[0].rows[0][0],'3'.repeat(32))
  assert.equal(P.pick(b,128,128).frames.length,1)
  assert.throws(()=>P.pick(b,48,48))
  assert.throws(()=>P.read({...b,alternates:[P.single(b)]}))
  assert.throws(()=>P.read({...b,alternates:[a]}))
  assert.equal(P.animate(b).alternates,undefined)
})
test('単一サイズの作品はそのサイズに固定する',()=>{
  const b=P.project({w:41,h:22})
  assert.equal(b.alternates,undefined)
  assert.throws(()=>P.pick(b,64,64))
  assert.deepEqual(P.drawings(P.project()).map(P.sizeKey),['32x32','64x64','128x128'])
  assert.deepEqual(P.drawings(P.read(P.create({w:20,h:18}))).map(P.sizeKey),['20x18'])
})
test('CLIは指定時にその解像度だけを生成し、既存JSONにない解像度は拒否する',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pixelstudio-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const run=(...args)=>execFileSync(process.execPath,[path.join(__dirname,'../studio.cjs'),...args],{cwd:dir,stdio:'pipe'})
  run('new','demo.json')
  run('render','demo.json','--out','multi')
  for(const n of [32,64,128]){
    const png=fs.readFileSync(path.join(dir,'multi',n+'x'+n,'still.png'))
    assert.equal(png.readUInt32BE(16),n)
  }
  assert.throws(()=>run('render','demo.json','--size','48'))
  const input=path.join(__dirname,'../examples/cat.cjs')
  run('render',input,'--size','48x36','--out','solo')
  const solo=JSON.parse(fs.readFileSync(path.join(dir,'solo/art.json')))
  assert.deepEqual(P.drawings(solo).map(P.sizeKey),['48x36'])
})
