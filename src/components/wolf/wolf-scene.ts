import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  ConeGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  Line,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PointLight,
  Scene,
  Sprite,
  SpriteMaterial,
  TetrahedronGeometry,
  Timer,
  WebGLRenderer,
} from "three";
import { color } from "@/lib/tokens";

const coatDeep = "#b4520f";
const muzzle = "#18181a";

type Part = {
  geometry: BufferGeometry;
  tint: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
  mirror?: boolean;
};

// Stylized maned wolf head: tall ears with pale insides, long dark-tipped muzzle, pale throat.
const parts: Part[] = [
  {
    geometry: new IcosahedronGeometry(0.62, 0),
    tint: color.accent,
    position: [0, 0.1, 0],
    scale: [1, 0.85, 1.05],
  },
  {
    geometry: new IcosahedronGeometry(0.45, 0),
    tint: coatDeep,
    position: [0, -0.22, 0.2],
    scale: [1.15, 0.7, 1],
  },
  {
    geometry: new ConeGeometry(0.27, 1.05, 5),
    tint: color.accent,
    position: [0, -0.13, 0.78],
    rotation: [Math.PI / 2, 0, 0],
  },
  {
    geometry: new ConeGeometry(0.16, 0.48, 5),
    tint: muzzle,
    position: [0, -0.15, 1.12],
    rotation: [Math.PI / 2, 0, 0],
  },
  { geometry: new OctahedronGeometry(0.085, 0), tint: muzzle, position: [0, -0.1, 1.36] },
  {
    geometry: new ConeGeometry(0.25, 0.98, 4),
    tint: color.accent,
    position: [0.36, 0.86, -0.06],
    rotation: [-0.12, 0, -0.3],
    mirror: true,
  },
  {
    geometry: new ConeGeometry(0.15, 0.7, 3),
    tint: color.fg,
    position: [0.35, 0.8, 0.04],
    rotation: [-0.12, 0, -0.3],
    scale: [1, 1, 0.4],
    mirror: true,
  },
  {
    geometry: new TetrahedronGeometry(0.065, 0),
    tint: muzzle,
    position: [0.27, 0.13, 0.5],
    mirror: true,
  },
  {
    geometry: new IcosahedronGeometry(0.36, 0),
    tint: color.fg,
    position: [0, -0.5, 0.14],
    scale: [1, 0.7, 0.9],
  },
];

// Vertical center of the parts above, so the head spins around its own middle.
const HEAD_CENTER_Y = 0.25;
const HEAD_SCALE = 1.3;

function buildHead(): Group {
  const head = new Group();
  const edges = new LineBasicMaterial({ color: color.fg, transparent: true, opacity: 0.45 });
  const place = (part: Part, side: 1 | -1) => {
    const mesh = new Mesh(
      part.geometry,
      new MeshStandardMaterial({
        color: part.tint,
        emissive: part.tint,
        emissiveIntensity: 0.18,
        flatShading: true,
        roughness: 0.6,
        metalness: 0,
        transparent: true,
        opacity: 0.5,
      }),
    );
    const [x, y, z] = part.position;
    const [rx, ry, rz] = part.rotation ?? [0, 0, 0];
    mesh.position.set(x * side, y - HEAD_CENTER_Y, z);
    mesh.rotation.set(rx, ry * side, rz * side);
    if (part.scale) mesh.scale.set(...part.scale);
    mesh.add(new LineSegments(new EdgesGeometry(part.geometry, 1), edges));
    head.add(mesh);
  };
  for (const part of parts) {
    place(part, 1);
    if (part.mirror) place(part, -1);
  }
  head.scale.setScalar(HEAD_SCALE);
  return head;
}

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

/** Short radial dashes on a shell around the head; reads as sparks without particles. */
function buildSparks(count: number, inner: number, spread: number, tint: string, seed: number) {
  const rand = seeded(seed);
  const points: number[] = [];
  for (let i = 0; i < count; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1) * 0.7 + Math.PI * 0.15;
    const dir = [Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)];
    const r1 = inner + rand() * spread;
    const r2 = r1 + 0.07 + rand() * 0.2;
    points.push(...dir.map((d) => d * r1), ...dir.map((d) => d * r2));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  const material = new LineBasicMaterial({
    color: tint,
    transparent: true,
    opacity: 0.7,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  return { lines: new LineSegments(geometry, material), material };
}

function glowTexture(): CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,0.35)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  return new CanvasTexture(canvas);
}

