import * as T from "three";
export function events(
  scene: T.Scene,
  stone: T.BufferGeometry,
  material: T.Material,
) {
  const sky = new T.Group();
  scene.add(sky);
  // Angular offsets follow the seven principal stars of the Big Dipper.
  const dipper = [
    [0, 0],
    [2, -5],
    [7, -6],
    [9, -2],
    [14, -1],
    [18, 2],
    [23, 1],
  ];
  const geometry = new T.BufferGeometry().setFromPoints(
    dipper.map(([x, y]) => new T.Vector3(x - 81, 41 + y, -205)),
  );
  const shader = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=5.;}",
    fragmentShader:
      "void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.78,.88,1.,exp(-d*d*23.));}",
  });
  sky.add(new T.Points(geometry, shader));
  for (let j = 0; j < 2; j++) {
    const points = [];
    for (let i = 0; i < 6500; i++) {
      const r = Math.random() ** 1.35 * (j ? 4 : 9),
        a = (i % 2) * Math.PI + r * 0.65 + Math.random() * 0.86;
      const x = r * Math.cos(a),
        y = r * Math.sin(a) * 0.34 + (Math.random() - 0.5) * 0.9;
      points.push(
        new T.Vector3(
          (j ? -63 : 56) + x * 0.9 - y * 0.42,
          (j ? -26 : 30) + x * 0.42 + y * 0.9,
          -175,
        ),
      );
    }
    const mat = shader.clone();
    mat.vertexShader = mat.vertexShader.replace("5.;", "1.6;");
    mat.fragmentShader = mat.fragmentShader.replace(
      ".78,.88,1.,exp",
      "1.,.85,.69,.16*exp",
    );
    sky.add(new T.Points(new T.BufferGeometry().setFromPoints(points), mat));
  }
  const flare = new T.Mesh(
    new T.PlaneGeometry(23, 23),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader:
        "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying vec2 v;void main(){vec2 p=abs(v-.5);float d=length(p);float a=exp(-d*22.)+.65*exp(-min(p.x,p.y)*360.-d*9.);gl_FragColor=vec4(.7,.87,1.,a);}",
    }),
  );
  flare.position.set(69, 23, -196);
  sky.add(flare);
  const streak = new T.Mesh(
    new T.PlaneGeometry(15, 0.18),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { alpha: { value: 0 } },
      vertexShader: flare.material.vertexShader,
      fragmentShader:
        "varying vec2 v;uniform float alpha;void main(){gl_FragColor=vec4(.8,.9,1.,alpha*v.x*v.x);}",
    }),
  );
  streak.rotation.z = -0.37;
  sky.add(streak);
  const fragments = Array.from({ length: 15 }, () => {
    const f = new T.Mesh(stone, material);
    scene.add(f);
    return f;
  });
  return (t: number, c: T.Camera, overview: boolean) => {
    sky.position.copy(c.position);
    sky.visible = overview;
    const phase = (t + 9) % 23;
    streak.visible = phase < 1;
    streak.position.set(-76 + phase * 46, 38 - phase * 18, -179);
    streak.material.uniforms.alpha.value = Math.sin(Math.PI * phase);
    const a = ((t + 27) % 63) - 45;
    fragments.forEach((o, i) => {
      o.visible = overview && (i < 2 ? a >= -6 && a < 0 : a >= 0 && a < 6);
      if (!o.visible) return;
      const size = i < 2 ? 0.72 : (0.1 + (i % 4) * 0.055) * (1 - a / 6);
      o.scale.set(size, size * 0.69, size * 0.86);
      const dx =
        i < 2 ? (i ? 1 : -1) * (0.55 - a * 1.65) : Math.sin(i * 9) * a * 2.1;
      o.position.set(
        19 + dx,
        -16 + (i < 2 ? dx * 0.17 : Math.cos(i * 9) * a * 1.5),
        -27 + i * 0.08 + a * 0.15,
      );
      o.rotation.set(t * 0.6, i + t * 0.4, i);
    });
  };
}
