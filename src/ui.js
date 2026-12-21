'use strict'
const P=PixelStudio, $=id=>document.getElementById(id)
const icons={
  plus:'M12 5v14M5 12h14',minus:'M5 12h14',close:'M6 6l12 12M6 18L18 6',
  folder:'M2 7V4h7l3 3h10v3M2 7v12h18l2-9H5l-3 9',
  save:'M4 3h12l5 5v13H3V3h1m3 0v7h9V3M7 21v-7h10v7',
  export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  spark:'M10 4q1 9 8 9-7 1-8 9-1-8-8-9 7 0 8-9ZM19 2v6m-3-3h6',
  edit:'M4 16 17 3l4 4L8 20l-5 1 1-5Zm10-10 4 4',
  cloud:'M6 18a4.5 4.5 0 0 1-1-9 7 7 0 0 1 13.4 1A4 4 0 0 1 19 18M8 15l3 3 5-6',
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',redo:'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
  grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18m6 0V3',
  fit:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
  size:'M3 4h18v16H3zM7 12v4h4m6-4V8h-4',
  eraser:'M3 13 13 3l8 8-9 9H9l-6-6zM8 8l8 8m-6 4h11',
  fill:'M3 13 13 3l8 8-10 10zM4 3l8 8m-7 0h15M20 15q-4 6 0 6t0-6Z',
  drop:'M13 7l5-5 4 4-5 5m-6-6 8 8m-7-5-9 9v4h4l9-9',
  line:'M4 20 20 4M3 18h3v3H3zM18 3h3v3h-3z',
  rect:'M3 5h18v14H3z',oval:'M21 12a9 8 0 1 1-18 0 9 8 0 1 1 18 0Z',
  flip:'M12 3v3m0 5v2m0 5v3M3 6l6 12H3zm18 0L15 18h6z',
  flipY:'M3 12h3m5 0h2m5 0h3M6 3l12 6H6zm0 18 12-6H6z',
  move:'M12 2v20M2 12h20m-13-7 3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
  keyboard:'M2 5h20v14H2zM6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8',
  more:'M5 12h.1M12 12h.1M19 12h.1',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
  prev:'M6 5v14M18 5 8 12l10 7Z',next:'M18 5v14M6 5l10 7-10 7Z',
  play:'M6 3 20 12 6 21z',pause:'M6 4h3v16H6zm9 0h3v16h-3z',
  ghost:'M15 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0Zm-4-5a6 6 0 1 1 0 10',
  copy:'M8 8h13v13H8zM4 16H3V3h13v1',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  bookmark:'M6 3h12v18l-6-4-6 4z',
  eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  hidden:'M3 3l18 18M9 6q7-2 13 6l-3 3M5 9l-3 3q5 8 13 6'
}
function icon(id){
  const s=document.createElementNS('http://www.w3.org/2000/svg','svg')
  s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width','17');s.setAttribute('height','17')
  s.setAttribute('aria-hidden','true')
  s.innerHTML='<path stroke="currentColor" stroke-width="'+(id==='more'?4:1.8)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause'].includes(id)?'currentColor':'none')+'" d="'+icons[id]+'"/>'
  return s
}
document.querySelectorAll('[data-i]').forEach(b=>b.prepend(icon(b.dataset.i)))
function element(tag,cls='',text=''){
  const e=document.createElement(tag);e.className=cls;e.textContent=text;return e
}
function button(label,fn,id='',cls='',title=''){
  const b=element('button',cls,label);b.type='button';b.onclick=fn
  if(id)b.prepend(icon(id))
  if(title)b.title=title
  return b
}
function bind(id,fn){$(id).onclick=fn}
function list(id,items){$(id).replaceChildren(...items)}
function text(id,s){$(id).textContent=s}
let notice
function toast(s){clearTimeout(notice);text('toast',s);$('toast').style.opacity=1;notice=setTimeout(()=>$('toast').style.opacity=0,2900)}
const modal=$('modal'),form=$('form')
function dialog(title,html,submit){
  stop()
  text('heading',title);form.innerHTML=html
  form.querySelectorAll('button:not([type])').forEach(b=>b.type='button')
  form.onsubmit=e=>{e.preventDefault();try{if(submit && submit()!==false)modal.close()}catch(err){alert(err.message)}}
  if(!modal.open)modal.showModal()
  const inp=form.querySelector('input:not([type=file])')
  if(inp){inp.focus();if(inp.type==='text')inp.select()}
}
bind('close',()=>modal.close())
const ok=s=>'<div class="row end"><button onclick="this.closest(\'dialog\').close()">キャンセル</button><button type="submit" class="primary">'+s+'</button></div>'
function nameDialog(title,value,fn){
  dialog(title,'<label>名前<input id="newName" required maxlength="80"></label>'+ok('決定'),()=>{
    const v=$('newName').value.trim();if(!v)throw Error('名前を入力してください');fn(v)
  })
  $('newName').value=value;$('newName').select()
}
function download(data,name,type='application/json'){
  const link=element('a')
  link.href=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}))
  link.download=name.replace(/[\\/:*?"<>|]/g,'_');link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
const connected=location.protocol==='http:' && location.hostname==='127.0.0.1' && location.search==='?studio'
const key='pixel-studio/2/'+location.pathname+'/*STORAGE_ID*/'+(connected?':live':'')
let lib=[],custom=[],a,f=0,l=0,c=14,z=6,tool=0,past=[],future=[],stroke,grid=false,ghost=false,autoFit=true
let playing=0,preview=true,miniTimer=0,miniIndex=0,db,dirty=false,revision='',liveAsset,waiting
const frame=()=>a.frames[f], paint=$('paint'), view=$('view')
const tools=[
  ['鉛筆','edit','B'],['消しゴム','eraser','E'],['塗りつぶし','fill','K'],['スポイト','drop','I'],
  ['直線','line','L'],['四角形','rect','R'],['楕円','oval','O'],['移動','move','V'],
  ['左右反転','flip','H'],['上下反転','flipY','J']
]
function openDB(){
  return new Promise(resolve=>{
    try{
      const req=indexedDB.open('PixelStudio2',1)
      req.onupgradeneeded=()=>req.result.createObjectStore('data')
      req.onsuccess=()=>resolve(req.result)
      req.onerror=()=>resolve(null)
    }catch{resolve(null)}
  })
}
function storage(k,v){
  if(!db){
    if(v===undefined)return JSON.parse(localStorage.getItem(k))
    localStorage.setItem(k,JSON.stringify(v));return
  }
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('data',v===undefined?'readonly':'readwrite'),s=tx.objectStore('data')
    const req=v===undefined?s.get(k):s.put(v,k)
    tx.oncomplete=()=>resolve(req.result)
    tx.onabort=()=>reject(tx.error)
  })
}
function status(s){list('status',[icon('cloud'),s])}
async function persist(){
  try{
    status('保存中…')
    await storage(key,{lib,sizeVersion:1,index:lib.indexOf(a),liveIndex:lib.indexOf(liveAsset),dirty,revision})
    status(dirty&&a===liveAsset?'ファイル未反映':'自動保存済み')
  }catch{status('保存不可・JSON保存を推奨');toast('自動保存ができません。保存からJSONを書き出してください')}
}
function renderIndices(canvas,b,i,layer,n=1){
  const data=P.pixels(b,i,layer),pal=[0,...b.palette.map(v=>parseInt(v.slice(1),16))]
  const w=canvas.width=b.w*n,h=canvas.height=b.h*n
  const q=canvas.getContext('2d'),im=q.createImageData(b.w,b.h)
  data.forEach((k,x)=>{
    const v=pal[k],o=x*4
    im.data[o]=v>>16;im.data[o+1]=(v>>8)&255;im.data[o+2]=v&255;im.data[o+3]=k?255:0
  })
  for(let y=0;y<h;y+=b.h)for(let x=0;x<w;x+=b.w)q.putImageData(im,x,y)
  return canvas
}
function thumb(b,i,j){return renderIndices(element('canvas'),b,i,j)}
function render(){
  paint.width=a.w;paint.height=a.h
  const q=paint.getContext('2d')
  if(ghost&&!playing&&f>0){q.globalAlpha=.25;q.drawImage(thumb(a,f-1),0,0);q.globalAlpha=1}
  q.drawImage(thumb(a,f),0,0)
  paint.style.width=a.w*z+'px';paint.style.height=a.h*z+'px'
  $('board').style.backgroundSize=(2*z*Math.max(1,Math.round(12/z)))+'px '+(2*z*Math.max(1,Math.round(12/z)))+'px'
  $('grid').style.background=grid&&z>=4?'linear-gradient(#ffffff2c 1px, transparent 1px),linear-gradient(90deg,#ffffff2c 1px,transparent 1px)':'none'
  $('grid').style.backgroundSize=z+'px '+z+'px'
  text('zoom',Math.round(z*100)+'%')
  if(!preview||playing||stroke)showMini(f)
}
function showMini(i){
  const mode=$('mode').selectedIndex,screen=$('screen'),m=renderIndices($('mini'),a,i,undefined,mode===2?3:1)
  const ratio=Math.max(.01,Math.min((screen.clientWidth-4)/m.width,(screen.clientHeight-4)/m.height))
  m.style.width=m.width*(mode===1?1:ratio<2?ratio:Math.max(1,Math.floor(ratio)))+'px'
}
function animateMini(reset=false){
  clearTimeout(miniTimer)
  const seq=P.order(a)
  if(reset||miniIndex>=seq.length)miniIndex=f
  const run=preview&&!playing&&!stroke&&seq.length>1
  const i=run?seq[miniIndex]:f
  showMini(i)
  list('previewToggle',[icon(preview?'pause':'play')])
  if(run)miniTimer=setTimeout(()=>{miniIndex=(miniIndex+1)%seq.length;animateMini()},a.frames[i].ms)
}
function fit(){
  autoFit=true
  const pad=2*parseFloat(getComputedStyle(view).paddingLeft)
  z=Math.max(1,Math.min(96,Math.floor(Math.min((view.clientWidth-pad)/a.w,(view.clientHeight-pad)/a.h))))
  render()
}
function zoom(d){
  autoFit=false
  const rx=(view.scrollLeft+view.clientWidth/2)/view.scrollWidth,ry=(view.scrollTop+view.clientHeight/2)/view.scrollHeight
  z=Math.min(128,Math.max(1,z+d));render()
  view.scrollLeft=view.scrollWidth*rx-view.clientWidth/2;view.scrollTop=view.scrollHeight*ry-view.clientHeight/2
}
function drawTools(){
  list('tools',tools.map(([name,id,key],i)=>button(name,()=>choose(i),id,tool===i?'on':'',name+' ('+key+')')))
  text('brushValue',$('brush').value+' px')
  text('active',tools[tool][0]+'　/　'+a.layers[l].name)
  $('gridBtn').classList.toggle('on',grid);$('onion').classList.toggle('on',ghost)
}
function drawLib(){
  text('count',lib.length)
  list('assets',lib.map(b=>{
    const row=element('div','asset row'+(b===a?' on':''))
    const desc=element('div','grow')
    desc.append(element('div','clip',b.name),element('small','',b.w+' × '+b.h+' · '+b.frames.length+' コマ'))
    row.append(thumb(b,0),desc,button('',e=>{e.stopPropagation();assetMenu(b)},'more','plain','作品の操作'))
    row.onclick=()=>{if(a!==b)select(b)}
    return row
  }))
}
function drawLayers(){
  list('layers',a.layers.map((layer,j)=>{
    const d=element('div','layer row'+(l===j?' on':''))
    const m=thumb(a,f,j);m.className='checker'
    d.onclick=()=>{stop();l=j;drawLayers();drawTools()}
    const rename=e=>{e.stopPropagation();nameDialog('レイヤー名',layer.name,n=>change(()=>layer.name=n))}
    d.append(button('',e=>{e.stopPropagation();change(()=>layer.visible=!layer.visible)},layer.visible?'eye':'hidden','plain','表示切り替え'),
      m,element('span','grow clip',layer.name),button('',rename,'edit','plain edit','名前を変更'))
    d.title=layer.name
    return d
  }).reverse())
  $('up').disabled=l===a.layers.length-1;$('down').disabled=l===0;$('delLayer').disabled=a.layers.length===1
}
function options(){
  return [...(a.variants||[]),...Object.entries(P.presets).map(([name,colors])=>({name,colors})),...custom]
}
const same=(p,q)=>p.join()===q.join()
function fillPal(s){
  const opts=options(),k=opts.findIndex(v=>v.name===a.paletteName&&same(v.colors,a.palette))
  s.replaceChildren(new Option((k<0?a.paletteName:'現在の色')+' · '+a.palette.length+' 色','-1'),...opts.map((v,i)=>new Option(v.name+' · '+v.colors.length+' 色',String(i))))
  s.value=String(k)
}
function drawColors(){
  c=Math.min(c,a.palette.length-1)
  fillPal($('palette'))
  list('colors',a.palette.map((v,i)=>{
    const b=button('',()=>{c=i;if([1,3,7].includes(tool))choose(0);drawColors()},'',i===c?'on':'',P.codes[i]+'  '+v)
    b.style.background=v;return b
  }))
  $('color').value=$('hex').value=a.palette[c];$('addColor').disabled=a.palette.length>=64
}
function frameInfo(){
  $('ms').value=frame().ms
  text('position',String(f+1).padStart(2,'0')+' / '+String(a.frames.length).padStart(2,'0'))
  Array.from($('frames').children).forEach((b,i)=>b.classList.toggle('on',i===f))
  list('play',[icon(playing?'pause':'play')])
}
function revealFrame(){
  const b=$('frames').children[f],r=$('frames')
  if(!b)return
  const d=b.getBoundingClientRect().left-r.getBoundingClientRect().left
  if(d<0)r.scrollLeft+=d
  else if(d+b.offsetWidth>r.clientWidth)r.scrollLeft+=d+b.offsetWidth-r.clientWidth
}
function drawFrames(){
  const old=$('frames').scrollLeft
  list('frames',[...a.frames.map((v,i)=>{
    const b=button(String(i+1).padStart(2,'0'),()=>go(i),'','',v.ms+' ms ・ドラッグで移動')
    b.prepend(thumb(a,i));b.draggable=true
    b.ondragstart=e=>{stop();e.dataTransfer.setData('application/x-pixel-frame',String(i))}
    b.ondragover=e=>e.preventDefault()
    b.ondrop=e=>{
      e.preventDefault()
      const k=e.dataTransfer.getData('application/x-pixel-frame')
      if(k!==''&&a.frames[+k]&&+k!==i)change(()=>{a.frames.splice(i,0,...a.frames.splice(+k,1));f=i})
    }
    return b
  }),button('',()=>addFrame(false),'plus','','空のコマを追加')])
  $('frames').scrollLeft=old
  $('loop').selectedIndex=Number(a.bounce);$('delFrame').disabled=a.frames.length===1
  frameInfo();revealFrame()
}
function refresh(){
  list('title',[element('span','',a.name),icon('edit')])
  const multi=!!a.alternates
  list('size',[icon('size'),a.w+' × '+a.h+' px',...(multi?[icon('down')]:[])])
  $('size').disabled=!multi
  $('size').title=multi?'生成済みの解像度を切り替え':'この作品は1サイズです。表示倍率は右側の − / ＋ で変えられます。'
  text('details',a.w+' × '+a.h+' px　 ·　'+a.palette.length+' 色　 ·　'+a.frames.length+' コマ')
  $('undo').disabled=!past.length;$('redo').disabled=!future.length
  drawTools();drawLib();drawFrames();drawLayers();drawColors();render();animateMini(true)
}
function stop(){
  if(playing){clearTimeout(playing);playing=0;frameInfo();render();drawLayers();animateMini(true)}
}
function play(){
  if(playing)return stop()
  const seq=P.order(a)
  let i=f
  clearTimeout(miniTimer)
  function tick(){
    f=seq[(i++)%seq.length]
    playing=setTimeout(tick,frame().ms)
    render();frameInfo();revealFrame()
  }
  tick()
}
function go(i){stop();f=(i+a.frames.length)%a.frames.length;render();frameInfo();revealFrame();drawLayers();animateMini(true)}
function snapshot(){return {data:structuredClone(P.single(a)),f,l,c}}
function record(){
  stop();past.push(snapshot());future=[]
  while(past.length>Math.max(2,Math.min(60,Math.floor(16000000/(a.w*a.h*a.layers.length*a.frames.length)))))past.shift()
}
function commit(){
  if(a===liveAsset){dirty=true;text('local','ファイル未反映')}
  refresh();persist()
}
function replaceA(b){
  if(a===liveAsset)liveAsset=b
  lib[lib.indexOf(a)]=b;a=b
}
function restore(s){
  const b=s.data
  if(a.alternates){
    b.alternates=a.alternates
    for(const v of b.alternates)v.name=b.name
  }
  replaceA(b);f=s.f;l=s.l;c=s.c
}
function change(fn){
  record()
  try{fn()}catch(e){restore(past.pop());toast(e.message);return}
  commit()
}
function undo(redo=false){
  stop()
  const [s,d]=redo?[future,past]:[past,future]
  if(!s.length)return
  d.push(snapshot())
  const w=a.w,h=a.h
  restore(s.pop())
  if(w!==a.w||h!==a.h)fit()
  commit()
}
function select(b){
  stop();sessions.clear();a=b;f=0;l=a.layers.length-1;c=Math.min(c,a.palette.length-1)
  past=[];future=[];fit();refresh();persist()
}
function append(b){lib.push(b);select(b)}
function assetMenu(b){
  dialog('作品の操作','<p id="assetName"></p><button id="rename">名前を変更</button><button id="dup">複製</button><button id="remove" class="danger">ライブラリから削除</button>')
  text('assetName',b.name)
  $('remove').disabled=lib.length===1||b===liveAsset
  bind('rename',()=>{if(b!==a)select(b);rename()})
  bind('dup',()=>{modal.close();const v=structuredClone(b);v.name+=' コピー';append(P.read(v))})
  bind('remove',()=>{
    if(confirm(b.name+' をライブラリから削除しますか？')){
      lib.splice(lib.indexOf(b),1);modal.close()
      if(b===a)select(lib[0]);else{drawLib();persist()}
    }
  })
}
function rename(){
  nameDialog('作品名',a.name,n=>{
    for(const b of [a,...(a.alternates||[])])b.name=n
    for(const state of [ ...sessions.values(),{past,future} ])
      for(const snap of [...state.past,...state.future])snap.data.name=n
    commit()
  })
}
const sizeFields='<label>生成する解像度<select id="preset"><option value="all">おまかせ（32・64・128 px の3種類）</option>'+
  [16,32,48,64,128,256].map(n=>'<option value="'+n+'">'+n+' × '+n+' px のみ</option>').join('')+
  '<option value="custom">幅と高さを指定</option></select></label>'+
  '<div id="customSize" hidden><div class="row">'+['幅','高さ'].map((name,i)=>'<label class="grow">'+name+' (px)<input id="dim'+i+'" type="number" min="1" max="256" required value="64"></label>').join('')+'</div></div>'