function glow(texture: CanvasTexture, tint: string, opacity: number) {
  const material = new SpriteMaterial({
    map: texture,
    color: tint,
    transparent: true,
    opacity,
    blending: AdditiveBlending,
    depthWrite: false,
  });
  return { sprite: new Sprite(material), material };
}

function ring(radius: number, tint: string, opacity: number): LineLoop {
  const points: number[] = [];
  const segments = 96;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    points.push(Math.cos(a) * radius, Math.sin(a) * radius, 0);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  return new LineLoop(
    geometry,
    new LineBasicMaterial({
      color: tint,
      transparent: true,
      opacity,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  );
}

export type WolfHandle = {
  setRunning: (running: boolean) => void;
  dispose: () => void;
};

export function mountWolf(canvas: HTMLCanvasElement, animated: boolean): WolfHandle {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.15, 6.5);
  camera.lookAt(0, 0, 0);

  scene.add(new HemisphereLight(color.fg, color.ink, 0.8));
  const key = new DirectionalLight(color.fg, 1.4);
  key.position.set(-2.5, 3, 4);
  const rim = new DirectionalLight(color.accent, 1.4);
  rim.position.set(3, 1, -3);
  // Orbiting light: moving highlights across the facets, with a visible bead marking it.
  const orbit = new PointLight(color.accent, 8, 6, 1.5);
  scene.add(key, rim, orbit);

  const texture = glowTexture();
  const halo = glow(texture, color.accent, 0.38);
  halo.sprite.scale.setScalar(4.4);
  halo.sprite.position.set(0, 0, -1.2);
  const bead = glow(texture, color.fg, 0.9);
  bead.sprite.scale.setScalar(0.32);

  const head = buildHead();
  const near = buildSparks(56, 1.55, 0.4, color.accent, 7);
  const far = buildSparks(34, 1.95, 0.35, color.fg, 13);
  const orbitRing = ring(1.5, color.accent, 0.3);
  orbitRing.rotation.set(1.2, 0, 0.3);
  scene.add(halo.sprite, head, near.lines, far.lines, orbitRing, bead.sprite);

  const place = (t: number) => {
    const x = Math.cos(t * 0.8) * 1.9;
    const z = Math.sin(t * 0.8) * 1.9;
    const y = Math.sin(t * 0.55) * 0.7;
    orbit.position.set(x, y, z);
    bead.sprite.position.set(x, y, z);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  head.rotation.y = -0.6;
  near.lines.rotation.y = 0.4;
  place(1.2);
  resize();

  const timer = new Timer();
  const frame = (time: number) => {
    timer.update(time);
    const dt = timer.getDelta();
    const t = timer.getElapsed();
    head.rotation.y += dt * 0.45;
    head.position.y = Math.sin(t * 1.1) * 0.05;
    near.lines.rotation.y -= dt * 0.22;
    near.lines.rotation.x = Math.sin(t * 0.3) * 0.15;
    far.lines.rotation.y += dt * 0.12;
    orbitRing.rotation.z += dt * 0.3;
    near.material.opacity = 0.55 + 0.35 * Math.sin(t * 2.1);
    far.material.opacity = 0.3 + 0.2 * Math.sin(t * 1.3 + 1);
    halo.material.opacity = 0.32 + 0.1 * Math.sin(t * 0.9);
    place(t + 1.2);
    renderer.render(scene, camera);
  };

  let running = false;
  const setRunning = (next: boolean) => {
    if (!animated || next === running) return;
    running = next;
    renderer.setAnimationLoop(running ? frame : null);
    if (running) timer.reset();
  };

  return {
    setRunning,
    dispose: () => {
      renderer.setAnimationLoop(null);
      observer.disconnect();
      scene.traverse((node) => {
        if (node instanceof Mesh || node instanceof Line || node instanceof Sprite) {
          node.geometry.dispose();
          const material = node.material;
          if (Array.isArray(material)) for (const m of material) m.dispose();
          else material.dispose();
        }
      });
      texture.dispose();
      renderer.dispose();
    },
  };
}
