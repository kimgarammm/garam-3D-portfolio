import * as THREE from 'three'
import { sections, projects } from './portfolio.js'
import { anchor, stops, routePoint, frameX, frameY, frameZ, frameW, screenCenter, screenAngle,
  sheetCenter, bookAngle } from './studio/layout.js'
import { createStudio } from './studio/meshes.js'
import { bellyTime, greetingDuration } from './studio/cat.js'

const { min, max, sin, cos, abs, PI } = Math
const clamp = (x, low = 0, high = 1) => min(high, max(low, x))
const smooth = x => x*x*(3-2*x)
const mix = (a,b,t) => a + (b-a)*t
const initialYaw = .571, initialPitch = .532

export function createScene(canvas, { onView, onChange, onGreeting, playing: autoplay }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const studio = createStudio(renderer)
  const camera = new THREE.PerspectiveCamera(2 * Math.atan(.5 / 1.21) * 180 / PI, 1, .04, 80)
  const ray = new THREE.Raycaster()
  const stage = canvas.parentElement
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  const pointers = new Map()
  const pan = [0,0,0]
  let view = 'room', index = 0, angle = initialYaw, altitude = initialPitch
  let savedZoom = 1, cssWidth = 0, cssHeight = 0, pose, flight
  let playing = autoplay, dragging = false, distance = 0, frame = 0, alarm
  let elapsed = .68, previous = 0, dirty = true
  let greeting = null
  // The train follows real time, even while the cat is offscreen or frames drop.
  let trainTime = autoplay ? 0 : 2600, trainEpoch

  function overviewPose(){
    const ratio=cssWidth/cssHeight
    const pitch=altitude,yaw=angle
    const base=[0,.302,0,yaw,pitch,0]
    let radius=0
    for(const x of [-5.22,5.22])for(const z of [-3.76,3.76])for(const h of [-.36,3.9]){
      if(z>0&&x>0&&h>0)continue
      const y=h-base[1]
      const ground=sin(yaw)*x+cos(yaw)*z
      const forward=ground*cos(pitch)+sin(pitch)*y
      const side=cos(yaw)*x-sin(yaw)*z
      const rise=y*cos(pitch)-ground*sin(pitch)
      radius=max(radius,forward+abs(side)*2.55/ratio,forward+abs(rise)*2.545)
    }
    base[5]=radius
    return base
  }

  // Choose a clear line of sight past the desks and stool, then turn the cat
  // towards the nearer side of the camera for a three-quarter profile.
  function greetCat() {
    if (view!=='room' || flight || greeting || !studio.catPosition) return
    const {x,z,yaw} = studio.catPosition
    const probe = new THREE.Raycaster()
    probe.far = max(2,2.16*cssHeight/cssWidth)
    const offset = [0,.58,-.58,1.15,-1.15,1.72,-1.72,2.28,-2.28].find(delta => {
      const a = angle+delta
      probe.ray.direction.set(sin(a),.41,cos(a)).normalize()
      return [0,-.52,.52].every(dx => {
        probe.ray.origin.set(x+dx*cos(a),.24,z-dx*sin(a))
        return !probe.intersectObject(studio.roomMesh,false).length
      })
    }) ?? 0
    const diff = angle+offset-yaw
    const facing = Math.atan2(sin(diff),cos(diff))
    const side = facing<0 ? -1 : 1
    greeting = { time: playing ? 0 : bellyTime, yaw: angle+offset, turn: facing-side*1.14, side, exit: 0 }
    previous = 0
    canvas.style.cursor = 'pointer'
    onGreeting(true)
    invalidate()
  }

  function finishGreeting() {
    greeting = null
    previous = 0
    canvas.style.cursor = 'grab'
    onGreeting(false)
  }

  function leaveCat() {
    if (!greeting) return
    if (playing && !reduce.matches) greeting.leaving = true
    else {
      finishGreeting()
      pose = targetPose()
    }
    invalidate()
  }

  function catCloseup(room,ratio) {
    const {time,yaw,exit} = greeting
    const {x,z} = studio.catPosition
    const focus = smooth(clamp(min(time,greetingDuration-time)))*(1-smooth(exit))
    const belly = smooth(clamp((time-2.8)/1.3))*smooth(clamp((7.46-time)/1.1))
    const radius = max(1.81-.19*belly,2.16/ratio)
    // Aim before moving in, so the cat stays in frame near the room edges.
    const aim = focus*(2-focus)
    return [
      mix(room[0],x,aim), mix(room[1],.39-.10*belly,aim), mix(room[2],z,aim),
      mix(room[3],yaw,focus), mix(room[4],.38+.40*belly,focus),
      room[5]*(radius/room[5])**focus,
    ]
  }

  function getPose(){
    const ratio=cssWidth/cssHeight
    if(view==='room'){
      const p=overviewPose()
      for(let j=0;j<3;j++)p[j]+=pan[j]
      p[5]*=savedZoom*.998
      return greeting ? catCloseup(p,ratio) : p
    }
    if(view==='career')return [frameX,frameY,frameZ,0,0,max(3.40,5.989/ratio)]
    if(view==='project')return [...routePoint(index),0,0,max(2.05,1.62/ratio)]
    if(view==='skills')return [...screenCenter,screenAngle,.01,max(1.21,2.195/ratio)]
    return [...sheetCenter,bookAngle,1.548,max(1.136,1.771/ratio)]
  }


  function targetPose() {
    return [...getPose(), view === 'project' ? .36 : 0, Number(view === 'skills' || view === 'strengths')]
  }

  function project(coords) {
    const point = new THREE.Vector3(...coords).project(camera)
    return [(point.x+1)*.5*cssWidth, (1-point.y)*.5*cssHeight]
  }

  function alignLabels() {
    const small = cssWidth <= 680
    for (const item of stage.querySelectorAll('[data-anchor]')) {
      const i = Number(item.dataset.anchor)
      const [x,y] = project(anchor[i])
      // Leave the neon clock clear of the skills label on narrow screens.
      const stem = (small ? [38,80,21] : [78,86,57])[i] * clamp(cssWidth / (small ? 385 : 1060), .83, 1.45)
      const half = item.offsetWidth / 2
      const bottom = clamp(y-stem, item.offsetHeight+8, cssHeight-15)
      item.style.left = clamp(x, half+8, cssWidth-half-8) + 'px'
      item.style.top = bottom + 'px'
      item.style.setProperty('--stem',max(4,y-bottom)+'px')
    }
    for (const stop of stage.querySelectorAll('[data-stop]')) {
      const [x,y] = project(routePoint(Number(stop.dataset.stop)))
      stop.style.left = x + 'px'
      stop.style.top = y + 'px'
    }
  }

  function updateCamera() {
    const [x,y,z,yaw,pitch,radius,offset] = pose
    camera.position.set(x+radius*sin(yaw)*cos(pitch), y+radius*sin(pitch), z+radius*cos(yaw)*cos(pitch))
    camera.lookAt(x,y,z)
    camera.setViewOffset(cssWidth, cssHeight, 0, cssHeight*offset, cssWidth, cssHeight)
    camera.updateMatrixWorld()
  }

  function render(now) {
    frame = 0
    if (document.hidden || !cssWidth || !cssHeight) return
    const running = playing && view === 'room'
    if (running && !dirty && !flight && !greeting && now-previous < 1000/32) {
      frame=requestAnimationFrame(render)
      return
    }
    const delta = running && previous ? (now-previous)/1000 : 0
    if (greeting) {
      if (greeting.leaving) greeting.exit += delta/.72
      else greeting.time += delta
      if (greeting.exit>=1 || greeting.time>=greetingDuration) finishGreeting()
      pose = targetPose()
      dirty = true
    } else elapsed += min(.12,delta)
    previous = running ? now : 0
    if (flight) advance(now)
    if (dirty) updateCamera()
    const mapOnly = (view==='career'||view==='project') && pose[5] < 7 && abs(pose[3])<.1
    if (playing) {
      trainEpoch ??= now - trainTime
      trainTime = now - trainEpoch
    }
    studio.animate(elapsed,playing,trainTime,greeting)
    studio.draw(camera,mapOnly,smooth(clamp((pose[7]-.65)/.35)))
    if (dirty && !flight && !greeting) alignLabels()
    dirty = false
    if (flight || running) frame=requestAnimationFrame(render)
    else if (view === 'room') alarm=setTimeout(invalidate,60060-Date.now()%60000)
  }

  function invalidate() {
    clearTimeout(alarm)
    dirty = true
    if (!frame) frame=requestAnimationFrame(render)
  }

  function resize() {
    cssWidth=canvas.clientWidth
    cssHeight=canvas.clientHeight
    if (!cssWidth||!cssHeight) return
    renderer.setPixelRatio(min(window.devicePixelRatio||1,2,2400/cssWidth))
    renderer.setSize(cssWidth,cssHeight,false)
    if (flight) flight.end=targetPose()
    else pose=targetPose()
    invalidate()
  }

  function advance(now) {
    const {start, end, time, duration, prev, oldIndex} = flight
    const t=clamp((now-time)/duration), e=smooth(t), lift=sin(PI*e)
    pose=start.map((value,i)=>mix(value,end[i],e))
    if (prev==='project' && view==='project') {
      pose[5]+=lift*1.45
      const bend=min(oldIndex,index)
      if (abs(index-oldIndex)===1 && (bend===4||bend===8)) {
        const edge=frameX+(bend===4?.458:-.452)*frameW
        pose[0]=mix(mix(start[0],edge,smooth(clamp(e*3))),end[0],smooth(clamp((e-.67)*3.04)))
        pose[1]=mix(start[1],end[1],smooth(clamp((e-.25)*2)))
      }
    } else if (prev==='room'||view==='room') {
      pose[4]+=lift*.092
    } else if (![prev,view].every(s=>s==='project'||s==='career')) {
      pose[5]+=lift*5.9
      pose[4]+=lift*.25
    }
    if (t===1) {
      flight=null
      stage.classList.remove('moving')
    }
    dirty=true
  }

  function go(next,i=0,instant=false) {
    if (greeting) finishGreeting()
    const prev=view, oldIndex=index
    view=next
    index=i
    if (view==='room') resetOrbit()
    canvas.style.cursor = view==='room' ? 'grab' : 'default'
    const end=targetPose()
    const duration=prev==='project' && view==='project'?560:820
    if (instant || reduce.matches || !pose) {
      flight=null
      pose=end
    } else {
      flight={start:pose,end,time:performance.now(),duration,prev,oldIndex}
    }
    stage.classList.toggle('moving',Boolean(flight))
    invalidate()
  }

  function hitAt(x,y) {
    const bounds=canvas.getBoundingClientRect()
    ray.setFromCamera(new THREE.Vector2((x-bounds.left)/bounds.width*2-1,1-(y-bounds.top)/bounds.height*2),camera)
    return ray.intersectObject(studio.roomMesh,false)[0]
  }

  function hitIndex(x,y,touch=false) {
    if (view==='career') {
      const rect=canvas.getBoundingClientRect()
      const distances=stops.map((_,i)=>{
        const [a,b]=project(routePoint(i))
        return Math.hypot(x-rect.left-a,y-rect.top-b)
      })
      const d=min(...distances)
      return d<max(13,min(cssWidth*.06,cssHeight*.11))?distances.indexOf(d):-1
    }
    if (view!=='room') return -1
    const hit=hitAt(x,y)
    const cat = ray.intersectObject(studio.pet,false)[0]
    if (cat && (!hit || cat.distance<hit.distance)) return 'cat'
    if (touch && studio.catPosition) {
      // On narrow screens the entire cat can be smaller than a fingertip.
      const {x:cx,z:cz} = studio.catPosition
      const rect = canvas.getBoundingClientRect()
      const [px,py] = project([cx,.37,cz])
      if (Math.hypot(x-rect.left-px,y-rect.top-py)<22 &&
          (!hit || hit.point.y<.1)) return 'cat'
    }
    return hit?studio.roomMesh.geometry.userData.owners[hit.faceIndex]:-1
  }

  function redraw() {
    pose=targetPose()
    onChange(savedZoom<.69, savedZoom!==1 || angle!==initialYaw || altitude!==initialPitch)
    invalidate()
  }

  function resetOrbit() {
    angle=initialYaw
    altitude=initialPitch
    savedZoom=1
    pan.fill(0)
    onChange(false,false)
  }

  function zoom(factor,x,y) {
    if (flight||view!=='room'||greeting) return
    const z=clamp(factor*savedZoom,.26,1.35)
    if (z<1 && z<savedZoom) {
      const rect=canvas.getBoundingClientRect()
      const hit=hitAt(x??rect.left+rect.width/2,y??rect.top+rect.height/2)
      if (hit) {
        const point=hit.point.toArray()
        for(let j=0;j<3;j++)pan[j]+=(point[j]-pose[j])*(1-z/savedZoom)
      }
    } else if (savedZoom<1) {
      for(let j=0;j<3;j++)pan[j]*=clamp((1-z)/(1-savedZoom))
    }
    if (z>=1)pan.fill(0)
    savedZoom=z
    redraw()
  }

  function listen(event,handler,options={}) {
    canvas.addEventListener(event,handler,{signal:listeners.signal,...options})
  }
  listen('wheel',e=>{
    if (view==='skills'||view==='strengths'||flight) return
    e.preventDefault()
    if (greeting) {
      if (e.deltaY>0) leaveCat()
      return
    }
    if (view==='room') zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.024:.0015),-.31,.31)),e.clientX,e.clientY)
    else if(e.deltaY>0) onView(view==='project'?'career':'room')
    else if(view==='career') {
      const i=hitIndex(e.clientX,e.clientY)
      if (i>=0) onView('project',i)
    }
  },{passive:false})
  const pinch = () => {
    const [a,b]=pointers.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  listen('pointerdown',e=>{
    if (flight || e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    const cat = !greeting && view==='room' && hitIndex(e.clientX,e.clientY,e.pointerType!=='mouse')==='cat'
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,cat})
    dragging=pointers.size>1
    if (pointers.size===2) distance=pinch()
  })
  listen('pointermove',e=>{
    const p=pointers.get(e.pointerId)
    if (flight || greeting) return
    if (!p) {
      const i=hitIndex(e.clientX,e.clientY)
      canvas.style.cursor=i==='cat'||i>=0?'pointer':view==='room'?'grab':'default'
      for(const item of stage.querySelectorAll('[data-anchor]'))item.toggleAttribute('data-active',Number(item.dataset.anchor)===i)
      return
    }
    const dx=e.clientX-p.x,dy=e.clientY-p.y
    p.x=e.clientX;p.y=e.clientY
    if (pointers.size>1) {
      const [a,b]=pointers.values(),d=pinch()
      if(d>0&&distance>0) zoom(distance/d,(a.x+b.x)/2,(a.y+b.y)/2)
      distance=d
    } else if (dragging||Math.hypot(p.x-p.sx,p.y-p.sy)>5) {
      dragging=true
      if (view==='room') {
        angle=clamp(angle-dx*.005,.045,1.05)
        altitude=clamp(altitude+dy*.005,.38,1.02)
        redraw()
      }
    }
  })
  listen('pointerleave',()=>stage.querySelectorAll('[data-active]').forEach(el=>el.removeAttribute('data-active')))
  listen('pointercancel',e=>pointers.delete(e.pointerId))
  listen('pointerup',e=>{
    const p=pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if (!p||flight||pointers.size) return
    if (dragging) {
      const next=index+(p.x<p.sx?1:-1)
      if (view==='project' && abs(p.x-p.sx)>42 && projects[next]) onView('project',next)
      return
    }
    if (greeting) return leaveCat()
    if (p.cat) return greetCat()
    const i=hitIndex(e.clientX,e.clientY,e.pointerType!=='mouse')
    if (i==='cat') return greetCat()
    if (i<0) return
    if (view==='room') onView(sections[i].key)
    if (view==='career') onView('project',i)
  })
  document.addEventListener('visibilitychange',()=>{previous=0;invalidate()},{signal:listeners.signal})
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    go, zoom, greetCat, leaveCat,
    reset(){
      if (greeting) return leaveCat()
      flight=null;stage.classList.remove('moving');resetOrbit();redraw()
    },
    setPlaying(next){playing=next;previous=0;trainEpoch=undefined;invalidate()},
    align(){invalidate()},
    dispose(){
      listeners.abort()
      observer.disconnect()
      clearTimeout(alarm)
      cancelAnimationFrame(frame)
      studio.dispose()
      renderer.dispose()
    },
  }
}
