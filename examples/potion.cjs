module.exports=P=>{
  const a=P.create({name:'星のポーション',w:32,h:32,layers:['ガラス瓶','魔法の雫','泡と光'],frames:8,ms:130})
  for(let i=0;i<8;i++){
    const b=P.pen(a,i,0),p=P.pen(a,i,1),l=P.pen(a,i,2)
    b.oval(15,19,10,10,'G')
    b.oval(15,19,9,9,'I')
    b.rect(11,5,9,9,'I')
    b.stamp(9,1,[
      '..CCCCCCCCC..',
      '..CFFFFFEEC..',
      '..CEDEDDEDC..',
      '0FFFFFFFFFFF0',
      '0V666VVVVUUT0',
      '0RTTSTTSSTSS0',
      '.00000000000.',
      '..RVVJJJUTS..',
      '..RUUIIIUTS..',
      '.RUUIIIITTS..'])
    b.outline(0)
    for(let x=-8;x<=8;x++){
      let y=15+Math.round(1.2*Math.sin(i*Math.PI/4+x*.45))
      const end=19+Math.floor(Math.sqrt(72-x*x))
      for(let j=y;j<=end;j++)p.dot(15+x,j,j===y?'N':j===y+1?'M':j<19?'L':j<22?'9':j<25?'H':'I')
    }
    l.stamp(9,16,['..6..','66...','6....','6....','.....','6....'])
    l.stamp(18,22,['...V','..V.','VV..'])
    for(let k=0;k<3;k++){
      let y=(i+3*k)%8
      l.dot(12+3*k,23-y,'N')
      if(y<5) l.dot(12+3*k,22-y,'6')
    }
    for(let [x,y] of [[6,8],[26,11],[3,24]]){
      let r=1+Math.round(Math.sin((i+x)*Math.PI/4))
      l.line(x-r,y,x+r,y,'F');l.line(x,y-r,x,y+r,'F');l.dot(x,y,6)
    }
  }
  return a
}
