// Local axes are in metres, with Y up and +Z facing the viewer.
const { cos, sin, PI } = Math
const TAU = 2 * PI
export const chrome = '#a2abbc'

export function createModel() {
  const verts=[],faces=[]
  let origin=[0,0,0], ca=1,sa=0, owner=-1
  function at(x,y,z,a,build){
    const old=[origin,ca,sa]
    origin=world(x,y,z)
    ca=old[1]*cos(a)-old[2]*sin(a)
    sa=old[1]*sin(a)+old[2]*cos(a)
    build()
    ;[origin,ca,sa]=old
  }
  function world(x,y,z){return [origin[0]+ca*x+sa*z,origin[1]+y,origin[2]-sa*x+ca*z]}
  function vertex(p){verts.push(p);return verts.length-1}

  function face(a,b,c,d,color,kind=0){
    const n=parseInt(color.slice(1),16)
    faces.push({a,b,c,d,color:[n>>16,(n>>8)&255,n&255],owner,kind,polished:color===chrome})
  }
  function box(x,y,z,w,h,d,color,kind=0){
    const i=verts.length
    for(const dy of [-h/2,h/2])for(const dz of [-d/2,d/2])for(const dx of [-w/2,w/2]){
      vertex(world(x+dx,y+dy,z+dz))
    }
    face(i+4,i+6,i+7,i+5,color,kind)
    face(i+2,i,i+1,i+3,color,kind)
    face(i+2,i+3,i+7,i+6,color,kind)
    face(i+1,i,i+4,i+5,color,kind)
    face(i,i+2,i+6,i+4,color,kind)
    face(i+3,i+1,i+5,i+7,color,kind)
  }
  function panel(x,y,z,w,h,kind){
    const i=verts.length
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])vertex(world(x+u*w/2,y+v*h/2,z))
    face(i,i+1,i+2,i+3,'#f6f0da',kind)
  }
  function tube(p,q,r,color,top=r,n=8){
    const [x,y,z]=p,dx=q[0]-x,dy=q[1]-y,dz=q[2]-z
    const len=Math.hypot(dx,dy,dz)||1,u=Math.hypot(dx,dz)
    const ax=u?dz/u:1,az=u?-dx/u:0
    const bx=dy*az/len, by=(dz*ax-dx*az)/len,bz=-dy*ax/len
    const start=verts.length
    for(let i=0;i<n;i++){
      const angle=i*2*PI/n
      const vx=ax*cos(angle)+bx*sin(angle),vy=by*sin(angle),vz=az*cos(angle)+bz*sin(angle)
      vertex(world(x+vx*r,y+vy*r,z+vz*r))
      vertex(world(q[0]+vx*top,q[1]+vy*top,q[2]+vz*top))
    }
    const bottom=vertex(world(...p)),cap=vertex(world(...q))
    for(let i=0;i<n;i++){
      const a=start+2*i,b=start+2*((i+1)%n)
      face(a,b,b+1,a+1,color)
      face(cap,a+1,b+1,-1,color)
      face(bottom,b,a,-1,color)
    }
  }
  function cyl(x,y,z,r,h,color,top=r,n=12){tube([x,y,z],[x,y+h,z],r,color,top,n)}

  function ball(x,y,z,w,h,d,color,n=12,m=7,tilt=0,kind=0){
    let off=verts.length
    for(let j=0;j<=m;j++){
      const v=(j/m-.5)*PI
      for(let i=0;i<n;i++){
        const u=i*TAU/n,X=cos(v)*cos(u)*w,Y=sin(v)*h
        vertex(world(x+X*cos(tilt)-Y*sin(tilt),y+Y*cos(tilt)+X*sin(tilt),z-d*cos(v)*sin(u)))
      }
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=off+j*n+i,b=off+j*n+(i+1)%n
      const c=typeof color==='function'?color((i+.5)*TAU/n,((j+.5)/m-.5)*PI):color
      if(j===0)face(a,b+n,a+n,-1,c,kind)
      else if(j===m-1)face(a,b,a+n,-1,c,kind)
      else face(a,b,b+n,a+n,c,kind)
    }
  }
  function wire(pts,r,c,n=6){
    for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],r,c,r,n)
  }
  function plane(x,y,z,w,d,id){
    const a=vertex(world(x-w/2,y,z+d/2)),b=vertex(world(x+w/2,y,z+d/2))
    const c=vertex(world(x+w/2,y,z-d/2)),e=vertex(world(x-w/2,y,z-d/2))
    face(a,b,c,e,'#f3f0de',id)
  }

  return {verts, faces, at, world, vertex, face, box, panel, tube, cyl, ball, wire, plane,
    setOwner(id) { owner = id }
  }
}
