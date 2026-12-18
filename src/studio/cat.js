import { createModel } from './geometry.js'

const {cos,sin,PI,max,min,floor}=Math
const TAU=2*PI
const clamp=x=>min(1,max(0,x))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=x=>x*x*(3-2*x)

// The walk clock stays at the picked point throughout the greeting.
export const greetingDuration = 8.4
export const bellyTime = 4.65
function greetingPose({ time, turn, side, exit=0 }) {
  const ease = (a,b) => smooth(clamp((time-a)/(b-a)))
  const hold = (a,b,c,d) => ease(a,b)*(1-ease(c,d))*(1-smooth(exit))
  const attention = hold(0,.72,7.36,8.36)
  const stretch = hold(1.08,1.97,2.88,3.58)
  const down = hold(2.74,3.37,7.02,7.62)
  const roll = hold(3.22,4.14,6.47,7.26)
  const play = hold(3.86,4.48,6.19,6.7)
  const wriggle = sin((time-4)*5.4)*play
  return {
    attention, stretch, down, roll, play, wriggle, time, side,
    turn: turn*attention,
    tilt: side*(.20*hold(.46,.91,1.25,1.92) + 1.89*roll + .11*wriggle),
    twist: side*(2.66*roll + .16*wriggle),
    blink: max(hold(1.57,1.86,2.29,2.64),hold(4.43,4.69,5.17,5.46),hold(6.59,6.83,7.1,7.32)),
  }
}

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
  const rig = [], paws = [], head = []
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
      function surface(f,a) {
        const scale = (1-f)**.54
        return [side*.064*f+.116*scale*sin(a), .215*f, .097*scale*cos(a)-.028*f]
      }
      sweep(18, 28, surface)
      // A rounded inner ear with a smooth edge in close-up.
      sweep(10, 28, (f,a) => {
        const u = .5+.5*f*sin(a)
        const patch = surface(.26+.55*u, (1.23-.64*u)*f*cos(a))
        patch[2] += .0025
        return patch
      }, '#e9b4b4')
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
    ball(0,.014,.009,.035,.006,.027,'#e5939d',16,8)
    for (const toe of [-1,0,1]) {
      ball(toe*.034,.014,.065-.012*Math.abs(toe),.014,.006,.016,'#ed96a2',12,6)
    }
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
    for (const side of [-1,1]) {
      ball(.111*side,-.008,.219,.021,.024,.01,'#282236',18,10)
      ball(.111*side-.005,.001,.228,.0045,.0045,.002,'#fffaff',10,6)
    }
  })
  legs.forEach((_, i) => part(i,leg))

  function poseCat(t, greeting) {
    const {body:b,gait,s,stop} = walkState(t)
    const pose = greeting && greetingPose(greeting)
    const { attention=0, stretch=0, down=0, roll=0, play=0, wriggle=0,
      time=0, side=1, turn=0, tilt=0, twist=0, blink=0 } = pose || {}
    const c = cos(b.yaw+turn), sn = sin(b.yaw+turn)
    const cr = cos(twist), sr = sin(twist), ct = cos(tilt), st = sin(tilt)
    const phase = s/stride, beat = phase*TAU
    const bob = mix(.009*cos(beat*2+.54)*gait + .004*sin(t*3.25), .005*sin(time*4), attention)
    const sway = .012*sin(beat+.42)*gait*(1-attention)
    const gaze = stop===12 ? -1.15 : stop===1 ? -.594 : stop===7 ? -.51 : .39
    const look = mix(.103*sin(1.36*t) + gaze*(1-gait) - .22*cos(t*1.711),
      side*(.94-.30*stretch+.27*roll+.06*sin(time*3)),attention)
    const pitch = mix(.169 + .045*sin(t*1.63) + (1-gait)*(stop===12 ? .38 : .174),
      .38-.27*stretch+.24*roll+.035*sin(time*4),attention)
    const closed = mix(max(0,cos(1.684*t+.889))**142,blink,attention)
    const cp = cos(pitch), sp = sin(pitch), cl = cos(look), sl = sin(look)
    const bow = .54*stretch*(1-down), cb = cos(bow), sb = sin(bow)
    const centerY = .343+bob-.027*stretch-.081*down+.011*roll
    const centerX = sway-side*(.068*sin(PI*roll)+.018*wriggle)
    head[0] = sway+side*(.046*attention+.022*wriggle)
    head[1] = mix(.518+bob*.75, .266+.047*roll+bob, stretch+(1-stretch)*down)
    head[2] = .272+.151*stretch+.119*down-.064*stretch*down

    legs.forEach((leg,i) => {
      const f = (phase+leg.phase)%1, swing = clamp((f-.607)/.393)
      const advance = (.3035-f+smooth(swing))*stride*gait
      const paw = heading(s+advance)
      const dx = paw.x-b.x+paw.c*leg.x+paw.s*leg.z
      const dz = paw.z-b.z-paw.s*leg.x+paw.c*leg.z
      paws[i] = [dx*b.c-dz*b.s, .065+.061*sin(PI*swing)*gait, dx*b.s+dz*b.c]
      if (!pose) return
      const front = leg.z>0, sign = Math.sign(leg.x)
      const reach = stretch*(1-down)
      const kick = play*sin(time*7+sign*1.57+(front?0:2))
      const lift = sin(PI*attention)*(.046+.034*sign*(front?1:-1))
      const x = leg.x+sign*(.03*reach+.039*roll+.022*kick)
      const y = .065-centerY-.079*roll+.045*kick+lift
      const z = leg.z+(front ? .47 : -.10)*reach+(front ? .022 : -.092)*roll+.035*kick
      const planted = paws[i]
      planted[0] = mix(planted[0],centerX+x*cr-y*sr,attention)
      planted[1] = mix(planted[1],max(.066+.02*Math.abs(sr),centerY+x*sr+y*cr),attention)
      planted[2] = mix(planted[2],z,attention)
    })

    const wag = mix(.099*sin(t*1.63)+.047*cos(t*.63), (.14-.04*down)*sin(time*4.2), attention)
    const curl = side*down*1.54
    for (const {key,index,data} of rig) {
      const leg = legs[key], paw = paws[key]
      for (let i=0; i<data.length; i++) {
        let [x,y,z] = data[i]
        if (leg) {
          // Blend the hip into the planted paw without a visible knee seam.
          const weight = smooth(clamp((.343-y)/.231))
          const hipY = -leg.z*sb
          const limbX = x*cr-(y-.065)*sr, limbY = x*sr+(y-.065)*cr
          x = limbX + mix(centerX+leg.x*cr-hipY*sr,paw[0],weight)
          y = limbY + mix(centerY+leg.x*sr+hipY*cr-.278*cr,paw[1],weight)
          z += mix(leg.z*cb,paw[2],weight)
        } else if (key==='head' || key==='eyes') {
          if (key==='eyes') {
            const edge = (Math.abs(x)-.111)/.021
            y = -.008+(y+.008)*(1-.92*closed)+blink*(.005-.012*edge*edge)
            if (z>.225) z -= .005*closed
          }
          const horizontal = x*ct-y*st
          y = x*st+y*ct
          const forward = z*cp-y*sp
          y = head[1] + y*cp + z*sp
          z = head[2] + forward*cl - horizontal*sl
          x = head[0] + horizontal*cl + forward*sl
        } else if (key==='tail') {
          const tip = smooth(clamp((y-.32)/.43))
          const height = y-.34
          y = mix(.34+bob+tip*.026*sin(t*1.7)+.15*stretch, .128+.13*clamp((z+.57)/.28),down)
            + height*cos(curl)-x*sin(curl)
          x = centerX + tip*wag + x*cos(curl) + height*sin(curl)
          z += tip*down*(.11+.052*sin(time*4.2))
        } else if (key==='body') {
          const height = (y-.343)*cb-z*sb
          z = z*cb+(y-.343)*sb
          y = centerY + x*sr+height*cr
          x = centerX + x*cr-height*sr
        }
        const v = verts[index+i]
        v[0] = b.x+c*x+sn*z
        v[1] = y
        v[2] = b.z-sn*x+c*z
      }
    }
    return b
  }
  return { ...model, poseCat, paws, head }
}
