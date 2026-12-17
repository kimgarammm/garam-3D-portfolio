import { createModel } from './geometry.js'

const {cos,sin,PI,max,min,floor,abs}=Math
const TAU=2*PI
const clamp=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>x*x*(3-2*x)

export function buildCat(){
  const model=createModel()
  const {verts,vertex,face,ball,tube,wire}=model
  // A closed path sampled at constant distances so feet stay planted on turns.
  const waypoints=[
    [-1.34,1.82],[.24,2.733,1.28],[1.512,3.078],[3.28,3.093],[4.314,2.21],[4.386,.621],
    [3.973,-.851],[2.227,-1.212,1.44],[.451,-1.324],[-.78,-.56],[-1.085,1.31],
    [-2.12,2.073],[-2.701,2.227,2.12],[-2.702,2.965],[-1.7,3.074],[-.449,2.012],
    [-.225,.407],[-.638,-.915],[-1.46,-1.318,1.35],[-1.267,-.142],[-1.271,1.017]
  ]
  const track=[],stopsAt=[]
  let trackLength=0,lap=0
  function course(){
    const size=waypoints.length
    function sample(i,u,k){
      const a=waypoints[(i-1+size)%size][k],b=waypoints[i%size][k],c=waypoints[(i+1)%size][k],d=waypoints[(i+2)%size][k]
      return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d)))
    }
    for(let j=0;j<=size*64;j++){
      const i=floor(j/64),u=j/64-i,x=sample(i,u,0),z=sample(i,u,1)
      if(j)trackLength+=Math.hypot(x-track[j-1].x,z-track[j-1].z)
      track.push({x,z,s:trackLength})
      if(!u&&(i===0||i===size||waypoints[i][2]))stopsAt.push({d:trackLength,rest:waypoints[i]?.[2]||0,i})
    }
    for(let j=1;j<stopsAt.length;j++){
      const a=stopsAt[j-1],b=stopsAt[j]
      const span=b.d-a.d
      b.start=lap;b.ramp=j===1?0:.58;b.brake=j===stopsAt.length-1?0:.58
      b.duration=span/.825+(b.ramp+b.brake)/2
      lap+=b.duration+b.rest
    }
  }
  course()
  function samplePath(s){
    s=(s+trackLength)%trackLength
    let a=0,b=track.length-1
    while(a+1<b){
      const m=(a+b)>>1
      if(track[m].s>s)b=m
      else a=m
    }
    const t=(s-track[a].s)/(track[b].s-track[a].s)
    return [mix(track[a].x,track[b].x,t),mix(track[a].z,track[b].z,t)]
  }
  function heading(s){
    const [x,z]=samplePath(s),p=samplePath(s-.197),q=samplePath(s+.197)
    const yaw=Math.atan2(q[0]-p[0],q[1]-p[1])
    return {x,z,yaw,c:cos(yaw),s:sin(yaw)}
  }
  function walkState(t){
    const time=t%lap
    let j=1
    while(j+1<stopsAt.length&&stopsAt[j+1].start<=time)j++
    const p=stopsAt[j],q=stopsAt[j-1],a=time-p.start,left=p.duration-a
    let s,gait
    if(left<=0){s=p.d;gait=0}
    else if(a<p.ramp){gait=a/p.ramp;s=q.d+.5*.825*a*gait}
    else if(left<p.brake){gait=left/p.brake;s=p.d-.5*.825*left*gait}
    else {gait=1;s=q.d+.825*(a-p.ramp*.5)}
    return {s,gait,stop:a<p.ramp?q.i:p.i,body:heading(s)}
  }
  const coat='#fffdf8',ice='#e9edfe',nose='#fa999e',charcoal='#222135'
  const rig=[],joints={},paws=[]
  const stride=trackLength/Math.round(trackLength/.723)
  let animal
  function part(key,make){
    const index=verts.length
    make()
    rig.push({key,index,data:verts.slice(index).map(p=>p.slice())})
  }
  function bone(key,r1,r2,c=coat){
    part(key,()=>tube([0,0,0],[0,1,0],r1,c,r2,10))
  }
  function catModel(){
    part('ground',()=>{
      let k=verts.length
      for(const [x,z] of [[-1.07,1.11],[1.07,1.11],[1.07,-1.11],[-1.07,-1.11]])vertex([x,.012,z])
      face(k,k+1,k+2,k+3,'#000000',9)
    })
    part('body',()=>{
      ball(0,.489,-.041,.194,.188,.441,coat,20,12)
      ball(0,.484,-.239,.201,.205,.207,coat,16,9)
      ball(0,.493,.216,.178,.202,.198,coat,16,9)
      tube([0,.502,.241],[0,.704,.337],.154,coat,.125,16)
    })
    part('head',()=>{
      ball(0,0,0,.223,.189,.192,coat,24,15)
      for(let i of [-1,1]){
        const a=vertex([i*.054,.133,.07]),b=vertex([i*.21,.046,.052])
        const c=vertex([i*.133,.077,-.097]),d=vertex([i*.186,.281,-.014])
        face(a,b,d,-1,coat);face(b,c,d,-1,ice);face(a,d,c,-1,coat)
        face(vertex([i*.091,.134,.077]),vertex([i*.19,.092,.058]),vertex([i*.18,.238,.014]),-1,'#ef9ba2')
        ball(.052*i,-.064,.159,.079,.051,.041,coat,14,7)
        wire([[0,-.039,.204],[.024*i,-.064,.206],[.044*i,-.06,.203]],.004,'#79525e',5)
        for(let j=0;j<2;j++)tube([i*.095,-.045-j*.026,.17],[i*.286,-.042-j*.056,.154],.0045,ice,.001,4)
      }
      ball(0,-.032,.198,.025,.017,.018,nose,12,6)
    })
    part('eyes',()=>{
      for(let i of [-1,1]){
        ball(i*.096,.015,.169,.032,.041,.018,charcoal,12,9)
        ball(i*.096-.005,.031,.187,.009,.011,.006,coat,8,6)
      }
    })
    for(let i=0;i<4;i++){
      const back=i>1
      bone('thigh'+i,back?.117:.084,back?.071:.058,coat)
      bone('shin'+i,back?.068:.057,back?.045:.05,ice)
      bone('ankle'+i,.046,.041,coat)
      part('knee'+i,()=>ball(0,0,0,back?.072:.061,back?.074:.061,back?.074:.062,coat,10,6))
      part('heel'+i,()=>ball(0,0,0,.047,.048,.047,ice,9,5))
      part('toe'+i,()=>ball(0,0,.021,.063,.048,.089,coat,12,7))
    }
    for(let i=0;i<14;i++){
      const r=.058-.019*i/14
      bone('tail'+i,r,r-.0013,coat)
      part('end'+i,()=>ball(0,0,0,r,r,r,coat,8,5))
    }
  }
  function locate(key,p){joints[key]={p}}
  function bend(key,p,q){
    const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],d=Math.hypot(y,z)||1
    joints[key]={p,x,y,z,cy:y/d,sy:z/d,bone:true}
  }
  function poseCat(t){
    animal=walkState(t)
    const {body:b,gait,s,stop}=animal,phase=s/stride,beat=phase*TAU
    const bob=.014*cos(beat*2+.54)*gait+.0065*sin(t*3.25)
    const sway=.014*sin(beat+.42)*gait
    locate('body',[sway,bob,0])
    locate('ground',[0,0,0])
    const gaze=stop===12?-1.266:stop===1?-.68:stop===7?-.51:.39
    const look=.103*sin(1.36*t)+gaze*(1-gait)-.18*cos(t*1.711)
    const pitch=.176+.056*sin(t*1.63)+(1-gait)*(stop===12?.38:.174)
    let head=[sway,.679+bob,.382]
    let eyelids=1-.96*Math.pow(max(0,cos(1.684*t+.889)),142)
    joints.head=joints.eyes={p:head}
    for(let i=0;i<4;i++){
      const back=i>=2,side=(i%2?1:-1),offset=back?-.246:.239
      const f=(phase+[.01,.51,.207,.707][i])%1
      const swing=clamp((f-.607)/.393)
      const advance=(.3035-f+smooth(swing))*stride*gait
      const paw=heading(s+advance)
      const dx=paw.x-b.x+paw.c*side*.111+paw.s*offset
      const dz=paw.z-b.z-paw.s*side*.111+paw.c*offset
      const rise=.103*sin(PI*swing)*gait
      const foot=[dx*b.c-dz*b.s,.055+rise,dx*b.s+dz*b.c]
      paws[i]=foot
      const hip=[side*.107+sway,.485+bob,offset]
      const heel=[foot[0],foot[1]+(back?.102:.077),foot[2]-(back?.076:.013)]
      const flex=(back?1:-1)*(.074+rise*.53-.16*abs(advance))
      const knee=[mix(hip[0],heel[0],.51),mix(hip[1],heel[1],.53)+rise*.21,mix(hip[2],heel[2],.56)+flex]
      bend('thigh'+i,hip,knee);locate('knee'+i,knee)
      bend('shin'+i,knee,heel);locate('heel'+i,heel)
      bend('ankle'+i,heel,foot);locate('toe'+i,foot)
    }
    let last=[sway,.547+bob,-.325]
    for(let i=0;i<14;i++){
      const f=(i+1)/14
      const curl=.127*sin(t*1.63+f*1.52)+.073*cos(t*.63)
      const next=[sway+f*f*curl-.063*f,.547+bob+.556*sin(f*1.881)**1.5+.053*sin(t*1.7)*f*f,-.325-.355*sin(f*2.613)-.041*sin(f*6.15)]
      bend('tail'+i,last,next);locate('end'+i,next);last=next
    }
    for(const {key,index,data} of rig){
      const j=joints[key],p=j.p
      const isHead=key==='head'||key==='eyes'
      for(let i=0;i<data.length;i++){
        let [x,y,z]=data[i]
        if(isHead){
          if(key==='eyes')y=.015+(y-.015)*eyelids
          const up=y*cos(pitch)+z*sin(pitch)
          z=z*cos(pitch)-y*sin(pitch);y=up
          const dx=x*cos(look)+z*sin(look)
          z=z*cos(look)-x*sin(look);x=dx
        }else if(j.bone){
          const u=y
          x+=j.x*u;y=j.y*u-z*j.sy;z=j.z*u+z*j.cy
        }
        x+=p[0];y+=p[1];z+=p[2]
        const v=verts[index+i]
        v[0]=b.x+b.c*x+b.s*z;v[1]=y;v[2]=b.z-b.s*x+b.c*z
      }
    }
  }
  catModel()
  return { ...model, poseCat, paws }
}
