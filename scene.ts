import { compact, journey } from "./journey";
import { space } from "./space";
import * as T from "three";
import { gsap } from "gsap";
export function start(nodes: HTMLElement[], fail: () => void) {
  const canvas = document.querySelector("canvas")!,
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }),
    scene = new T.Scene(),
    camera = new T.PerspectiveCamera(45, 1, 0.025, 680),
    system = new T.Group(),
    V = T.Vector3,
    loader = new T.TextureLoader();
  scene.add(system);
  const tex = (name: string) => {
    const t = loader.load("/" + name, () => (dirty = true), undefined, fail);
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  let flight: gsap.core.Timeline | undefined,
    deadline = 0;
  let dirty = true,
    portrait = false,
    span = 100,
    angle = 0,
    clock = 0,
    last = 0,
    selected = -1,
    paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = { mix: 0, intro: paused ? 0 : 1 },
    sun = new T.PointLight(0xffdeb0, 5.7, 0, 0);
  system.add(sun, new T.AmbientLight(0x9bbcec, 0.36));
  scene.background = new T.Color(0x071227);
  const radii = [11.8, 1.42, 2.05, 2.49, 1.72, 5.7, 3.96, 2.55, 2.35, 1.18],
    dist = [0, 16, 24, 32, 40, 53, 68, 80, 88, 96];
  const sphere = new T.SphereGeometry(1, 80, 56);
  const planets = [
    "sun",
    "mercury",
    "venus_atmosphere",
    "earth_daymap",
    "mars",
    "jupiter",
    "saturn",
    "uranus",
    "neptune",
    "pluto",
  ].map((name, i) => {
    const map = tex(name + (i === 9 ? ".webp" : ".jpg"));
    const mesh = new T.Mesh(
      sphere,
      i
        ? new T.MeshStandardMaterial({
            map,
            bumpMap: map,
            bumpScale: i === 3 ? 0.025 : 0.07,
            roughness: 0.87,
          })
        : new T.MeshBasicMaterial({ map, color: new T.Color(3, 1.8, 0.85) }),
    );
    const group = new T.Group();
    group.scale.setScalar(radii[i]);
    group.add(mesh);
    system.add(group);
    if (i === 3) {
      const clouds = new T.Mesh(
        sphere,
        new T.MeshStandardMaterial({
          alphaMap: tex("earth_clouds.jpg"),
          transparent: true,
          opacity: 0.79,
          depthWrite: false,
        }),
      );
      clouds.scale.setScalar(1.005);
      mesh.add(clouds);
    }
    if (!i) {
      const flare = new T.Sprite(
        new T.SpriteMaterial({
          map: tex("halo.webp"),
          blending: T.AdditiveBlending,
          depthWrite: false,
        }),
      );
      flare.scale.set(6, 6, 1);
      group.add(flare);
    } else {
      const rim = new T.Mesh(
        sphere,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader:
            "varying float light;varying float mu;void main(){light=dot(normalize(mat3(modelMatrix)*normal),normalize(-modelMatrix[3].xyz+vec3(-49.,-7.,0.)));vec4 p=modelViewMatrix*vec4(position,1.);mu=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}",
          fragmentShader:
            "varying float light;varying float mu;uniform float ground;uniform vec3 tint;void main(){float delta=ground*ground-1.+mu*mu;float path=delta>0.?mu-sqrt(max(delta,0.)):2.*mu;float density=0.;for(int k=0;k<6;k++){float t=path*(float(k)+.5)/6.;float altitude=sqrt(1.+t*t-2.*t*mu)-ground; density+=exp(-altitude*3./(1.-ground));}float haze=1.-exp(-density*path*2.);gl_FragColor=vec4(tint,haze*(.13+.72*smoothstep(-.35,.6,light)));}",
          uniforms: {
            ground: { value: 1 / (i === 3 ? 1.029 : 1.012) },
            tint: {
              value: new T.Color([3, 7, 8].includes(i) ? 0x88cbff : 0xffbb77),
            },
          },
        }),
      );
      rim.scale.setScalar(i === 3 ? 1.029 : 1.012);
      group.add(rim);
      const pts = Array.from({ length: 401 }, (_, k) =>
        orbit(dist[i], (k * Math.PI) / 200),
      );
      system.add(
        new T.Line(
          new T.BufferGeometry().setFromPoints(pts),
          new T.LineBasicMaterial({
            color: 0xffc586,
            transparent: true,
            opacity: 0.22,
          }),
        ),
      );
    }
    if (i === 6) {
      const ring = new T.Group();
      ring.rotation.set(1.26, 0.12, -0.48, "ZXY");
      group.add(ring);
      const geo = new T.RingGeometry(1.19, 2.19, 192);
      const uv = geo.attributes.uv;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, k < 193 ? 0 : 1, 0.5);
      const rings = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({
          map: tex("ring.png"),
          color: 0xffdda0,
          side: T.DoubleSide,
          transparent: true,
          depthWrite: false,
          roughness: 0.93,
          emissive: 0x634422,
        }),
      );
      ring.add(rings);
    }
    return { mesh, group };
  });
  function orbit(d: number, a: number) {
    return new V(
      d * Math.cos(a),
      d * 0.29 * Math.sin(a),
      d * 0.957 * Math.sin(a),
    );
  }
  nodes.forEach((el, i) => {
    el.onpointerenter = el.onfocus = () => {
      if (!paused)
        gsap.to(planets[i].group.scale, {
          x: radii[i] * 1.07,
          y: radii[i] * 1.07,
          z: radii[i] * 1.07,
          duration: 0.3,
        });
    };
    el.onpointerleave = el.onblur = () =>
      gsap.to(planets[i].group.scale, {
        x: radii[i],
        y: radii[i],
        z: radii[i],
        duration: 0.3,
      });
  });
  const updateSpace = space(
    scene,
    planets[3].group,
    renderer.capabilities.maxTextureSize,
    tex,
  );
  const tour = { value: 0 };
  let destination = 0,
    dragY = 0;
  function move(delta: number) {
    if (compact.matches || document.body.classList.contains("open")) return;
    destination = T.MathUtils.clamp(destination + delta, -0.55, 1);
    gsap.to(tour, {
      value: destination,
      duration: paused ? 0 : 0.72,
      ease: "power3.out",
      overwrite: true,
      onUpdate: () => {
        dirty = true;
      },
    });
  }
  addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey) move(e.deltaY * (e.deltaMode ? 0.025 : 0.0012));
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "Home"].includes(e.key))
      move(
        e.key === "Home" ? -destination : e.key === "ArrowDown" ? 0.15 : -0.15,
      );
  });

  const belt = new T.Group();
  system.add(belt);
  belt.rotation.x = -1.277;
  const geo = new T.IcosahedronGeometry(1, 1);
  const vertex = geo.attributes.position;
  for (let k = 0; k < vertex.count; k++) {
    const v = new V().fromBufferAttribute(vertex, k);
    v.multiplyScalar(
      1 + 0.2 * Math.sin(v.x * 7 + v.y * 3) - 0.18 * Math.exp(-20 * (1 - v.z)),
    );
    vertex.setXYZ(k, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const rocks = new T.InstancedMesh(
    geo,
    new T.MeshStandardMaterial({
      map: tex("moon.jpg"),
      roughness: 0.96,
      flatShading: true,
    }),
    innerWidth < 800 ? 440 : 1450,
  );
  belt.add(rocks);
  for (let i = 0; i < rocks.count; i++) {
    const a = i * 2.4,
      d = 42 + Math.random() * 7,
      s = 0.045 + Math.random() ** 5 * 0.25;
    rocks.setMatrixAt(
      i,
      new T.Matrix4()
        .makeRotationX(i)
        .scale(new V(s, s * 0.63, s * 0.83))
        .setPosition(d * Math.cos(a), d * Math.sin(a), Math.sin(i) * 1.6),
    );
  }
  const feature = { zoom: 1 };
  let active = journey.index;
  function refresh() {
    dirty = true;
    if (active !== journey.index) {
      active = journey.index;
      feature.zoom = paused ? 1 : 1.45;
      gsap.to(feature, {
        zoom: 1,
        duration: paused ? 0 : 0.68,
        overwrite: true,
        ease: "power3.out",
        onUpdate: () => {
          dirty = true;
        },
      });
    }
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    portrait = compact.matches;
    span = portrait ? 96 : 104;
    camera.aspect = w / h;
    camera.fov =
      (360 / Math.PI) * Math.atan(span / 220 / (portrait ? 1 : w / h));
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 800 ? 1.35 : 1.65));
    renderer.setSize(w, h, false);
    system.rotation.z = portrait ? 0.12 : 0.067;
    system.position.set(-49, portrait ? -6 : (-0.095 * span * h) / w - 2, 0);
    dirty = true;
  }
  resize();
  addEventListener("resize", resize);
  let drag: number | undefined;
  canvas.onpointerdown = (e) => {
    drag = e.clientX;
    dragY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (!portrait && drag !== undefined) {
      move((dragY - e.clientY) * 0.002);
      dragY = e.clientY;
      angle += (e.clientX - drag) * 0.00022;
      angle = Math.max(-0.027, Math.min(0.027, angle));
      drag = e.clientX;
      dirty = true;
    }
  };
  canvas.onlostpointercapture = () => (drag = undefined);
  canvas.addEventListener("webglcontextlost", fail);
  let id = 0,
    frames = 0,
    startTime = performance.now();
  function draw(now: number) {
    id = requestAnimationFrame(draw);
    if (document.hidden || (paused && !dirty)) return;
    if (!paused && ++frames === 8 && now - startTime > 600)
      renderer.setPixelRatio(1);
    dirty = false;
    if (!paused) clock += Math.min(0.04, (now - last) / 1000);
    last = now;
    belt.rotation.z = clock * 0.012 + angle;
    planets.forEach(({ mesh, group }, i) => {
      group.visible =
        !portrait ||
        selected === 10 ||
        i === (selected >= 0 && state.mix ? selected : journey.index);
      if (i === 3) mesh.children[0].rotation.y = clock * 0.027;
      mesh.rotation.y = clock * 0.072 + i * 0.7;
      group.position.copy(
        orbit(
          dist[i],
          angle + 0.047 * Math.sin(clock * 0.012 * (11 - i) + i * 3.8),
        ),
      );
    });
    system.updateMatrixWorld();
    const m = state.mix,
      idx = selected === 10 ? 0 : Math.max(selected, 0),
      target = planets[idx].group.getWorldPosition(new V()),
      r = radii[idx];
    const travel = tour.value * 0.12;
    const wide = new V(
        (portrait ? -6 : -15) * travel,
        (portrait ? -13 : 9) * travel,
        110 + state.intro * 14 - 35 * travel,
      ),
      dir = new V(-0.48 + 0.16 * Math.sin(clock * 0.24), 0.16, 1).normalize();
    if (portrait) dir.set(0.12, -0.4, 1).normalize();
    const close = target
      .clone()
      .addScaledVector(
        dir,
        ((r * (portrait ? 11.6 : 4.7)) /
          Math.tan((camera.fov * Math.PI) / 360)) *
          0.51,
      );
    const aim = target
      .clone()
      .add(portrait ? new V(0, -r * 4.34, 0) : new V(r * 1.78, 0, r * 0.7));
    if (selected === 10) {
      const path = (a: number) =>
        belt.localToWorld(new V(44 * Math.cos(a), 44 * Math.sin(a), 0.3));
      const phase = clock * 0.033;
      close.copy(path(phase));
      aim.copy(path(phase + 0.32));
    }
    const center = new V(-12 * travel, 0, 0);
    if (portrait) {
      const world = planets[journey.index].group.getWorldPosition(new V());
      const desired = Math.min(
        innerWidth *
          (journey.index === 6 ? 0.195 : journey.index === 3 ? 0.267 : 0.318),
        innerHeight * (journey.index === 6 ? 0.134 : 0.174),
      );
      const radius = radii[journey.index];
      const distance =
        radius *
        Math.hypot(
          1,
          innerHeight / (2 * desired * Math.tan((camera.fov * Math.PI) / 360)),
        ) *
        feature.zoom;
      wide
        .copy(world)
        .addScaledVector(new V(-0.43, 0.075, 1).normalize(), distance);
      center.copy(world);
      camera.setViewOffset(
        innerWidth,
        innerHeight,
        0,
        -innerHeight * 0.035,
        innerWidth,
        innerHeight,
      );
    } else if (camera.view?.enabled) camera.clearViewOffset();
    belt.visible = !portrait || selected === 10;
    camera.position.copy(wide).lerp(close, m);
    camera.lookAt(center.lerp(aim, m));
    for (const obj of system.children)
      if (obj instanceof T.Line)
        obj.material.opacity = portrait ? 0 : 0.17 * (1 - m);
    updateSpace(clock, travel, camera, portrait);
    camera.updateMatrixWorld();

    if (m === 0 && !portrait)
      planets.forEach(({ group }, i) => {
        let p = group.getWorldPosition(new V()).project(camera),
          el = nodes[i],
          scale =
            innerHeight /
            2 /
            Math.tan((camera.fov * Math.PI) / 360) /
            -group
              .getWorldPosition(new V())
              .applyMatrix4(camera.matrixWorldInverse).z;
        const dy =
          innerHeight *
          ((i === 0 ? 0.806 : i % 2 === 0 ? 0.76 : 0.402) - (1 - p.y) * 0.5);
        el.style.setProperty("--dy", dy + "px");
        el.style.setProperty(
          "--lead",
          Math.max(0, Math.abs(dy) - radii[i] * scale - 24) + "px",
        );
        el.style.left = (p.x + 1) * 50 + "%";
        el.style.top = (1 - p.y) * 50 + "%";
        el.style.setProperty("--r", radii[i] * scale + "px");
      });
    renderer.render(scene, camera);
  }
  draw(performance.now());
  gsap.to(state, { intro: 0, duration: 1.7, ease: "power3.out" });
  addEventListener("pagehide", (e) => {
    if (e.persisted) return;
    cancelAnimationFrame(id);
    scene.traverse((o: any) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    renderer.dispose();
  });
  return {
    refresh,
    pause(v: boolean) {
      paused = v;
      dirty = true;
      if (v) gsap.getTweensOf(state).forEach((t) => t.progress(1));
    },
    go(i: number, done: () => void) {
      flight?.kill();
      clearTimeout(deadline);
      gsap.killTweensOf(state);
      state.intro = 0;
      const t = gsap.timeline({
          onUpdate: () => {
            dirty = true;
          },
          onComplete: done,
        }),
        duration = paused
          ? 0
          : innerWidth < 650
            ? 0.52
            : innerWidth < 1100
              ? 0.82
              : 1.35;
      if (selected !== i && state.mix)
        t.to(state, {
          mix: 0,
          duration: duration * 0.72,
          ease: "power2.inOut",
        });
      t.call(() => {
        selected = i;
        dirty = true;
      });
      if (i >= 0) t.to(state, { mix: 1, duration, ease: "power2.inOut" });
      flight = t;
      if (duration)
        deadline = window.setTimeout(
          () => {
            if (t.progress() < 1) t.progress(1);
          },
          t.duration() * 1000 + 180,
        );
    },
  };
}
