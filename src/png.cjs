'use strict'
const {deflateSync}=require('node:zlib')
const {pixels}=require('./core.cjs')

function word(n){
  const b=Buffer.alloc(4)
  b.writeUInt32BE(n>>>0)
  return b
}
function chunk(type,bytes){
  const data=Buffer.concat([Buffer.from(type),bytes])
  let crc=-1
  for(const v of data){
    crc^=v
    for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
  }
  return Buffer.concat([word(bytes.length),data,word(~crc)])
}
// Indexed PNG with a single transparent entry. Sheet order matches the editor.
module.exports=function png(a,scale=1,sheet=false,frame=0){
  if(!Number.isInteger(scale)||scale<1||scale>32)throw Error('倍率は1〜32の整数です')
  const w=a.w*scale*(sheet?a.frames.length:1),h=a.h*scale
  if(w*h>100000000)throw Error('PNG の出力サイズを下げてください')
  const header=Buffer.concat([word(w),word(h),Buffer.from([8,3,0,0,0])])
  const table=Buffer.from('000000'+a.palette.map(v=>v.slice(1)).join(''),'hex')
  const data=Buffer.alloc((w+1)*h)
  const frames=sheet?a.frames.map((_,i)=>pixels(a,i)):[pixels(a,frame)]
  for(let y=0;y<h;y++){
    let offset=y*(w+1)+1
    for(const src of frames)for(let x=0;x<a.w;x++){
      data.fill(src[Math.floor(y/scale)*a.w+x],offset,offset+scale)
      offset+=scale
    }
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',header),chunk('PLTE',table),
    chunk('tRNS',Buffer.from([0])),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))])
}
