'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const {createHash,randomUUID}=require('node:crypto')
const P=require('./core.cjs')
const hash=s=>createHash('sha256').update(s).digest('hex')
const etag=s=>'"'+hash(s)+'"'

// Only a single, explicitly selected artwork file is served. No static directory.
module.exports=function serve(file,port,sizes){
  file=path.resolve(file)
  if(!file.endsWith('.json'))throw Error('連携ファイルは .json を指定してください')
  if(sizes&&fs.existsSync(file))throw Error('既存の連携ファイルは --size なしで開いてください')
  if(!fs.existsSync(file)){
    fs.mkdirSync(path.dirname(file),{recursive:true})
    fs.writeFileSync(file,JSON.stringify(P.generate(size=>P.create({...size,name:path.basename(file,'.json')}),sizes)),{flag:'wx'})
  }
  if(!fs.lstatSync(file).isFile())throw Error('通常のJSONファイルを指定してください')
  P.read(JSON.parse(fs.readFileSync(file,'utf8')))
  const html=require('../build.cjs')().replace('/*STORAGE_ID*/',hash(file))
  const server=http.createServer(async(req,res)=>{
    const origin='http://127.0.0.1:'+server.address().port
    const send=(code,data='',mime='text/plain; charset=utf-8')=>{
      res.writeHead(code,{'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'})
      res.end(data)
    }
    if(req.headers.host!==origin.slice(7)||(req.headers.origin&&req.headers.origin!==origin))return send(403)
    if(req.method==='GET'&&(req.url==='/?studio'||req.url==='/')){
      if(req.url==='/'){res.writeHead(302,{Location:'/?studio'});return res.end()}
      return send(200,html,'text/html; charset=utf-8')
    }
    if(req.url!=='/art')return send(404)
    try{
      if(req.method==='GET'){
        const data=fs.readFileSync(file)
        const rev=etag(data)
        res.setHeader('ETag',rev)
        if(req.headers['if-none-match']===rev)return send(304)
        return send(200,data,'application/json')
      }
      if(req.method!=='PUT'||req.headers.origin!==origin||req.headers['content-type']!=='application/json')return send(403)
      let len=0
      const chunks=[]
      for await(const chunk of req){
        if((len+=chunk.length)>48000000)return send(413,'ファイルが大きすぎます')
        chunks.push(chunk)
      }
      const data=JSON.stringify(P.read(JSON.parse(Buffer.concat(chunks).toString('utf8'))))
      const tmp=file+'.'+randomUUID()+'.tmp'
      fs.writeFileSync(tmp,data,{flag:'wx'})
      try{
        if(req.headers['if-match']!==etag(fs.readFileSync(file)))return send(409,'ファイルが更新されています。AI 連携から最新版を開いてください。')
        fs.renameSync(tmp,file)
      }finally{if(fs.existsSync(tmp))fs.unlinkSync(tmp)}
      res.setHeader('ETag',etag(data));send(200,'OK')
    }catch(err){send(400,'ファイルを確認してください。'+err.message)}
  })
  server.listen(port,'127.0.0.1',()=>{
    console.log('Pixel Studio　http://127.0.0.1:'+server.address().port+'/?studio\n連携先　'+file+'\n終了　Ctrl + C')
  })
  return server
}
