import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
const p=await b.newPage()
await p.route('**/thumbs.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
await p.goto('http://localhost:5190/thumbs.html')
const frames=await p.evaluate(async()=>{
const T=await import('/node_modules/three/build/three.module.js')
const r=new T.WebGLRenderer({alpha:true,antialias:true})
r.setSize(400,400)
const c=new T.PerspectiveCamera(40,1,.1,20),s=new T.Scene(),l=new T.DirectionalLight(0xffe9cd,3.7)
l.position.set(-3,2,1.8);s.add(l,new T.AmbientLight(0x94b4ff,.52))
const frames=[]
for(const name of ['sun','mercury','venus_atmosphere','earth_daymap','mars','jupiter','saturn','uranus','neptune','pluto']){
const map=await new T.TextureLoader().loadAsync('/'+name+(name==='pluto'?'.webp':'.jpg'))
map.colorSpace=T.SRGBColorSpace
const o=new T.Mesh(new T.SphereGeometry(1,72,48),name==='sun'?new T.MeshBasicMaterial({map,color:new T.Color(3,1.9,1)}):new T.MeshStandardMaterial({map}))
s.add(o);c.position.z=3.05
if(name==='saturn'){
 c.position.z=6.2
 const ring=new T.Mesh(new T.RingGeometry(1.23,2.05,128),new T.MeshBasicMaterial({map:await new T.TextureLoader().loadAsync('/ring.png'),color:0xe8c88a,side:2,transparent:true}))
 ring.rotation.set(1.18,0,-.3,'ZXY');o.add(ring)
}
r.render(s,c);frames.push(r.domElement.toDataURL('image/webp',.93));s.remove(o)
}
return frames})
frames.forEach((f,i)=>writeFileSync('public/worlds/'+('sun mercury venus earth mars jupiter saturn uranus neptune pluto'.split(' ')[i])+'.webp',Buffer.from(f.split(',')[1],'base64')))
await b.close()
