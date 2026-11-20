// Lazy-loaded Three.js atmosphere. Skipped when the user prefers reduced motion.
const SRC = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export async function mount(canvas) {
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let THREE;
  try {
    THREE = await import(SRC);
  } catch (e) {
    return;
  }

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
  camera.position.set(0, 0, 8);

  const uniforms = { uTime: { value: 0 } };
  const geo = new THREE.BufferGeometry();
  const COUNT = 140;
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 12;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    const g = 0.72 + Math.random() * 0.25;
    col[i * 3] = g;
    col[i * 3 + 1] = 0.62 + Math.random() * 0.2;
    col[i * 3 + 2] = 0.32 + Math.random() * 0.12;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);

  // Faint gold ring, slow turn — reads as a 3D object, not a gimmick.
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.008, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0xe3b66b, transparent: true, opacity: 0.22 })
  );
  ring.rotation.x = Math.PI * 0.42;
  scene.add(ring);

  let w = 0, h = 0, raf = 0, visible = true, t0 = performance.now();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, Math.floor(rect.width));
    h = Math.max(1, Math.floor(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement || canvas);
  resize();

  document.addEventListener("visibilitychange", function () {
    visible = document.visibilityState === "visible";
    if (visible && !raf) raf = requestAnimationFrame(loop);
  });

  const io = new IntersectionObserver(function (entries) {
    visible = entries[0] && entries[0].isIntersecting && document.visibilityState === "visible";
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }, { threshold: 0.05 });
  io.observe(canvas);

  function loop(now) {
    if (!visible) { raf = 0; return; }
    const t = (now - t0) / 1000;
    points.rotation.y = t * 0.03;
    points.rotation.x = Math.sin(t * 0.12) * 0.04;
    ring.rotation.z = t * 0.08;
    ring.rotation.y = t * 0.04;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
}
