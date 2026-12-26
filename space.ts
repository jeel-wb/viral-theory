import * as T from "three";
export function space(
  scene: T.Scene,
  earth: T.Group,
  maxTextureSize: number,
  tex: (s: string) => T.Texture,
) {
  const galaxy = tex(
    maxTextureSize >= 8192 ? "milky8.jpg" : "stars_milky_way.jpg",
  );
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
 float cloud=exp(-abs(coord.y-.5)*21.);
 vec3 c=vec3(.009,.014,.038)+g*vec3(1.93,1.99,2.11)+cloud*vec3(.011,.018,.027);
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
  for (let i = 0; i < (innerWidth < 740 ? 5400 : 15500); i++) {
    const d = 35 + Math.random() * 220;
    positions.push(
      (Math.random() - 0.5) * d * 1.8,
      (Math.random() - 0.5) * d * 1.45,
      110 - d,
    );
    const color = new T.Color([0xffdfa3, 0xf9f6ff, 0xa3d9ff, 0xffffff][i % 4]);
    colors.push(color.r, color.g, color.b);
    sizes.push(1.05 + Math.random() ** 7 * 1.9 + (i % 89 === 0 ? 8 : 0));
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
  const galaxies = new T.Group();
  scene.add(galaxies);
  const spirals = [
    [-0.325, 0.126, 0.051, -0.32],
    [0.295, 0.14, 0.036, 0.45],
    [0.21, -0.165, 0.063, -0.48],
    [-0.19, -0.132, 0.024, 0.7],
    [0.025, 0.19, 0.022, 0.08],
  ];
  const spiralMaterial = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexColors: true,
    vertexShader:
      "varying vec3 v;void main(){v=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=2.;}",
    fragmentShader:
      "varying vec3 v;void main(){vec2 q=gl_PointCoord-.5;gl_FragColor=vec4(v,exp(-15.*dot(q,q))*.115);}",
  });
  for (const [x, y, r, tilt] of spirals) {
    const arms = x < 0 ? 2 : 3;
    const amount = Math.round(
      (innerWidth < 740 ? 3400 : 10200) * Math.pow(r / 0.05, 1.5),
    );
    const points = [],
      tints = [];
    for (let j = 0; j < amount; j++) {
      const radius = Math.random() ** 1.26;
      const a =
        radius * (x < 0 ? 4.2 : 5.6) +
        ((j % arms) * 2 * Math.PI) / arms +
        Math.random() * (j % 4 === 0 ? 6 : 1.53) +
        Math.random() * 0.46;
      points.push(
        radius * Math.cos(a),
        radius * Math.sin(a) * (0.42 + tilt * 0.4),
        (Math.random() - 0.5) * 0.035,
      );
      tints.push(
        (0.84 - radius * 0.5) * (1 - radius * 0.75),
        (0.66 - radius * 0.21) * (1 - radius * 0.6),
        (0.43 + radius * 0.28) * (1 - radius * 0.6),
      );
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geom.setAttribute("color", new T.Float32BufferAttribute(tints, 3));
    const group = new T.Points(geom, spiralMaterial);
    group.position.set(x * 190, y * 190, -190);
    group.scale.setScalar(r * 190);
    group.rotation.z = tilt;
    galaxies.add(group);
  }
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
  const stone = new T.IcosahedronGeometry(1, 2);
  const pos = stone.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(pos, i);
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
    color: 0xbda690,
    roughness: 1,
    flatShading: true,
  });
  for (let i = 0; i < 54; i++) {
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
  return (
    clock: number,
    travel: number,
    camera: T.Camera,
    portrait: boolean,
    isolated: boolean,
  ) => {
    sat.visible = moon.visible = debris.visible = !isolated;
    sky.position.copy(camera.position);
    galaxies.position.copy(camera.position);
    galaxies.rotation.z = portrait ? 1.28 : 0;
    galaxies.rotation.y = 0.035 * travel + Math.sin(clock * 0.017) * 0.026;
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
