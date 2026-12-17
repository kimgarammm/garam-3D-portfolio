import * as THREE from 'three'
import { sections, projects } from './portfolio.js'
import { anchor, stops, routePoint, frameX, frameY, frameZ, frameW, screenCenter, screenAngle,
  sheetCenter, bookAngle } from './studio/layout.js'
import { createStudio } from './studio/meshes.js'

const { min, max, sin, cos, abs, PI } = Math
const clamp = (x, low = 0, high = 1) => min(high, max(low, x))
const smooth = x => x*x*(3-2*x)
const mix = (a,b,t) => a + (b-a)*t
const initialYaw = .571, initialPitch = .532

export function createScene(canvas, { onView, onChange, playing: autoplay }) {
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

  function getPose(){
    const ratio=cssWidth/cssHeight
    if(view==='room'){
      const p=overviewPose()
      for(let j=0;j<3;j++)p[j]+=pan[j]
      p[5]*=savedZoom*.998
      return p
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
    if (running && !dirty && !flight && now-previous < 1000/32) {
      frame=requestAnimationFrame(render)
      return
    }
    if (running && previous) elapsed += min(.12,(now-previous)/1000)
    previous = running ? now : 0
    if (flight) advance(now)
    if (dirty) updateCamera()
    const mapOnly = (view==='career'||view==='project') && pose[5] < 7 && abs(pose[3])<.1
    if (playing) {
      trainEpoch ??= now - trainTime
      trainTime = now - trainEpoch
    }
    studio.animate(elapsed,playing,trainTime)
    studio.draw(camera,mapOnly,smooth(clamp((pose[7]-.65)/.35)))
    if (dirty && !flight) alignLabels()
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

  function hitIndex(x,y) {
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
    if (flight||view!=='room') return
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
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY})
    dragging=pointers.size>1
    if (pointers.size===2) distance=pinch()
  })
  listen('pointermove',e=>{
    const p=pointers.get(e.pointerId)
    if (flight) return
    if (!p) {
      const i=hitIndex(e.clientX,e.clientY)
      canvas.style.cursor=i>=0?'pointer':view==='room'?'grab':'default'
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
    const i=hitIndex(e.clientX,e.clientY)
    if (i<0) return
    if (view==='room') onView(sections[i].key)
    if (view==='career') onView('project',i)
  })
  document.addEventListener('visibilitychange',()=>{previous=0;invalidate()},{signal:listeners.signal})
  const observer=new ResizeObserver(resize)
  observer.observe(canvas)
  resize()
  return {
    go, zoom,
    reset(){flight=null;stage.classList.remove('moving');resetOrbit();redraw()},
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
