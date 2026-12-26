import bpy as b,math,os,mathutils
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=4
s.cycles.max_bounces=2
s.cycles.use_denoising=False
s.render.resolution_x=s.render.resolution_y=820
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.fps=24
s.frame_end=42
s.view_settings.view_transform='Standard'
s.world=b.data.worlds.new('Studio')
s.world.color=(.16,.16,.2)
b.ops.object.camera_add(location=(0,0,10))
s.camera=b.context.object
s.camera.data.lens=55
b.ops.object.empty_add()
rig=b.context.object
def mat(name,c,m,e):
 a=b.data.materials.new(name);a.use_nodes=True
 p=a.node_tree.nodes.get('Principled BSDF').inputs
 p['Base Color'].default_value=(*c,1);p['Metallic'].default_value=m;p['Roughness'].default_value=.24
 p['Emission Color'].default_value=(*c,1);p['Emission Strength'].default_value=e
 return a
red=mat('Ruby lacquer',(1,.002,.009),.68,.55)
white=mat('Platinum',(.88,.91,1),.45,.91)
def make(c,x,y):
 o=b.data.objects.new(c.name,c);s.collection.objects.link(o);o.parent=rig;o.location=((x-665)/115,(450-y)/115,0);return o
for pts in [[(389,198),(456,198),(574,402),(659,255),(560,255),(568,242),(584,242),(569,216),(546,255),(529,255),(561,198),(760,198),(574,520)],[(782,198),(942,198),(909,255),(817,255),(619,597),(585,539)]]:
 c=b.data.curves.new('TVT','CURVE');c.dimensions='2D';c.fill_mode='BOTH'
 p=c.splines.new('POLY');p.points.add(len(pts)-1)
 for q,(x,y) in zip(p.points,pts):q.co=((x-665)/115,(450-y)/115,0,1)
 p.use_cyclic_u=True;c.extrude=.136;c.bevel_depth=.017;c.bevel_resolution=4;c.materials.append(red);make(c,665,450)
for title,x,y,w in [('ADARSH TIWARI VENTURES',751,166,311),('THE VIRAL THEORY',665,660,615),('WHERE AMBITIONS BECOME REALITY',665,726,629)]:
 c=b.data.curves.new(title,'FONT');c.body=title;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.024;c.bevel_depth=.002
 if y>200:c.font=b.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
 c.materials.append(white);o=make(c,x,y);b.context.view_layer.update();o.scale=(w/115/o.dimensions.x,)*3
for x,y,p in [(-4,4,360),(3,-2,210),(0,2,430)]:
 b.ops.object.light_add(type='AREA',location=(x,y,4));l=b.context.object;l.data.energy=p;l.data.shape='RECTANGLE';l.data.size=.6;l.data.size_y=6
 for i in [1,14,29,42]:
  l.location.x=x+((i-20)*.38 if x==0 else 0);l.rotation_euler=(-l.location).to_track_quat('-Z','Y').to_euler()
  for k in ['location','rotation_euler']:l.keyframe_insert(k,frame=i)
for i in range(1,43):
 t=max(0,1-(i-1)/26)**3;rig.rotation_euler=(.28*t,-1.39*t,-.16*t);rig.location.z=3.3*t
 for k in ['rotation_euler','location']:rig.keyframe_insert(k,frame=i)
s.render.filepath='/tmp/vlogo/'
b.ops.wm.save_as_mainfile(filepath=os.path.abspath('cinema/Identity.blend'))
b.ops.render.render(animation=True)
