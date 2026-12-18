import * as THREE from 'three'
import { buildRoom } from './room.js'
import { buildCat } from './cat.js'
import { paintStudio, trainPosition } from './paint.js'
import { clockMask } from './clock.js'
import { shadowUV, roomVertex, roomFragment, catVertex, catFragment, footFragment } from './shaders.js'

// Pack the small shapes together so the room, the cat and its contact shadow
// each take one draw call. Keep a lookup from ray hits to portfolio sections.
function batch(model, faces, dynamic = false) {
  const lookup = [], colors = [], attrs = [], uvs = [], owners = []
  const corners = [[0,0], [1,0], [1,1], [0,1]]
  for (const f of faces) {
    const ids = [f.a, f.b, f.c, f.d]
    for (const j of f.d === -1 ? [0,1,2] : [0,1,2,0,2,3]) {
      lookup.push(ids[j])
      colors.push(...f.color)
      attrs.push(f.kind, Number(f.polished), Number(f.owner === 0))
      uvs.push(...corners[j])
    }
    owners.push(f.owner)
    if (f.d !== -1) owners.push(f.owner)
  }
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(lookup.length * 3), 3)
  if (dynamic) position.setUsage(THREE.DynamicDrawUsage)
  geometry.setAttribute('position', position)
  geometry.setAttribute('pigment', new THREE.Uint8BufferAttribute(colors, 3, true))
  geometry.setAttribute('surface', new THREE.Uint8BufferAttribute(attrs, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.userData.owners = owners

  function update() {
    for (let i = 0; i < lookup.length; ++i) {
      const v = model.verts[lookup[i]]
      position.setXYZ(i, v[0], v[1], v[2])
    }
    position.needsUpdate = true
  }
  update()
  return { geometry, update }
}

// Each part of the cat has a single pigment. Sharing its vertices lets the
// lighting follow the curved surface even when a paw fills the screen.
function catBody(cat) {
  const geometry = new THREE.BufferGeometry()
  const position = new THREE.BufferAttribute(new Float32Array(cat.verts.length*3),3)
  const pigment = new Uint8Array(cat.verts.length*3)
  const indices = []
  for (const {a,b,c,d,color} of cat.faces.slice(1)) {
    indices.push(a,b,c)
    if (d!==-1) indices.push(a,c,d)
    for (const i of [a,b,c,d]) if (i!==-1) pigment.set(color,i*3)
  }
  geometry.setIndex(indices)
  geometry.setAttribute('pigment',new THREE.BufferAttribute(pigment,3,true))
  geometry.setAttribute('position',position.setUsage(THREE.DynamicDrawUsage))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(),.9)
  function update({x,z}) {
    for (let i=4; i<cat.verts.length; ++i) {
      const v = cat.verts[i]
      position.setXYZ(i,v[0],v[1],v[2])
    }
    position.needsUpdate = true
    geometry.boundingSphere.center.set(x,.37,z)
    geometry.computeVertexNormals()
  }
  return { geometry, update }
}

// Store heights in window-light space once. The glass lets the light through.
function bakeShadows(renderer, geometry) {
  const target = new THREE.WebGLRenderTarget(1536, 1536)
  const scene = new THREE.Scene()
  const material = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    vertexShader: shadowUV + `
      attribute vec3 surface;
      varying float height;
      void main() {
        height = position.y / 5.;
        gl_Position=vec4(lightUV(position)*2.-1.,-height,1.);
        if(surface.x==3.)gl_Position.x=3.;
      }
    `,
    fragmentShader: `
      varying float height;
      void main(){gl_FragColor=vec4(height,0.,0.,1.);}
    `,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  scene.add(mesh)
  renderer.setRenderTarget(target)
  renderer.render(scene, new THREE.Camera())
  renderer.setRenderTarget(null)
  material.dispose()
  return target
}

export function createStudio(renderer) {
  const scene = new THREE.Scene()
  const model = buildRoom()
  const room = batch(model, model.faces)
  const shadowMap = bakeShadows(renderer, room.geometry)
  const { textures, cityPass, clockFace } = paintStudio()
  const surfaces = Object.fromEntries(Object.entries(textures).map(([id, image]) => {
    const texture = new THREE.CanvasTexture(image)
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    return [id, { value: texture }]
  }))
  const uniforms = {
    shadowMapBaked: { value: shadowMap.texture },
    mapArt: surfaces[10], monitorArt: surfaces[11], notebookArt: surfaces[12],
    signatureArt: surfaces[13], nightSky: surfaces[14], clockMask: { value: 0 },
    isolateMap: { value: false }, train: { value: 0 }, reading: { value: 0 },
  }
  const roomMesh = new THREE.Mesh(room.geometry, new THREE.ShaderMaterial({
    vertexShader: roomVertex, fragmentShader: roomFragment, side: THREE.DoubleSide, uniforms,
  }))
  scene.add(roomMesh)

  const cat = buildCat()
  const body = catBody(cat)
  const shadow = batch(cat, [cat.faces[0]], true)
  const feet = Array.from({ length: 4 }, () => new THREE.Vector3())
  const head = new THREE.Vector3()
  const pet = new THREE.Mesh(body.geometry, new THREE.ShaderMaterial({
    vertexShader: catVertex, fragmentShader: catFragment, side: THREE.DoubleSide,
  }))
  const contact = new THREE.Mesh(shadow.geometry, new THREE.ShaderMaterial({
    vertexShader: roomVertex, fragmentShader: footFragment, transparent: true, depthWrite: false,
    side: THREE.DoubleSide, uniforms: { feet: { value: feet }, head: { value: head } },
  }))
  pet.frustumCulled = contact.frustumCulled = false
  scene.add(pet, contact)

  let lastTime = -1, catPosition
  function animate(t, playing, trainTime, greeting) {
    uniforms.clockMask.value = clockMask(Date.now(), playing)
    const train = trainPosition(trainTime)
    if (cityPass(train)) surfaces[14].value.needsUpdate = true
    uniforms.train.value = train
    if (!greeting && t === lastTime) return
    lastTime = greeting ? -1 : t
    catPosition = cat.poseCat(t, greeting)
    head.fromArray(cat.head)
    cat.paws.forEach((point, i) => feet[i].fromArray(point))
    body.update(catPosition)
    shadow.update()
  }
  function draw(camera, isolate, reading) {
    uniforms.isolateMap.value = isolate
    uniforms.reading.value = reading
    pet.visible = contact.visible = !isolate
    renderer.render(scene, camera)
  }
  function dispose() {
    for (const mesh of [pet, contact, roomMesh]) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    shadowMap.dispose()
    for (const entry of Object.values(surfaces)) entry.value.dispose()
  }
  return { roomMesh, pet, get catPosition() { return catPosition }, animate, draw, dispose }
}
