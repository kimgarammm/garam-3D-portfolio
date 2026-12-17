import { skills, strengths } from '../portfolio.js'
import { pad, stops } from './layout.js'

const {sin, cos, PI}=Math

export async function loadLettering(){
  // Limit font downloads to the glyphs used in the painted surfaces.
  const copy = '기술 스택 핵심 역량 요약 클라모스 연구소 주임연구원 현재 0123456789 — /' +
    skills.flat().join('') + strengths.map(row=>row[0]).join('')
  await document.fonts.load('600 32px "Pretendard Variable"', copy)
}

export function paintStudio(){
  const textures={}
  function texture(id,w,h,paint) {
    const surface=textures[id]||document.createElement('canvas')
    surface.width=w
    surface.height=h
    const c=surface.getContext('2d')
    const fill=(x,y,width,height,color)=>{c.fillStyle=color;c.fillRect(x,y,width,height)}
    const text=(string,x,y,px,color,weight=500)=>{
      c.font = weight+' '+px+'px "Pretendard Variable", sans-serif'
      c.fillStyle=color
      c.fillText(string,x,y)
    }
    paint(c,fill,text)
    textures[id]=surface
  }
  const routeColor='#ff6d9f'
  texture(13,880,440,(c,fill)=>{
    fill(0,0,880,440,'#181632')
    c.lineCap='round';c.lineJoin='round'
    const tube=new Path2D('M 264 121 C 285 9 78 122 76 274 C 75 381 229 308 254 211 L 165 233 M 256 214 L 220 340 Q 255 294 286 277 M 389 236 C 403 192 309 199 294 265 C 280 343 362 298 391 219 Q 331 366 441 245 Q 475 205 460 199 Q 427 182 436 221 L 485 222 Q 428 357 528 261 M 619 212 C 609 166 518 217 512 267 C 499 334 580 287 617 195 Q 561 335 661 227 L 679 181 L 646 268 Q 721 130 724 187 L 704 255 Q 760 132 765 176 C 760 218 722 275 816 222')
    for(const [w,color,blur] of [[29,'#dd266d',95],[18,'#ff3983',42],[9,'#ffd0df',13],[4,'#fff5ef',0]]){
      c.shadowColor='#ff3388';c.shadowBlur=blur;c.strokeStyle=color;c.lineWidth=w;c.stroke(tube)
    }
  })

  const cityPass=(()=>{
    const W=885,H=449,scale=1,pi=PI,tau=2*pi
    let ctx,seed=872
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const choose=a=>a[Math.floor(rand()*a.length)]
function fill(color){ctx.fillStyle=color;ctx.fill()}
function rect(x,y,w,h,color,r=0){ctx.fillStyle=color;if(!r){ctx.fillRect(x,y,w,h);return}ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function oval(x,y,w,h,color,a=0){ctx.beginPath();ctx.ellipse(x,y,w,h,a,0,tau);fill(color)}
function path(d,c){ctx.fillStyle=c;ctx.fill(new Path2D(d))}
function line(d,c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke(new Path2D(d))}
function segment(x,y,X,Y,c,w=1){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=w;ctx.strokeStyle=c;ctx.stroke()}
function grad(x,y,X,Y,...colors){let g=ctx.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
const vertical=(y,Y,...cs)=>grad(0,y,0,Y,...cs)
const across=(x,X,...cs)=>grad(x,0,X,0,...cs)
function shine(x,y,rx,ry,c){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry)
 let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');rect(-1,-1,2,2,g);ctx.restore()
}
function buffer(draw,w=W,h=H){
 let layer=document.createElement('canvas'),old=ctx;layer.width=Math.round(w*scale);layer.height=Math.round(h*scale)
 ctx=layer.getContext('2d');ctx.scale(scale,scale);ctx.lineCap='round';draw();ctx=old;return layer
}
function city(){
 rect(0,0,W,H,vertical(0,320,'#0a1040','#21377f','#516dad','#b178ac','#3a3768'))
 shine(520,174,385,170,'#27cbff4a')
 for(let i=0;i<220;i++)oval(rand()*900,rand()*160,rand()*.95,.68,'#dcf7ff90')
 for(let n=0;n<3;n++){
  let x=-10
  while(x<925){
   let w=25+rand()*(36+20*n), y=74+rand()*95+48*n
   if(n===1 && x>360 && x<470)y=52
   let c=['#354781','#202e68','#0f1a46'][n]
   rect(x,y,w,340-y,c)
   rect(x,y,w*.24,343-y,'#060e3f45')
   rect(x+w*.18,y-6,w*.6,6,c)
   segment(x+w*.65,y-4,x+w*.65,y-20,c,1.5)
   if(rand()>.52){shine(x+w*.65,y-20,8,7,'#ff356e99');oval(x+w*.65,y-20,1.6,1.3,'#ff535b')}
   let dx=6+n*3,dy=7+n*4
   for(let j=y+5;j<334;j+=dy){
    if(rand()<.11)rect(x+2,j-1,w-5,1.7,'#858dd344')
    for(let k=x+4;k<x+w-dx;k+=dx){
     if(rand()<.53)continue
     let lit=choose(['#83f5ff','#fff0b6','#6898f8','#ffaf7e','#b3bdeb','#5774cd','#fc90c1'])
     ctx.globalAlpha=(.2+rand()*.68)*(.63+n*.18)
     rect(k,j,dx*(rand()*.42+.26),dy*.35,lit)
     ctx.globalAlpha=1
    }
   }
   x+=w+rand()*6
  }
 }
 for(let x of [128,367,759]){
  let y=140+rand()*57
  rect(x,y,14,52,'#31245a');rect(x+2,y+2,10,45,'#ec488d')
  for(let i=0;i<5;i++)rect(x+4,y+5+i*8,6,4,'#ffb5d0')
  shine(x+5,y+22,35,56,'#ff268755')
 }
 rect(0,0,920,400,vertical(25,365,'#1472ff00','#2169ef1a','#1c49c95c','#0c164e'))
 for(let x=5;x<870;x+=296){
  line('M'+x+' 90v228m-5 -250v250m-9 -215h82l-66 44','#121d48',3)
  line('M'+x+' 111q148 29 296 0M'+x+' 139q148 21 296 0','#161c47',1.65)
  line('M'+x+' 184q148 5 296 0','#1d2c54',1.6)
  for(let i=0;i<4;i++)segment(x+i*74,146,x+i*74,186,'#12193c',.9)
 }
 rect(0,278,916,97,'#091534')
 rect(0,282,912,15,vertical(282,297,'#535488','#142255'))
 for(let x=0;x<900;x+=64){rect(x,302,51,30,'#101c47');rect(x,305,2,28,'#303f74')}
 rect(0,335,900,7,'#152558')
}
function carriage(){
 rect(11,72,319,12,'#09132e',4)
 rect(40,4,84,11,'#6f79a9',4);rect(185,4,90,11,'#707db6',4)
 rect(3,12,337,65,vertical(12,77,'#b7c7ed','#747db0','#525f93','#3b4471'),9)
 rect(6,18,332,31,'#26365a',4)
 rect(4,56,335,5,'#f4787b');rect(4,61,335,2,'#ffb688')
 for(let j=0;j<3;j++){
  let x=14+j*110
  rect(x,19,33,54,'#65779c',2);rect(x+16,19,1,54,'#303856')
  for(let k=0;k<2;k++)rect(x+3+15*k,23,12,21,'#ffda9e',2)
  rect(x+40,22,58,23,vertical(22,45,'#fffedd','#ffd5a1','#f3a492'),2)
  rect(x+40,25,58,2,'#ffffed')
  rect(x+65,22,2,23,'#746277')
  for(let k=0;k<5;k++){
   let p=x+45+Math.floor(rand()*47)
   if(rand()>.63)continue
   oval(p,37,3.4,3.6,'#684964');rect(p-4.7,40,9.4,5,'#694968',2)
  }
  shine(x+68,32,58,33,'#ffb8615e')
 }
 rect(6,13,328,1.8,'#b9c5e8');rect(4,69,334,2,'#7c8bb5')
 rect(335,21,7,48,'#262746')
}
function passing(p){
 const x=-350+2250*p
 for(let i=3;i>=0;i--){
  let tx=x-344*i;if(tx>920||tx< -350)continue
  ctx.drawImage(car,tx,197,350,88)
 }
 for(let [tx,c] of [[x+333,'#fffbb9'],[x-1026,'#ff3959']]){
  shine(tx,249,36,30,c+'bd');oval(tx,249,4,3.5,c)
 }
}
function architecture(){
 // Near tracks and a set of bowed power lines in front of the passing train
 for(let x=0;x<900;x+=45)rect(x,265,2.5,18,'#142245')
 rect(0,265,902,2.5,'#1d285e')
 line('M-10 208Q450 418 895 136M-20 229Q420 411 903 149','#0e1537',2.6)
 line('M0 188Q600 406 895 131','#182143',1.1)
 rect(0,0,909,358,across(0,910,'#1717378a','#4692ff16','#2879ff0e','#ba5abc32'))
 for(let i=0;i<650;i++){
  let x=rand()*922,y=rand()*345,r=.25+rand()**4*1.58
  oval(x,y,r,r*1.32,'#07153956');oval(x+.3,y+.6*r,r*.68,r*.42,'#aacfff59')
 }

    rect(0,326,890,126,vertical(326,437,'#25305e','#0d183a','#141630'))
    for(let i=0;i<320;i++){
      let x=rand()*890,y=337+rand()*110
      rect(x,y,2+rand()*6,2+rand()*3,choose(['#4f5cb6','#42356a','#ffc084','#3c416c','#7e6fa4']))
    }
    }
    const sky=buffer(city),car=buffer(carriage,350,88),fore=buffer(architecture)
    const output=document.createElement('canvas')
    output.width=W;output.height=H
    ctx=output.getContext('2d')
    let shown=-1
    return t=>{
      const p=((t+1.68)%29)/6.8
      if(p>=1&&shown>=1)return false
      shown=p
      ctx.drawImage(sky,0,0)
      if(p<1)passing(p)
      ctx.drawImage(fore,0,0)
      textures[14]=output
      return true
    }
  })()
  cityPass(0)
  // Seven-segment numerals at Asia/Seoul time, independent of the viewer's local zone.
  let clockMark=''

  function clockFace(playing){
    const now=new Date(Date.now()+32400000)
    const digits=('0'+now.getUTCHours()).slice(-2)+('0'+now.getUTCMinutes()).slice(-2)
    const dot=!playing||now.getUTCMilliseconds()<630
    if(clockMark===digits+dot)return false
    clockMark=digits+dot
    texture(15,640,254,(c,fill)=>{
      fill(0,0,640,254,'#070f14')
      const codes=[63,6,91,79,102,109,125,7,127,111]
      function segment(x,y,a,lit){
        c.save();c.translate(x,y);c.rotate(a)
        c.fillStyle=lit?'#66ff85':'#0a1919'
        c.shadowColor='#19ff52';c.shadowBlur=lit?17:0
        const path=new Path2D('M-40 0 L-31 -10 H31 L40 0 L31 10 H-31Z')
        c.fill(path);if(lit){c.shadowBlur=5;c.fill(path)}
        c.restore()
      }
      for(let i=0;i<4;i++){
        const x=[104,232,408,536][i],code=codes[Number(digits[i])]
        const coords=[[0,-85,0],[43,-42.5,1],[43,42.5,1],[0,85,0],[-43,42.5,1],[-43,-42.5,1],[0,0,0]]
        coords.forEach(([dx,dy,turn],j)=>segment(x+dx,127+dy,turn*PI/2,code&(1<<j)))
      }
      for(const y of [88,166]){
        c.shadowColor='#26ff60';c.shadowBlur=dot?13:0
        fill(309,y-11,22,22,dot?'#69ff89':'#163621')
      }
    })
    return true
  }

  clockFace(true)
  function paintMap(){
    texture(10,2200,1170,(c,fill,text)=>{
      fill(0,0,2200,1170,'#121526')
      text('클라모스 연구소   /   주임연구원',72,98,42,'#eceaf8',650)
      text('2023.02  —  현재',1694,98,39,'#c7c9e1',500)
      fill(72,136,2056,2,'#373852')
      c.lineJoin='round'
      c.beginPath()
      stops.forEach(([x,y],i)=>{
        if(i===0)c.moveTo(x*2200,y*1170)
        else if(i===5||i===9){
          const px=stops[i-1][0]*2200,py=stops[i-1][1]*1170
          const edge=i===5?2110:105
          c.lineTo(i===5?edge-85:edge+85,py)
          c.arcTo(edge,py,edge,y*1170,85)
          c.arcTo(edge,y*1170,x*2200,y*1170,85)
          c.lineTo(x*2200,y*1170)
        }else c.lineTo(x*2200,y*1170)
      })
      c.shadowColor='#f92991'
      for(const [w,color,blur] of [[19,'#aa1b5c',47],[13,'#fc3e8f',19],[5,'#ffcedd',6]]){
        c.shadowBlur=blur;c.strokeStyle=color;c.lineWidth=w;c.stroke()
      }
      stops.forEach(([x,y],i)=>{
        c.shadowBlur=16
        c.beginPath();c.arc(x*2200,y*1170,48,0,PI*2);c.fillStyle='#201932';c.fill()
        c.strokeStyle=routeColor;c.lineWidth=10;c.stroke()
        c.shadowBlur=0;c.strokeStyle='#ffe1ea';c.lineWidth=3;c.stroke()
        c.textAlign='center'
        text(pad(i),x*2200,y*1170+16,44,'#fff3fa',700)
        c.textAlign='left'
      })
    })
  }
  paintMap()
  texture(11,870,520,(c,fill,text)=>{
    fill(0,0,870,520,'#103343')
    text('기술 스택',47,84,52,'#cbfdff',700)
    skills.forEach(([name,value],i)=>{
      fill(48,120+i*61,770,1,'#697774')
      text(name,48,159+i*61,23,'#6ceaf7',600)
      text(value.split(', ').slice(0,3).join('   '),312,159+i*61,22,'#efeee5')
    })
  })
  texture(12,830,570,(c,fill,text)=>{
    fill(0,0,830,570,'#ffce92')
    text('핵심 역량 요약',55,80,45,'#382028',650)
    strengths.forEach(([name],i)=>{
      fill(54,112+i*61,721,1,'#b7afa0')
      text(name,59,152+i*61,26,'#8b402c',650)
      fill(393,140+i*61,300+43*sin(i*1.6),4,'#837f71')
    })
  })

  return {textures,cityPass,clockFace}
}
