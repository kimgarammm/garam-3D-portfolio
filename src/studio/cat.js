import { createModel } from './geometry.js'

const {cos,sin,PI,max,min,floor}=Math
const TAU=2*PI
const clamp=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>x*x*(3-2*x)

export function buildCat(){
  const model=createModel()
  const {verts,vertex,face,ball,wire,at,world}=model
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
  const coat = '#fffdf5'
  const rig = [], paws = []
  const stride = trackLength / Math.round(trackLength / .525)
  const legs = [
    { x: -.12, z: .172, phase: .01 }, { x: .12, z: .172, phase: .51 },
    { x: -.12, z: -.185, phase: .207 }, { x: .12, z: -.185, phase: .707 },
  ]

  function part(key, make) {
    const index = verts.length
    make()
    rig.push({ key, index, data: verts.slice(index).map(v => v.slice()) })
  }

  // Smooth cross sections for the continuous ceramic limbs and curled tail.
  function sampleProfile(points, f) {
    const n = points.length - 1, t = f*n, i = min(floor(t), n-1), u = t-i
    return points[i].map((b,k) => {
      const a = points[max(0,i-1)][k], c = points[i+1][k], d = points[min(n,i+2)][k]
      return b + .5*u*(c-a + u*(2*a-5*b+4*c-d + u*(3*b-a-3*c+d)))
    })
  }
  function sweep(rows, sides, point, color = coat) {
    const base = verts.length
    for (let row=0; row<=rows; row++) {
      for (let k=0; k<sides; k++) {
        vertex(world(...point(row/rows, TAU*k/sides)))
      }
      if (!row) continue
      for (let k=0; k<sides; k++) {
        const a = base+(row-1)*sides+k, b = base+(row-1)*sides+(k+1)%sides
        const tint = typeof color === 'function' ? color((row-.5)/rows, TAU*(k+.5)/sides) : color
        face(a, b, b+sides, a+sides, tint)
      }
    }
  }
  function ear(side) {
    at(side*.153, .078, 0, side*.22, () => {
      sweep(18, 28, (f,a) => {
        const scale = (1-f)**.54
        return [side*.064*f+.116*scale*sin(a), .215*f, .097*scale*cos(a)-.028*f]
      }, (f,a) => cos(a)>.52+f*.31 && f>.29 && f<.811 ? '#e9b4b4' : coat)
    })
  }
  function tail() {
    const path = [
      [0,.342,-.29,.079], [-.022,.33,-.507,.096], [-.011,.431,-.648,.09],
      [.021,.62,-.675,.078], [.029,.732,-.603,.067], [.018,.739,-.539,.05], [0,.717,-.513,0],
    ]
    sweep(35, 22, (f,a) => {
      const [x,y,z,r] = sampleProfile(path, f)
      const p = sampleProfile(path,max(0,f-.008)), q = sampleProfile(path,min(1,f+.008))
      const angle = Math.atan2(q[1]-p[1], p[2]-q[2])
      return [x+r*cos(a), y+r*sin(a)*cos(angle), z+r*sin(a)*sin(angle)]
    })
  }
  function leg() {
    const profile = [
      [.343,0,.102,.112], [.232,0,.093,.101], [.112,0,.076,.081],
      [.065,.02,.076,.091], [.016,.027,.055,.06], [.012,.023,0,0],
    ]
    sweep(24, 16, (f,a) => {
      const [y,z,w,d] = sampleProfile(profile,f)
      return [cos(a)*w,y,z-sin(a)*d]
    })
  }

  // The first face is reserved for the contact shadow in createStudio.
  part('ground', () => {
    for (const [x,z] of [[-1.07,1.11],[1.07,1.11],[1.07,-1.11],[-1.07,-1.11]]) vertex([x,.012,z])
    face(0,1,2,3,'#000000',9)
  })
  part('body', () => {
    ball(0,.343,-.05,.255,.235,.412,coat,40,24)
    ball(0,.378,.17,.219,.226,.197,coat,28,18)
  })
  part('tail',tail)
  part('head', () => {
    ball(0,0,0,.277,.231,.24,coat,48,30)
    for (const side of [-1,1]) {
      ear(side)
      wire([[0,-.056,.24],[.016*side,-.07,.235],[.028*side,-.068,.232]],.0043,'#554453')
    }
    ball(0,-.046,.237,.017,.011,.01,'#b6736e',14,9)
  })
  part('eyes', () => {
    for (const side of [-1,1]) ball(.111*side,-.008,.219,.021,.024,.01,'#282236',18,10)
  })
  legs.forEach((_, i) => part(i,leg))

  function poseCat(t) {
    const {body:b,gait,s,stop} = walkState(t)
    const phase = s/stride, beat = phase*TAU
    const bob = .009*cos(beat*2+.54)*gait + .004*sin(t*3.25)
    const sway = .012*sin(beat+.42)*gait
    const gaze = stop===12 ? -1.15 : stop===1 ? -.594 : stop===7 ? -.51 : .39
    const look = .103*sin(1.36*t) + gaze*(1-gait) - .22*cos(t*1.711)
    const pitch = .169 + .045*sin(t*1.63) + (1-gait)*(stop===12 ? .38 : .174)
    const eyelids = 1-.96*max(0,cos(1.684*t+.889))**142
    const cp = cos(pitch), sp = sin(pitch), cl = cos(look), sl = sin(look)

    legs.forEach((leg,i) => {
      const f = (phase+leg.phase)%1, swing = clamp((f-.607)/.393)
      const advance = (.3035-f+smooth(swing))*stride*gait
      const paw = heading(s+advance)
      const dx = paw.x-b.x+paw.c*leg.x+paw.s*leg.z
      const dz = paw.z-b.z-paw.s*leg.x+paw.c*leg.z
      paws[i] = [dx*b.c-dz*b.s, .065+.061*sin(PI*swing)*gait, dx*b.s+dz*b.c]
    })

    for (const {key,index,data} of rig) {
      const leg = legs[key], paw = paws[key]
      for (let i=0; i<data.length; i++) {
        let [x,y,z] = data[i]
        if (leg) {
          // Blend the hip into the planted paw without a visible knee seam.
          const weight = smooth(clamp((.343-y)/.231))
          x += mix(leg.x+sway,paw[0],weight)
          z += mix(leg.z,paw[2],weight)
          y += mix(bob,paw[1]-.065,weight)
        } else if (key==='head' || key==='eyes') {
          if (key==='eyes') y = -.008+(y+.008)*eyelids
          const forward = z*cp-y*sp
          y = .518 + bob*.75 + y*cp + z*sp
          z = .272 + forward*cl - x*sl
          x = sway + x*cl + forward*sl
        } else if (key!=='ground') {
          if (key==='tail') {
            const tip = smooth(clamp((y-.32)/.43))
            x += tip*(.099*sin(t*1.63)+.047*cos(t*.63))
            y += tip*.026*sin(t*1.7)
          }
          x += sway
          y += bob
        }
        const v = verts[index+i]
        v[0] = b.x+b.c*x+b.s*z
        v[1] = y
        v[2] = b.z-b.s*x+b.c*z
      }
    }
  }
  return { ...model, poseCat, paws }
}
