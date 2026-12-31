let release = () => {},
  repaint = () => {};
function draw() {
  let canvas = $("#person"),
    art = $(".art"),
    T = window.THREE,
    gl;
  try {
    gl = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    art.classList.add("flat");
    return;
  }
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 40),
    V = T.Vector3,
    pi = Math.PI,
    sin = Math.sin,
    cos = Math.cos;
  cam.position.z = 9;
  function group(parent, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  let root = group(scene),
    head = group(root, 0, 0.364, 0),
    body = group(root, 0, 0, 0);
  function material(color, roughness = 0.76) {
    return new T.MeshStandardMaterial({ color, roughness });
  }
  const hair = material(0x272329, 0.86),
    skin = material(0xffbd8c),
    blue = material(0x193fc9),
    shade = material(0x112da1),
    rim = material(0x132141, 0.43),
    eye = material(0x221719),
    lip = material(0x622812),
    cream = material(0xfffaf3);
  function mesh(p, g, m, x = 0, y = 0, z = 0) {
    let o = new T.Mesh(g, m);
    o.position.set(x, y, z);
    p.add(o);
    return o;
  }
  const unit = new T.SphereGeometry(1, 48, 32);
  function ball(p, m, x, y, z, a, b = a, c = a) {
    let o = mesh(p, unit, m, x, y, z);
    o.scale.set(a, b, c);
    return o;
  }
  function tube(p, m, pts, r) {
    let path = new T.CatmullRomCurve3(pts.map((q) => new V(...q)));
    mesh(p, new T.TubeGeometry(path, 28, r, 10, false), m);
    for (let q of [pts[0], pts.at(-1)]) ball(p, m, ...q, r);
  }
  function tint(g, m, fn) {
    let a = g.attributes.position,
      c = [];
    for (let i = 0; i < a.count; i++)
      c.push(...fn(a.getX(i), a.getY(i), a.getZ(i)));
    g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
    m = m.clone();
    m.vertexColors = true;
    return m;
  }
  let skull = new T.SphereGeometry(1, 120, 88),
    P = skull.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i),
      y = P.getY(i),
      z = P.getZ(i),
      w = 1 + 0.08 * Math.exp(-((y + 0.52) ** 2) / 0.058);
    P.setXYZ(
      i,
      x * 0.974 * w,
      y * (1.055 + 0.11 * Math.min(y, 0)),
      z * (0.94 + 0.03 * w),
    );
  }
  skull.computeVertexNormals();
  mesh(
    head,
    skull,
    tint(skull, skin, (x, y, z) => {
      let q = Math.abs(x),
        blush = Math.exp(
          -(((q - 0.61) / 0.23) ** 2 + ((y + 0.32) / 0.16) ** 2),
        ),
        ao =
          0.24 *
            Math.exp(-(((q - 0.4) / 0.35) ** 2 + ((y - 0.48) / 0.19) ** 2)) +
          0.14 *
            Math.exp(-((Math.hypot(q - 0.4, y + 0.045) - 0.317) ** 2) / 0.002) +
          0.2 * Math.exp(-((x / 0.12) ** 2 + ((y + 0.23) / 0.08) ** 2));
      return [1 - ao, 1 - 0.34 * blush - ao, 1 - 0.26 * blush - ao];
    }),
  );
  ball(head, material(0xffae78), 0, -0.15, 0.968, 0.103, 0.092, 0.096);
  let eyes = [],
    brows = [];
  for (let s of [-1, 1]) {
    ball(head, skin, s * 0.955, -0.12, 0.02, 0.209, 0.249, 0.158);
    ball(
      head,
      material(0xf09867),
      s * 1.016,
      -0.122,
      0.145,
      0.092,
      0.119,
      0.028,
    );
    let e = group(head, s * 0.388, 0.014, 0.915);
    ball(e, eye, 0, 0, 0, 0.073, 0.106, 0.036);
    e.rotation.y = s * 0.4;
    eyes.push(e);
    let ring = mesh(
      head,
      new T.TorusGeometry(0.322, 0.019, 12, 86),
      rim,
      s * 0.399,
      0,
      0.982,
    );
    ring.rotation.y = s * 0.12;
    tube(
      head,
      rim,
      [
        [s * 0.713, 0.069, 0.94],
        [s * 0.807, 0.08, 0.78],
        [s * 0.973, 0.058, 0.22],
        [s * 0.987, 0.022, 0.01],
      ],
      0.021,
    );
    let br = group(head);
    tube(
      br,
      hair,
      [
        [s * 0.294, 0.403, 0.877],
        [s * 0.416, 0.435, 0.84],
        [s * 0.54, 0.397, 0.79],
      ],
      0.034,
    );
    brows.push(br);
  }
  tube(
    head,
    rim,
    [
      [-0.078, 0.055, 1.022],
      [0, 0.085, 1.04],
      [0.078, 0.055, 1.022],
    ],
    0.018,
  );
  let smile = group(head, 0, -0.452, 0.89);
  tube(
    smile,
    lip,
    [
      [-0.207, 0.057, -0.001],
      [-0.123, 0.012, 0.001],
      [0, 0, 0.007],
      [0.128, 0.018, 0.002],
      [0.211, 0.064, -0.002],
    ],
    0.015,
  );
  ball(head, hair, 0, 0.275, -0.22, 1.06, 1.06, 0.97);
  function tuft(list) {
    let path = new T.CatmullRomCurve3(list.map((q) => new V(...q.slice(0, 3)))),
      rad = new T.CatmullRomCurve3(list.map((q, i) => new V(i, q[3], q[4]))),
      pos = [],
      idx = [],
      n = 40,
      m = 36;
    for (let i = 0; i <= n; i++) {
      let f = i / n,
        d = path.getPoint(f),
        a = path.getTangent(f),
        u = new V(-a.y, a.x, 0).normalize(),
        v = a.clone().cross(u),
        r = rad.getPoint(f);
      for (let j = 0; j < m; j++) {
        let k = i * m + j,
          l = i * m + ((j + 1) % m),
          q = (2 * pi * j) / m;
        pos.push(
          ...d
            .clone()
            .addScaledVector(u, r.y * cos(q))
            .addScaledVector(v, r.z * sin(q))
            .toArray(),
        );
        if (i < n) idx.push(k, l, k + m, l, l + m, k + m);
      }
    }
    let g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    mesh(head, g, hair);
  }
  for (let s of [-1, 1])
    tuft([
      [s * 0.55, 1, 0.14, 0.01, 0.01],
      [s * 0.815, 0.746, 0.14, 0.245, 0.48],
      [s * 0.913, 0.386, 0.14, 0.164, 0.415],
      [s * 0.883, -0.018, 0.334, 0.015, 0.02],
    ]);
  tuft([
    [-0.72, 0.62, 0.24, 0.02, 0.02],
    [-0.54, 1.08, 0.245, 0.25, 0.45],
    [-0.287, 1.345, 0.185, 0.12, 0.24],
    [-0.03, 1.46, 0.19, 0.009, 0.012],
  ]);
  tuft([
    [-0.67, 0.77, 0.27, 0.03, 0.04],
    [-0.29, 1.08, 0.35, 0.305, 0.48],
    [0.3, 1.11, 0.31, 0.28, 0.47],
    [0.8, 0.75, 0.26, 0.1, 0.18],
    [0.93, 0.52, 0.25, 0.01, 0.012],
  ]);
  tuft([
    [-0.18, 0.96, 0.5, 0.03, 0.05],
    [-0.52, 0.8, 0.58, 0.255, 0.365],
    [-0.806, 0.47, 0.519, 0.164, 0.254],
    [-0.89, 0.147, 0.456, 0.016, 0.016],
  ]);
  tuft([
    [-0.53, 0.81, 0.52, 0.04, 0.056],
    [-0.18, 0.954, 0.65, 0.321, 0.373],
    [0.39, 0.77, 0.665, 0.237, 0.31],
    [0.786, 0.58, 0.552, 0.122, 0.186],
    [0.985, 0.57, 0.4, 0.015, 0.016],
  ]);
  tuft([
    [-0.6, 0.86, 0.48, 0.012, 0.015],
    [-0.19, 1.096, 0.634, 0.246, 0.335],
    [0.32, 1.067, 0.634, 0.318, 0.345],
    [0.766, 1.058, 0.439, 0.184, 0.28],
    [0.984, 1.263, 0.28, 0.014, 0.014],
  ]);
  tuft([
    [-0.41, 0.87, 0.705, 0.02, 0.032],
    [-0.22, 0.822, 0.832, 0.151, 0.146],
    [0.015, 0.588, 0.862, 0.108, 0.115],
    [0.126, 0.394, 0.899, 0.012, 0.016],
  ]);
  body.rotation.y = -0.13;
  ball(body, material(0xf4a678), 0, -0.691, 0, 0.295, 0.45, 0.306);
  let path = new T.CatmullRomCurve3(
    [
      [0, -0.84],
      [0.41, -0.847],
      [0.687, -0.93],
      [1.04, -1.13],
      [1.32, -1.54],
      [1.34, -1.795],
      [1.23, -1.89],
      [1.08, -1.947],
      [0.54, -2.054],
      [0, -2.08],
    ]
      .reverse()
      .map(([x, y]) => new V(x, y, 0)),
  );
  let shirt = new T.LatheGeometry(
    path.getPoints(55).map((q) => new T.Vector2(q.x, q.y)),
    84,
  );
  mesh(
    body,
    shirt,
    tint(shirt, blue, (x, y, z) => {
      let k =
        1 -
        0.48 * Math.exp(-((y + 0.87) ** 2 + x * x * 0.4) / 0.107) -
        0.19 * Math.exp(-(((x - 0.47) ** 2 + (y + 1.484) ** 2) / 0.03));
      return [k, k, k];
    }),
  ).scale.z = 0.53;
  let collar = mesh(
    body,
    new T.TorusGeometry(0.401, 0.092, 24, 76),
    blue,
    0,
    -0.89,
    0,
  );
  collar.rotation.x = pi * 0.58;
  let pin = group(body, 0.481, -1.475, 0.656);
  pin.rotation.set(-0.19, 0.215, -0.26);
  ball(pin, cream, 0, 0, 0, 0.152, 0.125, 0.046);
  ball(pin, cream, -0.095, -0.02, 0, 0.078, 0.081, 0.041);
  ball(pin, cream, 0.066, -0.058, 0.003, 0.094, 0.079, 0.036);
  ball(pin, material(0xffad00), 0.012, -0.008, 0.042, 0.067, 0.063, 0.041);
  scene.add(new T.HemisphereLight(0xfffaff, 0xffe9db, 1.89));
  function light(color, intensity, x, y, z) {
    let l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xfff0e0, 1.83, -4, 6, 5);
  light(0xe3eeff, 0.82, 5, 1, 3);
  light(0xffeade, 2.2, 1, 3, -4);
  let ax = 0,
    ay = 0,
    dx = 0,
    dy = 0,
    start = null,
    last = 0,
    tap = -1e5,
    visible = true,
    done = false,
    looked = false;
  function fit() {
    let w = canvas.clientWidth,
      h = canvas.clientHeight,
      s = Math.max(2.23, (1.65 * h) / w);
    gl.setPixelRatio(Math.min(devicePixelRatio, 1.6, 840 / Math.max(w, h)));
    gl.setSize(w, h, false);
    cam.left = (-s * w) / h;
    cam.right = -cam.left;
    cam.top = s;
    cam.bottom = -s;
    cam.updateProjectionMatrix();
    paint(performance.now(), true);
  }
  function paint(ms, force = false) {
    if (done) return;
    let now = ms * 0.001,
      age = now - tap,
      active = age < 0.69;
    if (
      !force &&
      (!visible ||
        document.hidden ||
        dlg.open ||
        ms - last <
          (active ||
          Math.abs(dx - ax) + Math.abs(dy - ay) > 0.008 ||
          Math.abs((now % 4.3) - 3.6) < 0.16
            ? 31
            : 80) ||
        (paused && !active))
    )
      return;
    last = ms;
    let ease = paused ? 1 : 0.145;
    ax += (dx - ax) * ease;
    ay += (dy - ay) * ease;
    let beat = paused ? 0 : Math.sin(now * 1.92),
      nod = active
        ? age < 0.22
          ? 0.5 - 0.5 * cos((pi * age) / 0.22)
          : 0.5 + 0.5 * cos((pi * (age - 0.22)) / 0.47)
        : 0;
    root.position.y = 0.071 + beat * 0.012;
    head.rotation.order = "YXZ";
    head.rotation.set(
      -0.015 + ay * 0.23 + nod * 0.125,
      (looked ? -0.085 : -0.23) + ax * 0.52,
      -0.058 + 0.03 * ax + beat * 0.012,
    );
    let blink = paused ? 0 : Math.max(0, 1 - Math.abs((now % 4.3) - 3.6) * 9);
    for (let [i, e] of eyes.entries()) {
      e.scale.y = Math.max(
        0.065,
        1 -
          Math.max(
            blink,
            active ? Math.max(0, 1 - Math.abs(age - 0.142) / 0.085) : 0,
          ),
      );
      e.position.x = (i ? 1 : -1) * 0.388 + ax * 0.035;
      e.position.y = 0.014 - ay * 0.033;
      e.position.z = 0.915 - ax * 0.015 * (i ? 1 : -1);
      brows[i].position.y = nod * 0.009;
    }
    gl.render(scene, cam);
  }
  function loop(ms) {
    if (done) return;
    paint(ms);
    if (!paused && visible && !document.hidden && !dlg.open)
      frame = requestAnimationFrame(loop);
  }
  function wake() {
    cancelAnimationFrame(frame);
    paint(performance.now(), true);
    if (!paused && visible && !document.hidden && !dlg.open)
      frame = requestAnimationFrame(loop);
  }
  function move(e) {
    if (paused || !visible || (!start && e.pointerType === "touch")) return;
    let r = canvas.getBoundingClientRect(),
      cl = (x) => Math.max(-1, Math.min(x, 1));
    looked = true;
    dx = cl(
      ((e.clientX - r.left - r.width * 0.5) / r.width) * (start ? 3 : 1.35),
    );
    dy = cl(((e.clientY - r.top - r.height * 0.38) / r.height) * 1.7);
  }
  function reset() {
    dx = dy = 0;
    looked = false;
    start = null;
  }
  function greet() {
    if (!paused && performance.now() * 0.001 - tap > 0.7)
      tap = performance.now() * 0.001;
  }
  canvas.onpointerdown = (e) => {
    start = [e.clientX, e.clientY];
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointerup = (e) => {
    if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 8)
      greet();
    start = null;
    if (e.pointerType === "touch") reset();
  };
  canvas.onpointercancel = reset;
  canvas.onkeydown = (e) => {
    if (["Enter", " "].includes(e.key)) {
      e.preventDefault();
      greet();
    }
  };
  const modal = new MutationObserver(wake);
  modal.observe(dlg, { attributes: true, attributeFilter: ["open"] });
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("pointermove", move);
  document.addEventListener("pointerleave", reset);
  let ro = new ResizeObserver(fit);
  ro.observe(canvas);
  let io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  });
  io.observe(canvas);
  release = () => {
    done = true;
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", move);
    document.removeEventListener("pointerleave", reset);
    document.removeEventListener("visibilitychange", wake);
    modal.disconnect();
    ro.disconnect();
    io.disconnect();
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
    gl.dispose();
  };
  repaint = () => {
    reset();
    wake();
  };
  fit();
  if (!paused) frame = requestAnimationFrame(loop);
}
