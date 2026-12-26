import bpy as b,numpy as np,os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.frame_end=192;s.render.fps=24
rng=np.random.default_rng(83)
U=rng.random; N=rng.standard_normal
objs=[]
def model(name,pos,rgb):
 m=b.data.meshes.new(name)
 a=np.array(pos,dtype='f').T.copy();m.vertices.add(len(a));m.vertices.foreach_set('co',a.ravel())
 m.attributes.new('Radiance','FLOAT_VECTOR','POINT').data.foreach_set('vector',rgb.astype('f').ravel())
 m.update()
 o=b.data.objects.new(name,m);s.collection.objects.link(o);objs.append(o)
 return o
# decode intra-face Morton order of WMAP nested pixels
i=np.arange(512)
j=sum(((i>>k)&1)<<(2*k) for k in range(9))
v=np.memmap('/tmp/wmap',dtype='>f',offset=5760,mode='r',shape=(3145728,2))[j[:,None]+2*j[None,:],0]/.071
x,y=np.mgrid[-1:1:512j,-1:1:512j]
hot=np.clip(.5+v*.27,0,1).reshape(-1,1)
rgb=(hot*np.array([1,.31,.044])+(1-hot)*np.array([.035,.135,.44]))*(.07+hot**4*1.9)
plasma=model('Last scattering - WMAP face 0',[(x+.005*N(x.shape)).flatten(),(y+.005*N(x.shape)).flatten(),(.035*v+.006*N(x.shape)).flatten()],rgb)
# clustered stellar nurseries along the spiral arms
n=42000
r=.05+U(n)**1.25
a=np.arange(n)%4*np.pi/2+3.9*np.log(r+.16)+N(n)*(.09+U(n)**4*.5)+.08*np.sin(21*r)
k=18
rep=lambda p:np.repeat(p,k)
w=rep(.00045+.04*U(n)**3)
X=rep(r*np.cos(a))+N(n*k)*w;Y=rep(r*np.sin(a))+N(n*k)*w
Z=rep(N(n)*.012+.021*r*np.sin(a*2))+N(n*k)*w*.65
colors=np.array([[.18,.45,1],[1,.16,.19],[1,.65,.31],[.45,.7,1]])
rgb=colors[np.repeat(rng.choice(4,n,p=[.53,.045,.12,.305]),k)]*((1.13-rep(r))*(.055+U(n*k)**110*2.8))[:,None]
# central bar
r=.12*np.abs(N(146000))
gal=model('Galactic disk and bar',[np.r_[X,r*N(len(r))*1.5],np.r_[Y,r*N(len(r))*.64],np.r_[Z,r*N(len(r))*.45]],np.vstack([rgb,np.tile([.13,.06,.027],(len(r),1))]))
for i in range(38):
 o=gal.copy();s.collection.objects.link(o);objs.append(o)
 ang=i*2.4;R=1.04+U()*2.6
 o.location=(R*np.cos(ang),R*np.sin(ang),U()*8-1)
 o.rotation_euler=(U()*2,U()*2,ang);o.scale=(.15+U()*.32,)*3
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.lens=36
def key(o):
 for field in ['location','rotation_euler','scale']:o.keyframe_insert(field,frame=f)
def ease(t):
 t=np.clip(t,0,1);return t*t*(3-2*t)
for f in range(1,193):
 t=f/24
 plasma.scale=(.012+max(0,t-.34)**1.65*1.7,)*3;plasma.rotation_euler=(.36+t*.29,.15,-.6+t*.5);key(plasma)
 gal.rotation_euler=(.52,.03,.14*t);key(gal)
 if f<57:
  cam.location=(.14*t,-.15,1.65-.35*t)
  target=Vector((.03*t,0,0))
 else:
  travel=ease((t-2.25)/3.62);arc=ease((t-4.1)/2.25)
  cam.location=(1.45*np.sin(1.7*t)*(1-travel)+.62*np.sin(arc*3.5),-1.4+arc*1.34,8.9-7.28*travel-1.49*arc**5)
  target=Vector((0,0,0))
 cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
 key(cam)
s.frame_set(117)
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('cinema/Universe.blend'),compress=True)
with open('/tmp/space.bin','wb') as out:
 for o in objs[:2]:
  m=o.data;pts=np.empty(len(m.vertices)*3,'f');m.vertices.foreach_get('co',pts)
  col=np.empty_like(pts);m.attributes['Radiance'].data.foreach_get('vector',col)
  np.array([len(pts)//3],dtype='i').tofile(out)
  np.hstack([pts.reshape(-1,3),col.reshape(-1,3)]).astype('f').tofile(out)
 for f in range(1,193):
  s.frame_set(f)
  for o in objs:np.array(cam.matrix_world.inverted()@o.matrix_world,dtype='f')[:3].tofile(out)
