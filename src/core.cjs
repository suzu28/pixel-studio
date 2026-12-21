'use strict'
// Shared indexed artwork model. The first layer is the back of the image.
const PixelStudio = (() => {
  const codes = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
  const hex = /^#[a-f\d]{6}$/i
  const colors = str => str.split(' ').map(v => '#' + v)
  const presets = {
    'Cosmic Candy': colors('19152f 39305c 655689 9f96cc d5d2f2 fff4de ffffff ffd5b5 873655 cb4865 ff7283 ffa6a0 ad512b f28636 ffbd47 ffe989 372478 5933ac 8650ea b184ff e7baff d755cd ff94db ffd2ef 16386b 2854ae 318bea 69d1ff 126474 16b5b2 54efcd b7fff0'),
    'Forest Walk': colors('131d28 293649 464e53 827770 beb099 f2e6c8 fffff0 ffe1ba 762d35 b5413b f36348 ff9765 a75c38 e89637 fac954 ffff9f 17383d 205447 357547 639841 a8c938 dbe855 e9ff9e f3ffd6 113750 1c5a77 2787a3 6cc5b8 358967 7fc470 a0e8a7 c4f5cd'),
    'Berry Soda': colors('240d35 4b2756 785889 b39fdb f4d6ff fff3e8 ffffff ffcfc8 8c1249 c22566 f74a83 ff9ab9 aa3656 e85b75 ff9583 ffd69a 451e64 752c91 ab48b5 dd70de fdadff d33b98 ff80ca ffc7e8 24235b 474caa 827df6 93deff 11678b 299bc0 68e7ed e1ffff'),
    'Pocket 4': colors('182f31 426b52 92ba68 e1f6a4'),
    'Mono 8': colors('11111b 31313e 575767 7b7b88 9f9fac c6c6cf eaeaf0 ffffff')
  }
  function check(ok, error) { if (!ok) throw Error(error) }
  function range(x, max, min=1) { return Number.isInteger(x) && x>=min && x<=max }
  function palette(p) {
    check(Array.isArray(p) && range(p.length,64) && p.every(c=>typeof c==='string' && hex.test(c)), 'パレットには #RRGGBB 形式で1〜64色を指定してください')
    return p.map(c=>c.toLowerCase())
  }
  function dimensions(w,h,n,l) {
    check(range(w,256)&&range(h,256),'幅と高さは各1〜256の整数です')
    check(range(n,128)&&range(l,32),'コマ数は1〜128、レイヤー数は1〜32です')
    check(w*h*n*l<=16777216,'全コマ・全レイヤーの合計は 16,777,216 px までです')
  }
  const blank=(w,h)=>Array(h).fill('.'.repeat(w))
  function validate(a) {
    check(a && Array.isArray(a.frames)&&Array.isArray(a.layers),'Pixel Studio の作品JSONを指定してください')
    const {w,h,frames,layers}=a
    dimensions(w,h,frames.length,layers.length)
    check(typeof a.name==='string' && typeof a.bounce==='boolean' && layers.every(b=>typeof b.name==='string'&&typeof b.visible==='boolean'),'作品名、再生方法、レイヤーを確認してください')
    const p=palette(a.palette)
    const line=new RegExp('^[.'+codes.slice(0,p.length).replace('-','\\-')+']+$')
    frames.forEach(({ms,rows},i)=>{
      check(range(ms,60000,20), (i+1)+' コマ目の時間は20〜60000msです')
      check(Array.isArray(rows)&&rows.length===layers.length, (i+1)+' コマ目のレイヤー数が違います')
      rows.forEach((r,j)=>{
        check(Array.isArray(r)&&r.length===h,'コマ '+(i+1)+' / 層 '+(j+1)+' の行数が違います')
        r.forEach((s,y)=>check(typeof s==='string'&&s.length===w&&line.test(s),
          'コマ '+(i+1)+' / 層 '+(j+1)+' / 行 '+(y+1)+' の幅または色記号が不正です'))
      })
    })
    if(a.alternates!==undefined){
      check(Array.isArray(a.alternates)&&range(a.alternates.length,7),'別解像度のデータを確認してください')
      const keys=new Set([sizeKey(a)])
      for(const b of a.alternates){
        check(b&&b.alternates===undefined&&!keys.has(sizeKey(b)),'解像度が重複または入れ子になっています')
        keys.add(sizeKey(b))
        validate(b)
      }
    }
    return a
  }
  function read(input) {
    const a=structuredClone(input)
    if (!a?.palette && Array.isArray(a?.pal)) {
      a.palette=a.pal[1] || a.pal[0]
      a.variants=a.pal.map((p,i)=>({name:['朝','昼','夕方','夜'][i]||String(i),colors:p}))
      delete a.pal
    }
    validate(a)
    a.palette=palette(a.palette)
    if (a.variants) a.variants=a.variants.map(v=>({name:String(v.name),colors:palette(v.colors)}))
    a.paletteName=typeof a.paletteName==='string'?a.paletteName:'カスタム'
    if(a.alternates)a.alternates=a.alternates.map(b=>({...read(b),name:a.name}))
    a.version=2
    return a
  }
  function create({name='無題',w=32,h=32,palette:p='Cosmic Candy',layers=['ベース'],frames=1,ms=120,bounce=false}={}) {
    dimensions(w,h,frames,layers.length)
    const named=typeof p==='string'
    return validate({version:2,name,w,h,bounce,paletteName:named?p:'カスタム',palette:palette(named?presets[p]:p),
      layers:layers.map(name=>({name,visible:true})),
      frames:Array.from({length:frames},(_,i)=>({ms:Array.isArray(ms)?ms[i]:ms,rows:layers.map(()=>blank(w,h))}))})
  }
  // A project carries one active drawing and a flat list of independent alternatives.
  // Switching never samples pixels. The active drawing stays compatible with v2 JSON.
  const defaults=[32,64,128]
  const sizeKey=b=>b.w+'x'+b.h
  function single({alternates,...drawing}){return drawing}
  function drawings(a){return [single(a),...(a.alternates||[])].sort((b,c)=>b.w-c.w||b.h-c.h)}
  function pick(a,w,h){
    const all=drawings(a)
    const active=all.find(b=>b.w===w&&b.h===h)
    check(active,'この解像度は生成されていません')
    if(all.length===1)return active
    return {...active,name:a.name,alternates:all.filter(b=>b!==active)}
  }
  // Refine diagonal edges when generating larger editions from legacy pixel art.
  function doublePixels(a){
    dimensions(a.w*2,a.h*2,a.frames.length,a.layers.length)
    for(const f of a.frames)f.rows=f.rows.map(rows=>rows.flatMap((row,y)=>{
      let upper='',lower=''
      for(let x=0;x<a.w;x++){
        const e=row[x],u=rows[y-1]?.[x]??e,d=rows[y+1]?.[x]??e
        const l=row[x-1]??e,r=row[x+1]??e
        if(u!==d&&l!==r){
          upper+=(l===u?l:e)+(u===r?r:e)
          lower+=(l===d?l:e)+(d===r?r:e)
        }else{upper+=e+e;lower+=e+e}
      }
      return [upper,lower]
    }))
    a.w*=2;a.h*=2
  }
  function generate(make,sizes=defaults.map(w=>({w,h:w}))){
    check(Array.isArray(sizes)&&range(sizes.length,8),'解像度は1〜8種類です')
    const all=sizes.map(({w,h})=>{
      dimensions(w,h,1,1)
      const b=read(make({w,h}))
      check(!b.alternates,'生成関数は1サイズ分のデータを返してください')
      // Backward-compatible, fixed-size drawing scripts always start from fresh data.
      while(b.w*2<=w&&b.h*2<=h&&w%b.w===0&&h%b.h===0)doublePixels(b)
      return b.w===w&&b.h===h?b:resize(b,w,h)
    })
    const active=all.find(b=>b.w===64&&b.h===64)||all[0]
    if(all.length===1)return active
    return validate({...active,alternates:all.filter(b=>b!==active)})
  }
  function project(options={}){
    const sizes=options.w===undefined&&options.h===undefined?undefined:[{w:options.w??options.h,h:options.h??options.w}]
    return generate(size=>create({...options,...size}),sizes)
  }
  function resize(a,w,h,mode='scale') {
    check(!a.alternates,'複数サイズの作品では生成済みの解像度を選択してください')
    dimensions(w,h,a.frames.length,a.layers.length)
    check(['scale','center','origin'].includes(mode),'サイズ変更の方式が不正です')
    const coord=(v,n,m)=>mode==='scale'?Math.floor((v+.5)*n/m):mode==='center'?v-Math.floor((m-n)/2):v
    for(const f of a.frames) f.rows=f.rows.map(r=>Array.from({length:h},(_,y)=>{
      const row=r[coord(y,a.h,h)]
      return Array.from({length:w},(_,x)=>row?.[coord(x,a.w,w)]||'.').join('')
    }))
    a.w=w; a.h=h
    return a
  }
  function recolor(a,p,name='カスタム',nearest=false) {
    p=palette(p)
    if (nearest || p.length<a.palette.length) {
      const rgb=c=>c.slice(1).match(/../g).map(s=>parseInt(s,16))
      const map=a.palette.map((c,i)=>{
        if (!nearest && i<p.length) return codes[i]
        const d=p.map(k=>rgb(k).reduce((s,v,j)=>s+(v-rgb(c)[j])**2,0))
        return codes[d.indexOf(Math.min(...d))]
      })
      for(const f of a.frames) f.rows=f.rows.map(r=>r.map(s=>s.replace(/[^.]/g,c=>map[codes.indexOf(c)])))
    }
    a.palette=p; a.paletteName=name
    return a
  }
  function line(x,y,X,Y,put) {
    const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
    for(let i=0;i<=n;i++) put(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n))
  }
  function pen(a,i=0,j=0) {
    const r=a.frames[i]?.rows[j]
    check(r,'コマまたはレイヤーがありません')
    function dot(x,y,c) {
      x=Math.round(x);y=Math.round(y)
      if(x<0||y<0||x>=a.w||y>=a.h) return
      if(typeof c==='number') c=codes[c]
      check(c==='.' || (typeof c==='string'&&c.length===1&&codes.slice(0,a.palette.length).includes(c)), '色記号が不正です '+c)
      r[y]=r[y].slice(0,x)+c+r[y].slice(x+1)
    }
    function rect(x,y,w,h,c) {for(let b=0;b<h;b++) for(let k=0;k<w;k++) dot(x+k,y+b,c)}
    function oval(x,y,rx,ry,c) {
      for(let b=-ry;b<=ry;b++) for(let k=-rx;k<=rx;k++)
        if((k/(rx||1))**2+(b/(ry||1))**2<=1.001) dot(x+k,y+b,c)
    }
    function stamp(x,y,art) {
      if(typeof art==='string') art=art.trimEnd().split('\n')
      art.forEach((s,b)=>[...s].forEach((c,k)=>{if(c!=='.'&&c!==' ')dot(x+k,y+b,c)}))
    }
    function poly(points,c) {
      const ys=points.map(p=>p[1])
      for(let y=Math.min(...ys);y<=Math.max(...ys);y++) {
        let xs=[]
        points.forEach(([x1,y1],k)=>{
          const [x2,y2]=points[(k+1)%points.length]
          if((y1<=y)!==(y2<=y)) xs.push(x1+(y-y1)*(x2-x1)/(y2-y1))
        })
        xs.sort((a,b)=>a-b)
        for(let k=0;k<xs.length;k+=2)for(let x=Math.ceil(xs[k]);x<=xs[k+1];x++)dot(x,y,c)
      }
      points.forEach(([x,y],k)=>line(x,y,...points[(k+1)%points.length],(u,v)=>dot(u,v,c)))
    }
    function outline(c) {
      const old=r.slice()
      old.forEach((s,y)=>[...s].forEach((v,x)=>{
        if(v==='.'&&[old[y-1]?.[x],old[y+1]?.[x],s[x-1],s[x+1]].some(u=>u&&u!=='.'))dot(x,y,c)
      }))
    }
    return {dot,rect,oval,stamp,poly,outline,line:(x,y,X,Y,c)=>line(x,y,X,Y,(u,v)=>dot(u,v,c)),rows:r}
  }
  // Derive editable frames from one pose. A layer index limits motion to that layer.
  function animate(input,{effect='float',frame=0,layer,amount=2,frames=8,ms=120}={}) {
    check(['float','jump','wave','breathe'].includes(effect),'動きの種類が不正です')
    check(range(amount,64)&&input.frames[frame]&&(layer===undefined||input.layers[layer]),'移動量、コマ、レイヤーを確認してください')
    dimensions(input.w,input.h,frames,input.layers.length)
    const a=structuredClone(single(input)),base=input.frames[frame].rows
    let bottom=0,top=a.h-1
    base.forEach((r,j)=>{
      if(layer!==undefined&&j!==layer)return
      r.forEach((s,y)=>{if(/[^.]/.test(s)){top=Math.min(top,y);bottom=Math.max(bottom,y)}})
    })
    const span=Math.max(1,bottom-top+1)
    a.bounce=false
    a.frames=Array.from({length:frames},(_,i)=>{
      const t=i/frames,angle=t*Math.PI*2
      const lift=(1-Math.cos(angle))*.5
      const jump=Math.min(1,t/.75)
      const dy=effect==='float'?-Math.round(amount*lift):effect==='jump'?-Math.round(amount*4*jump*(1-jump)):0
      const h=effect==='breathe'?Math.max(1,span-Math.round(amount*lift)):span
      return {ms,rows:base.map((r,j)=>{
        if(layer!==undefined&&j!==layer)return r.slice()
        return r.map((_,y)=>{
          const sy=effect==='breathe'?bottom-Math.floor((bottom-y+.5)*span/h):y-dy
          const src=r[sy]
          if(!src)return '.'.repeat(a.w)
          if(effect!=='wave')return src
          const t=Math.max(0,(bottom-y)/span)
          const dx=Math.round(amount*t*Math.sin(angle-2.5*t))
          return Array.from({length:a.w},(_,x)=>src[x-dx]||'.').join('')
        })
      })}
    })
    return validate(a)
  }
  function order(a) {
    const seq=a.frames.map((_,i)=>i)
    return a.bounce?seq.concat(seq.slice(1,-1).reverse()):seq
  }
  // One byte per pixel. Index 0 is always transparent.
  function pixels(a,i,layer) {
    const out=new Uint8Array(a.w*a.h)
    a.layers.forEach(({visible},j)=>{
      if(layer===undefined?!visible:layer!==j)return
      a.frames[i].rows[j].forEach((s,y)=>{
        for(let x=0;x<a.w;x++)if(s[x]!=='.')out[y*a.w+x]=codes.indexOf(s[x])+1
      })
    })
    return out
  }
  function gif(a,scale=1) {
    validate(a)
    const W=a.w*scale,H=a.h*scale,seq=order(a)
    check(range(scale,32)&&W*H*seq.length<=100000000,'GIFが大きすぎます。倍率またはコマ数を下げてください')
    const bits=Math.max(2,Math.ceil(Math.log2(a.palette.length+1)))
    const chunks=[]
    let buf=new Uint8Array(16384),pos=0
    function byte(b) {
      buf[pos++]=b
      if(pos===buf.length){chunks.push(buf);buf=new Uint8Array(16384);pos=0}
    }
    function word(v){byte(v);byte(v>>8)}
    function bytes(...v){v.forEach(byte)}
    function ascii(s){for(const c of s)byte(c.charCodeAt(0))}
    ascii('GIF89a');word(W);word(H);bytes(0xf0+bits-1,0,0)
    for(let i=0;i<1<<bits;i++){
      let n=parseInt(a.palette[i-1]?.slice(1)||'0',16)
      bytes(n>>16,n>>8,n)
    }
    bytes(33,255,11);ascii('NETSCAPE2.0');bytes(3,1,0,0,0)
    for(const i of seq){
      const data=pixels(a,i)
      bytes(33,249,4,9);word(Math.round(a.frames[i].ms/10));bytes(0,0)
      bytes(44,0,0,0,0);word(W);word(H);bytes(0,bits)
      const clear=1<<bits,table=new Map(),block=[]
      let width=bits+1,next=clear+2,acc=0,count=0,prefix=-1
      function flush(){if(block.length)bytes(block.length,...block);block.length=0}
      function code(v) {
        acc|=v<<count;count+=width
        while(count>=8){block.push(acc&255);acc>>>=8;count-=8;if(block.length===255)flush()}
        if(next===(1<<width)&&width<12)width++
      }
      code(clear)
      for(let y=0;y<H;y++)for(let x=0;x<W;x++){
        const c=data[Math.floor(y/scale)*a.w+Math.floor(x/scale)]
        if(prefix<0){prefix=c;continue}
        const k=prefix*128+c
        if(table.has(k)){prefix=table.get(k);continue}
        code(prefix)
        if(next<4096)table.set(k,next++)
        else{code(clear);width=bits+1;next=clear+2;table.clear()}
        prefix=c
      }
      code(prefix);code(clear+1)
      if(count)block.push(acc&255)
      flush();byte(0)
    }
    byte(59)
    const out=new Uint8Array(chunks.length*buf.length+pos)
    chunks.push(buf.subarray(0,pos))
    chunks.forEach((b,i)=>out.set(b,i*buf.length))
    return out
  }
  return {codes,presets,create,project,generate,single,drawings,pick,sizeKey,animate,validate,read,resize,recolor,dimensions,palette,pen,line,order,pixels,blank,gif}
})()
if(typeof module!=='undefined')module.exports=PixelStudio