function initSizes(){
  $('preset').onchange=()=>{
    const custom=$('preset').value==='custom'
    $('customSize').hidden=!custom
    $('dim0').disabled=$('dim1').disabled=!custom
  }
  $('preset').onchange()
}
function requestedSize(){
  const v=$('preset').value
  if(v==='all')return {}
  return v==='custom'?{w:+$('dim0').value,h:+$('dim1').value}:{w:+v,h:+v}
}
function newArt(){
  dialog('新しい作品','<label>作品名<input id="artName" maxlength="80" value="無題" required></label>'+
    sizeFields+'<small>作成後は生成したサイズだけを選べます。描いた内容はサイズごとに独立して保存されます。</small>'+
    '<label>パレット<select id="initial"></select></label>'+ok('作成'),()=>{
      const v=options()[+$('initial').value]||{name:a.paletteName,colors:a.palette}
      const b=P.project({name:$('artName').value.trim()||'無題',...requestedSize(),palette:v.colors})
      for(const item of [b,...(b.alternates||[])])item.paletteName=v.name
      append(b);choose(0)
    })
  initSizes();fillPal($('initial'))
}
const sessions=new Map()
function switchSize(w,h){
  if(a.w===w&&a.h===h)return
  stop()
  const next=P.pick(a,w,h)
  sessions.set(P.sizeKey(a),{f,l,c,past,future})
  replaceA(next)
  const state=sessions.get(P.sizeKey(a))
  f=state?.f??Math.min(f,a.frames.length-1)
  l=state?.l??Math.min(l,a.layers.length-1)
  c=state?.c??Math.min(c,a.palette.length-1)
  past=state?.past??[];future=state?.future??[]
  fit();refresh();persist()
}
function sizeDialog(){
  if(!a.alternates)return
  dialog('生成済みの解像度','<div id="choices"></div><small>各サイズは別々に編集できます。切り替えても元の絵やコマは変わりません。JSONにはすべてのサイズが保存されます。</small>')
  list('choices',P.drawings(a).map(b=>{
    const current=b.w===a.w&&b.h===a.h
    const btn=button(b.w+' × '+b.h,()=>{modal.close();switchSize(b.w,b.h)},'',current?'on':'')
    btn.dataset.size=P.sizeKey(b)
    const m=thumb(b,Math.min(f,b.frames.length-1));m.className='checker'
    btn.prepend(m);btn.append(element('small','',current?'選択中':b.frames.length+' コマ'))
    return btn
  }))
}
function addLayer(){
  change(()=>{
    P.dimensions(a.w,a.h,a.frames.length,a.layers.length+1)
    a.layers.splice(++l,0,{name:'レイヤー '+(a.layers.length+1),visible:true})
    a.frames.forEach(v=>v.rows.splice(l,0,P.blank(a.w,a.h)))
  })
}
function moveLayer(d){
  change(()=>{
    for(const r of [a.layers,...a.frames.map(v=>v.rows)])[r[l+d],r[l]]=[r[l],r[l+d]]
    l+=d
  })
}
function addFrame(copy){
  change(()=>{
    P.dimensions(a.w,a.h,a.frames.length+1,a.layers.length)
    const v=structuredClone(frame())
    if(!copy)v.rows=v.rows.map(()=>P.blank(a.w,a.h))
    a.frames.splice(++f,0,v)
  })
}

