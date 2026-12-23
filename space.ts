import { events } from "./events";
import * as T from "three";
export function space(
  scene: T.Scene,
  earth: T.Group,
  texSize: number,
  tex: (s: string) => T.Texture,
) {
  const galaxy = tex(texSize >= 8192 ? "milky8.jpg" : "stars_milky_way.jpg");
  const sky = new T.Mesh(
    new T.SphereGeometry(490, 96, 64),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { galaxy: { value: galaxy } },
      vertexShader:
        "varying vec2 coord;void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec2 coord;uniform sampler2D galaxy;
 void main(){
 vec3 g=pow(texture2D(galaxy,coord).rgb,vec3(.52));
 
 vec3 c=vec3(.009,.016,.037)+g*vec3(1.65,1.59,1.56);
 gl_FragColor=vec4(c/(1.+.65*c),1.);}`,
    }),
  );
  sky.rotation.order = "ZXY";
  scene.add(sky);
  const dust = new T.Group();
  scene.add(dust);
  const field = new T.BufferGeometry(),
    positions = [],
    colors = [],
    sizes = [];
  for (let i = 0; i < (innerWidth < 800 ? 5200 : 16500); i++) {
    const d = 35 + Math.random() * 220;
    positions.push(
      (Math.random() - 0.5) * d * 1.8,
      (Math.random() - 0.5) * d * 1.45,
      110 - d,
    );
    const color = new T.Color([0xffdfa3, 0xf9f6ff, 0xa3d9ff, 0xffffff][i % 4]);
    colors.push(color.r, color.g, color.b);
    sizes.push(1.05 + Math.random() ** 7 * 1.6 + (i % 89 === 0 ? 8 : 0));
  }
  field.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  field.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  field.setAttribute("size", new T.Float32BufferAttribute(sizes, 1));
  const time = { value: 0 };
  dust.add(
    new T.Points(
      field,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        vertexColors: true,
        uniforms: { time },
        vertexShader: `attribute float size; varying vec3 tint;uniform float time;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 gl_PointSize=size*clamp(130./max(1.,-p.z),.65,1.45);
 tint=color*(.65+.23*sin(time*1.6+position.x))*smoothstep(5.,35.,-p.z);}`,
        fragmentShader: `varying vec3 tint;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;float r=length(q);if(r>1.)discard;float a=exp(-r*r*7.)+.36*exp(-min(q.x,q.y)*28.)*(1.-smoothstep(.0,1.,r));gl_FragColor=vec4(tint,a);}`,
      }),
    ),
  );
  const moonMap = tex("moon.jpg");
  const moon = new T.Mesh(
    new T.SphereGeometry(0.225, 48, 32),
    new T.MeshStandardMaterial({
      map: moonMap,
      bumpMap: moonMap,
      bumpScale: 0.012,
    }),
  );
  const sat = new T.Group();
  earth.add(moon, sat);
  function box(
    w: number,
    h: number,
    d: number,
    color: number,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const part = new T.Mesh(
      new T.BoxGeometry(w, h, d),
      new T.MeshStandardMaterial({ color, metalness: 0.28, roughness: 0.44 }),
    );
    part.position.set(x, y, z);
    sat.add(part);
  }
  box(0.137, 0.17, 0.13, 0xffc363);
  box(0.74, 0.015, 0.018, 0xffffff);
  for (const side of [-1, 1]) {
    box(0.25, 0.133, 0.012, 0x8bacc8, side * 0.244);
    for (let j = 0; j < 5; j++)
      box(0.044, 0.119, 0.014, 0x255ba7, side * (0.146 + j * 0.049));
  }
  const dish = new T.Mesh(
    new T.SphereGeometry(0.083, 20, 12, 0, Math.PI * 2, 0, 1.25),
    new T.MeshStandardMaterial({ color: 0xe5eeff, side: T.DoubleSide }),
  );
  dish.scale.y = 0.49;
  dish.position.y = -0.13;
  sat.add(dish);
  const debris = new T.Group();
  scene.add(debris);
  const stone = new T.IcosahedronGeometry(1, 5);
  const pos = stone.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(pos, i);
    for (const center of [
      [0.8, 0.6, 0],
      [-0.6, 0, 0.8],
      [0, -0.8, -0.6],
    ]) {
      const distance = v.distanceTo(new T.Vector3(...center));
      v.multiplyScalar(
        1 -
          0.15 * Math.exp(-distance * distance * 38) +
          0.054 * Math.exp(-((distance - 0.23) ** 2) * 290),
      );
    }
    v.multiplyScalar(
      1 +
        0.17 * Math.sin(6 * v.x + v.z) * Math.cos(v.y * 7) +
        0.07 * Math.cos(v.z * 18 + v.x * 5),
    );
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  stone.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    map: moonMap,
    bumpMap: moonMap,
    bumpScale: 0.24,
    color: 0xbda690,
    roughness: 1,
    flatShading: true,
  });
  for (let i = 0; i < (innerWidth < 800 ? 6 : 17); i++) {
    const rock = new T.Mesh(stone, material),
      z = 28 + Math.random() * 43;
    const k = (110 - z) / 110;
    rock.position.set(
      (Math.random() - 0.5) * 102 * k,
      (i % 2 ? 1 : -1) * (12 + Math.random() * 17) * k,
      z,
    );
    const s = (i % 9 === 0 ? 1.24 : 0.15 + Math.random() * 0.51) * k;
    rock.scale.set(s, s * 0.64, s * 0.78);
    rock.rotation.set(i, i * 5, 2 * i);
    debris.add(rock);
  }
  const effects = events(scene, stone, material);
  return (
    clock: number,
    travel: number,
    camera: T.Camera,
    portrait: boolean,
  ) => {
    effects(clock, camera, !portrait);
    debris.visible = !portrait;
    sky.position.copy(camera.position);
    sky.rotation.set(
      0.13 + travel * 0.075,
      1.58 + clock * 0.0008 + travel * 0.14,
      portrait ? -0.77 : -0.27,
      "ZXY",
    );
    time.value = clock;
    dust.rotation.z = clock * 0.0009;
    debris.rotation.z = Math.sin(clock * 0.035) * 0.095 + travel * 0.13;
    debris.children.forEach((r, i) => {
      r.rotation.x = i + clock * 0.12;
      r.rotation.y = i * 5 + clock * 0.09;
    });
    const a = clock * 0.16 + 3.39,
      b = clock * 0.41 + 0.64;
    moon.position.set(
      1.46 * Math.cos(a),
      1.1 * Math.sin(a) - 0.39 * Math.cos(a),
      1.5 * Math.sin(a),
    );
    moon.rotation.y = a;
    sat.position.set(
      1.48 * Math.cos(b),
      0.92 * Math.sin(b) + 0.39 * Math.cos(b),
      1.21 * Math.sin(b),
    );
    sat.rotation.set(0.25, b * 0.43, -0.49 + b * 0.38);
  };
}
