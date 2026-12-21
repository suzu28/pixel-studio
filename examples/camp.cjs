module.exports=P=>{
  const a=P.create({name:'小さなたき火',w:32,h:32,frames:6,ms:110,layers:['薪','炎','火の粉']})
  for(let i=0;i<6;i++){
    const b=P.pen(a,i,0),p=P.pen(a,i,1),l=P.pen(a,i,2)
    for(let j=0;j<2;j++){
      const y=j?20:26,Y=j?26:20
      for(let k=-3;k<=3;k++)b.line(6,y+k,25,Y+k,'1CCDDC1'[k+3])
      for(let x of [6,25]){
        b.oval(x,x===6?y:Y,3,3,1)
        b.oval(x,x===6?y:Y,2,2,'D')
        b.oval(x,x===6?y:Y,1,1,'C')
        b.dot(x,x===6?y-1:Y-1,'F')
      }
    }
    b.outline(0)
    for(let k=0;k<4;k++){
      const v=[0,1,2,1,0,-1][(i+k)%6],X=15+v
      const top=3+k*4+v
      p.poly([[X,top],[X+1,top+3],[19,13+k*2],[22-k,10+k*3-v],[23-k,16+k],[22-k,20],[19-k,22],[12+k,22],[8+k,19],[8+k,12+3*k+v],[11+k,15+k],[11+k,11+k*3]],'9DEF'[k])
    }
    p.oval(15,20,3,2,'F')
    p.dot(15,19,6)
    for(let j=0;j<4;j++)l.dot([6,11,21,25][j]+i%2,15-(2*i+j*3)%12,'EDFF'[j])
  }
  return a
}