function choose(i){
  if(i>=8){
    change(()=>{
      const rows=frame().rows[l]
      if(i===8)frame().rows[l]=rows.map(s=>[...s].reverse().join(''))
      else rows.reverse()
    })
  }else{tool=i;drawTools()}
}
const bounds=(x,y)=>x>=0&&y>=0&&x<a.w&&y<a.h
function pos(e){
  const b=paint.getBoundingClientRect()
  return [Math.floor((e.clientX-b.left)/z),Math.floor((e.clientY-b.top)/z)]
}
function mark(x,y,one=false){
  const n=one?1:+$('brush').value,d=Math.floor(n/2)
  for(let j=y-d;j<y-d+n;j++)for(let i=x-d;i<x-d+n;i++){
    if(!bounds(i,j))continue
    const r=frame().rows[l]
    r[j]=r[j].slice(0,i)+stroke.ink+r[j].slice(i+1)
  }
}
function fill(x,y){
  const r=frame().rows[l],old=r[y][x],q=[[x,y]]
  if(old===stroke.ink)return
  while(q.length){
    const [i,j]=q.pop()
    if(bounds(i,j)&&r[j][i]===old){
      mark(i,j,true);q.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])
    }
  }
}
paint.oncontextmenu=e=>e.preventDefault()
paint.onpointerdown=e=>{
  if(stroke||e.button===1)return
  stop()
  const [x,y]=pos(e),k=e.button===2?1:e.altKey?3:tool
  if(!bounds(x,y))return
  if(k===3){
    const v=P.pixels(a,f)[y*a.w+x]
    if(v){c=v-1;if(!e.altKey)choose(0);drawColors()}
    return
  }
  if(!a.layers[l].visible)return toast('選択中のレイヤーを表示してください')
  record();paint.setPointerCapture(e.pointerId)
  stroke={x,y,k,ink:k===1?'.':P.codes[c],id:e.pointerId}
  if(k===2)fill(x,y)
  else if(k!==7)mark(x,y)
  render()
}
paint.onpointermove=e=>{
  const [x,y]=pos(e)
  const n=[2,3,7].includes(tool)?1:+$('brush').value
  text('xy','X '+x+'　 Y '+y)
  const d=Math.floor(n/2)
  Object.assign($('cursor').style,{display:bounds(x,y)&&!stroke?'block':'none',
    left:Math.max(0,x-d)*z+'px',top:Math.max(0,y-d)*z+'px',
    width:(Math.min(a.w,x-d+n)-Math.max(0,x-d))*z+'px',height:(Math.min(a.h,y-d+n)-Math.max(0,y-d))*z+'px'})
  if(!stroke||stroke.id!==e.pointerId)return
  const {x:i,y:j,k}=stroke
  if(k===2)return
  if(k>=4)frame().rows[l]=past.at(-1).data.frames[f].rows[l].slice()
  if(k===7){
    const r=frame().rows[l]
    frame().rows[l]=r.map((_,Y)=>Array.from({length:a.w},(_,X)=>r[Y-y+j]?.[X-x+i]||'.').join(''))
  }else if(k===5){
    P.line(i,j,x,j,mark);P.line(i,j,i,y,mark);P.line(i,y,x,y,mark);P.line(x,j,x,y,mark)
  }else if(k===6){
    const rx=(x-i)/2,ry=(y-j)/2,m=Math.max(8,Math.ceil(8*Math.max(Math.abs(rx),Math.abs(ry))))
    for(let t=0;t<m;t++)mark(Math.round(i+rx+rx*Math.cos(t*2*Math.PI/m)),Math.round(j+ry+ry*Math.sin(t*2*Math.PI/m)))
  }else P.line(i,j,x,y,mark)
  if(k<2)Object.assign(stroke,{x,y})
  render()
}
paint.onpointerleave=()=>{text('xy','X —　 Y —');$('cursor').style.display='none'}
paint.onlostpointercapture=e=>{if(stroke?.id===e.pointerId){stroke=null;commit()}}
function setColor(value,add=false){
  const v='#'+value.trim().replace(/^#/,'').toLowerCase()
  if(!/^#[a-f0-9]{6}$/.test(v)){drawColors();return toast('6桁のHEXカラーを入力してください')}
  change(()=>{
    if(add)c=a.palette.length
    a.palette[c]=v;a.paletteName='カスタム'
  })
}
function applyPalette(v){
  if(!v)return
  const use=nearest=>change(()=>{P.recolor(a,v.colors,v.name,nearest);c=Math.min(c,a.palette.length-1)})
  if(v.colors.length<a.palette.length){
    dialog('少ない色数に変更','<p>現在の '+a.palette.length+' 色から '+v.colors.length+' 色に変更します。全コマの色をどう置き換えますか？</p><button id="near" class="primary">全色を近い色に変換</button><button id="index">同じ番号の色を使用し、足りない分だけ近似</button>')
    bind('near',()=>{modal.close();use(true)});bind('index',()=>{modal.close();use(false)})
    drawColors()
  }else use(false)
}
async function storePalette(name,p){
  if(Object.hasOwn(P.presets,name))throw Error('標準パレットと異なる名前を指定してください')
  const v={name,colors:P.palette(p)},k=custom.findIndex(b=>b.name===name)
  if(k>=0&&!confirm('「'+name+'」の登録を更新しますか？'))return
  const next=custom.slice()
  if(k<0)next.push(v);else next[k]=v
  await storage('studio/palettes',next)
  custom=next;drawColors();toast('パレットを登録しました')
  if(same(v.colors,a.palette))change(()=>a.paletteName=name)
  else applyPalette(v)
}
function register(name,colors){
  storePalette(name,colors).catch(e=>alert(e.message))
}
function palMenu(){
  dialog('パレット管理','<button id="reg">現在のパレットを登録</button><button id="writePal">パレットJSONを保存</button><button id="readPal">JSON・HEXリストを読み込む</button><input type="file" id="palFile" accept=".json,.txt,.hex" hidden><button id="pastePal">HEXリストを貼り付け</button><button id="cut">選択色を削除</button><label>登録したパレット<select id="custom"></select></label><button id="forget" class="danger">登録を解除</button>')
  list('custom',custom.length?custom.map((b,i)=>new Option(b.name,String(i))):[new Option('未登録')])
  $('forget').disabled=!custom.length
  bind('reg',()=>$('palSave').click())
  bind('writePal',()=>download(JSON.stringify({name:a.paletteName,colors:a.palette},null,2),a.paletteName+'.palette.json'))
  bind('readPal',()=>$('palFile').click())
  function parse(s){
    const v=/^\s*[\[{]/.test(s)?JSON.parse(s):s.trim().split(/[\s,;]+/).map(c=>c.startsWith('#')?c:'#'+c)
    const p=P.palette(v.colors||v)
    nameDialog('パレットを登録',v.name||'マイパレット',n=>register(n,p))
  }
  $('palFile').onchange=async e=>{try{parse(await e.target.files[0].text())}catch(err){alert(err.message)}}
  bind('pastePal',()=>{
    dialog('色を貼り付け','<label>空白・改行・カンマで区切ったHEXカラー<textarea required id="pasted" placeholder="#142034 #F48566 #FBE9BD"></textarea></label>'+ok('次へ'),()=>{parse($('pasted').value);return false})
  })
  $('cut').disabled=a.palette.length===1
  bind('cut',()=>{
    if(a.frames.some(v=>v.rows.some(r=>r.some(s=>s.includes(P.codes[c])))))return alert('使用中の色は削除できません。色を変更するか、使用箇所を塗り替えてください。')
    modal.close()
    change(()=>{
      a.palette.splice(c,1);a.paletteName='カスタム'
      for(const v of a.frames)v.rows=v.rows.map(r=>r.map(s=>s.replace(/[^.]/g,k=>P.codes.indexOf(k)>c?P.codes[P.codes.indexOf(k)-1]:k)))
    })
  })
  bind('forget',async()=>{
    const k=+$('custom').value
    if(!confirm(custom[k].name+' の登録を解除しますか？ 作品の色は残ります。'))return
    const next=custom.filter((_,i)=>i!==k)
    try{await storage('studio/palettes',next);custom=next;modal.close();drawColors()}catch(e){alert(e.message)}
  })
}
function sheet(all,scale){
  const n=all?a.frames.length:1,w=a.w*scale*n,h=a.h*scale
  if(w>16384||w*h>16777216)throw Error('画像が大きすぎます。倍率を下げてください')
  const m=element('canvas');m.width=w;m.height=h
  const q=m.getContext('2d');q.imageSmoothingEnabled=false
  for(let i=0;i<n;i++)q.drawImage(thumb(a,all?i:f),i*a.w*scale,0,a.w*scale,h)
  return m
}
async function output(kind,scale){
  const name=a.name+(a.alternates?'-'+P.sizeKey(a):'')
  if(kind==='gif')download(P.gif(a,scale),name+'.gif','image/gif')
  else{
    const m=sheet(kind==='sheet',scale)
    const blob=await new Promise(resolve=>m.toBlob(resolve))
    if(!blob)throw Error('画像を出力できません。倍率を下げてください')
    download(blob,name+(kind==='png'?'-'+(f+1):'-sheet')+'.png')
  }
}
function exportDialog(){
  dialog('書き出し','<label>形式<select id="format"><option value="gif">GIF アニメーション</option><option value="png">PNG ・現在のコマ</option><option value="sheet">PNG ・横一列のスプライトシート</option></select></label><label>出力倍率<select id="scale"></select></label><p id="summary"></p><small>選択中の解像度で表示中のレイヤーを合成します。透明部分はそのまま出力されます。GIF の表示時間は10ms単位に丸めます。</small>'+ok('書き出し'),()=>{
    output($('format').value,+$('scale').value).catch(e=>alert(e.message))
  })
  list('scale',[1,2,3,4,6,8,10,12,16,24,32].map(v=>new Option(v+' ×',v)))
  $('scale').value=String(a.w<=64&&a.h<=64?8:1)
  function info(){
    const k=$('format').value
    const s=+$('scale').value
    const frames=k==='gif'?P.order(a).length:k==='png'?1:a.frames.length
    text('summary',a.w*s*(k==='sheet'?frames:1)+' × '+a.h*s+' px　·　'+frames+' コマ')
  }
  $('scale').onchange=$('format').onchange=info;info()
}
function jsonSave(){download(JSON.stringify(a,null,2),a.name+'.json')}
function loadJSON(s){
  const b=JSON.parse(s)
  if(Array.isArray(b.colors)&&!b.frames){
    const p=P.palette(b.colors)
    return nameDialog('パレットを登録',b.name||'マイパレット',n=>register(n,p))
  }
  append(P.read(b))
}
$('file').onchange=async e=>{
  try{if(e.target.files.length)loadJSON(await e.target.files[0].text())}
  catch(err){alert('読込エラー　'+err.message)}
  e.target.value=''
}
document.ondragover=e=>e.preventDefault()
document.ondrop=async e=>{
  e.preventDefault()
  if(modal.open||!e.dataTransfer.files.length)return
  try{loadJSON(await e.dataTransfer.files[0].text())}catch(err){alert(err.message)}
}
function aiDialog(){
  if(connected){
    dialog('ローカル AI 連携','<p id="syncInfo"></p><button class="primary" id="push">手描きの変更をファイルに反映</button><button id="pull">ファイルの最新版を開く</button><button id="backup">現在の作品を JSON 保存</button><small>連携中の作品のみが対象です。AIがファイルを更新すると自動で読み込みます。手描きの変更が残っている場合は自動で置き換えません。</small>')
    text('syncInfo',waiting?'ファイルに別の更新があります。最新版を開くと、手描きの内容はライブラリのコピーに残ります。':liveAsset?'連携中　'+liveAsset.name+'　'+(dirty?'未反映の変更あり':'反映済み'):'ファイルに接続できません')
    $('push').disabled=!liveAsset||!dirty||!!waiting||a!==liveAsset
    bind('push',push);bind('pull',()=>{modal.close();poll(true)});bind('backup',jsonSave)
    return
  }
  dialog('AI 連携','<p>ローカルのAIに PixelStudio フォルダを開かせ、次のように依頼します。作った作品は JSON をドロップして編集できます。</p>'+sizeFields+'<textarea id="ask"></textarea><button id="copyAsk" class="ai">依頼文をコピー</button><div class="row"><button id="pass">作品 JSON を保存</button><button id="receive">AI の JSON を開く</button></div><small>ファイルを直接共有して作業する場合は、フォルダで次のコマンドを実行し、表示されたURLを開きます。</small><code>node studio.cjs serve art.json</code><small>この画面から外部への送信はありません。AIとの会話はお使いのAIアプリで行います。</small>')
  initSizes()
  $('ask').value='風に揺れる花と蝶のドット絵を作って。8コマで自然にループさせ、編集用JSONと透過GIF、PNGを出力し、絵と動きを確認して。'
  bind('copyAsk',async()=>{
    if(!form.reportValidity())return
    const {w,h}=requestedSize()
    const sizes=w?w+'×'+h+' px の1種類':'32×32、64×64、128×128 px の3種類'
    const request='PixelStudio の AGENTS.md に従って、解像度は'+sizes+'で生成してください。'+$('ask').value
    try{await navigator.clipboard.writeText(request);text('copyAsk','コピーしました')}
    catch{const old=$('ask').value;$('ask').value=request;$('ask').select();document.execCommand('copy');$('ask').value=old}
  })
  bind('pass',jsonSave);bind('receive',()=>{modal.close();$('file').click()})
}
let busy=false
async function poll(force=false){
  if(busy||stroke||modal.open)return
  busy=true
  try{
    const res=await fetch('/art',{cache:'no-store',headers:!force&&revision?{'If-None-Match':revision}:{}})
    if(res.status===304){waiting=null;text('local',dirty?'ファイル未反映':'AI 連携中');return}
    if(!res.ok)throw Error(await res.text())
    const rev=res.headers.get('etag')
    if(!force&&rev===revision){text('local',dirty?'ファイル未反映':'AI 連携中');return}
    if(dirty&&!force){waiting=rev;text('local','競合あり ・ AI 連携を確認');return}
    const b=P.read(await res.json())
    if(stroke||modal.open||(!force&&dirty))return
    if(liveAsset){
      if(dirty){const v=structuredClone(liveAsset);v.name+=' 手描き控え';lib.push(v)}
      lib[lib.indexOf(liveAsset)]=b
    }else lib.push(b)
    const show=force||!liveAsset||a===liveAsset
    revision=rev;liveAsset=b;dirty=false;waiting=null
    if(show)select(b);else{drawLib();persist()}
    text('local','AI 連携中');toast('連携ファイルを読み込みました')
  }catch(e){text('local','連携停止 ・ ファイルを確認');if(force)alert(e.message)}
  finally{busy=false}
}
async function push(){
  if(busy||!liveAsset||a!==liveAsset)return
  busy=true
  try{
    const data=JSON.stringify(a)
    const res=await fetch('/art',{method:'PUT',headers:{'Content-Type':'application/json','If-Match':revision},body:data})
    if(!res.ok)throw Error(await res.text())
    revision=res.headers.get('etag');dirty=data!==JSON.stringify(liveAsset);waiting=null
    persist();modal.close();toast('連携ファイルを更新しました')
  }catch(e){alert(e.message)}finally{busy=false}
}
function motion(){
  dialog('動きをつける',
    '<label>動き<select id="effect"><option value="float">ふわふわ浮く</option><option value="jump">ジャンプ</option><option value="breathe">呼吸する</option><option value="wave">風に揺れる</option></select></label>'+
    '<label>動かす範囲<select id="target"><option>全レイヤー</option><option id="targetLayer"></option></select></label>'+
    '<div class="row"><label class="grow">変化量 (px)<input type="number" id="amount" min="1" max="64" value="2" required></label>'+
    '<label class="grow">コマ数<input type="number" id="length" min="2" max="128" value="8" required></label>'+
    '<label class="grow">時間 (ms / コマ)<input type="number" id="duration" min="20" max="60000" value="120" required></label></div>'+
    '<small>選択中のサイズとコマから、1サイズの新しい作品を作ります。キャンバスからはみ出す部分は切り取られます。元の作品はそのまま残ります。</small>'+ok('作成して再生'),()=>{
      const b=P.animate(a,{effect:$('effect').value,frame:f,layer:$('target').selectedIndex?l:undefined,
        amount:+$('amount').value,frames:+$('length').value,ms:+$('duration').value})
      b.name+=' ・'+$('effect').selectedOptions[0].textContent
      append(b);play()
    })
  text('targetLayer','選択レイヤー ・ '+a.layers[l].name)
}
const actions={
  motion,
  title:rename,new:newArt,addAsset:newArt,size:sizeDialog,
  open:()=>$('file').click(),save:()=>{if(connected&&a===liveAsset)aiDialog();else jsonSave()},export:exportDialog,ai:aiDialog,
  undo:()=>undo(),redo:()=>undo(true),plus:()=>zoom(1),minus:()=>zoom(-1),fit,
  gridBtn:()=>{grid=!grid;if(grid&&z<4)zoom(4-z);render();drawTools()},
  prev:()=>go(f-1),next:()=>go(f+1),play,onion:()=>{ghost=!ghost;drawTools();render()},
  copyFrame:()=>addFrame(true),delFrame:()=>change(()=>{a.frames.splice(f,1);f=Math.max(0,f-1)}),
  previewToggle:()=>{preview=!preview;animateMini(true)},
  addLayer,up:()=>moveLayer(1),down:()=>moveLayer(-1),
  delLayer:()=>change(()=>{a.layers.splice(l,1);a.frames.forEach(v=>v.rows.splice(l,1));l=Math.max(0,l-1)}),
  palSave:()=>nameDialog('パレットを登録','マイパレット',n=>register(n,a.palette.slice())),
  palMenu,addColor:()=>{
    dialog('色を追加','<label>カラー<input type="color" id="extra"></label><label>HEX<input id="extraHex" pattern="#?[0-9a-fA-F]{6}" required></label>'+ok('追加'),()=>setColor($('extraHex').value,true))
    $('extraHex').value=$('extra').value=a.palette[c]
    $('extra').oninput=()=>$('extraHex').value=$('extra').value
  },
  keys:()=>dialog('ショートカット','<p>⌘ / Ctrl + Z　元に戻す<br>⇧ + ⌘ / Ctrl + Z　やり直す<br>⌘ / Ctrl + S　作品 JSON を保存<br>Space　再生・停止<br>← →　コマ移動<br>G　グリッド　　F　全体表示<br>右ドラッグ　消しゴム<br>Alt + クリック　スポイト</p><p>'+tools.map(([v,,k])=>k+'　'+v).join('<br>')+'</p><small>タイムラインをドラッグしてコマを並べ替えられます。移動・反転は現在のコマの選択レイヤーが対象です。</small>')
}
Object.entries(actions).forEach(([id,fn])=>bind(id,fn))
$('brush').oninput=drawTools
$('ms').onfocus=stop
$('ms').onchange=e=>change(()=>frame().ms=Math.round(Math.min(60000,Math.max(20,+e.target.value))))
$('loop').onchange=e=>change(()=>a.bounce=!!e.target.selectedIndex)
$('mode').onchange=()=>animateMini(true)
$('color').onchange=e=>setColor(e.target.value)
$('hex').onchange=e=>setColor(e.target.value)
$('palette').onchange=e=>applyPalette(options()[+e.target.value])
document.onkeydown=e=>{
  if(stroke||modal.open||!a)return
  if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){
    if(e.key==='Enter')e.target.blur()
    return
  }
  const k=e.key.toUpperCase()
  if(e.metaKey||e.ctrlKey){
    if(k==='Z'||k==='S'){e.preventDefault();if(k==='S')jsonSave();else undo(e.shiftKey)}
    return
  }
  const id={Space:'play',ArrowRight:'next',ArrowLeft:'prev',KeyG:'gridBtn',KeyF:'fit',Minus:'minus',Equal:'plus'}[e.code]
  if(id){e.preventDefault();actions[id]();return}
  const i=tools.findIndex(v=>v[2]===k)
  if(i>=0&&!e.repeat)choose(i)
}
async function start(){
  db=await openDB()
  let saved
  try{custom=await storage('studio/palettes')||[];saved=await storage(key)}catch{toast('自動保存データを取得できませんでした')}
  lib=saved?.lib?.length?saved.lib:samples()
  // Upgrade only untouched bundled demos, never user projects or imports.
  if(saved&&!saved.sizeVersion&&!connected&&lib.length>=3){
    const demos=samples()
    if(demos.length===3)demos.forEach((b,i)=>{
      if(b.alternates&&JSON.stringify(lib[i])===JSON.stringify(P.single(b)))lib[i]=b
    })
  }
  if(connected){
    liveAsset=lib[saved?.liveIndex];dirty=!!saved?.dirty;revision=saved?.revision||''
    $('ai').classList.add('on')
  }
  a=lib[saved?.index]||lib[0];l=a.layers.length-1
  paint.onpointerleave();fit();refresh();status(saved?'自動保存済み':'ローカル編集')
  new ResizeObserver(()=>{if(autoFit)fit();animateMini()}).observe(view)
  if(connected){await poll();setInterval(poll,1600)}
}
start()
