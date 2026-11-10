import {
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  Scene,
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

// Stylized maned wolf: tall ears with pale insides, long dark muzzle, pale throat, dark mane ridge.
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
    position: [0, -0.52, 0.12],
    scale: [1, 0.8, 0.9],
  },
  {
    geometry: new CylinderGeometry(0.42, 0.56, 0.95, 6),
    tint: coatDeep,
    position: [0, -0.86, -0.28],
    rotation: [0.35, 0, 0],
  },
  {
    geometry: new ConeGeometry(0.17, 0.85, 4),
    tint: muzzle,
    position: [0, -0.32, -0.62],
    rotation: [-0.95, 0, 0],
  },
  {
    geometry: new ConeGeometry(0.13, 0.6, 4),
    tint: muzzle,
    position: [0, -0.72, -0.78],
    rotation: [-1.15, 0, 0],
  },
];

function buildHead(): Group {
  const head = new Group();
  const edges = new LineBasicMaterial({ color: color.fg, transparent: true, opacity: 0.16 });
  const place = (part: Part, side: 1 | -1) => {
    const mesh = new Mesh(
      part.geometry,
      new MeshStandardMaterial({
        color: part.tint,
        flatShading: true,
        roughness: 0.85,
        metalness: 0,
      }),
    );
    const [x, y, z] = part.position;
    const [rx, ry, rz] = part.rotation ?? [0, 0, 0];
    mesh.position.set(x * side, y, z);
    mesh.rotation.set(rx, ry * side, rz * side);
    if (part.scale) mesh.scale.set(...part.scale);
    mesh.add(new LineSegments(new EdgesGeometry(part.geometry, 1), edges));
    head.add(mesh);
  };
  for (const part of parts) {
    place(part, 1);
    if (part.mirror) place(part, -1);
  }
  return head;
}

/** Short radial dashes on a shell around the head; reads as sparks without particles. */
function buildSparks(count: number, inner: number, spread: number, tint: string, seed: number) {
  let state = seed;
  const rand = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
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
  const material = new LineBasicMaterial({ color: tint, transparent: true, opacity: 0.7 });
  return { lines: new LineSegments(geometry, material), material };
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
  camera.position.set(0, 0.25, 7);
  camera.lookAt(0, 0, 0);

  scene.add(new HemisphereLight(color.fg, color.ink, 0.9));
  const key = new DirectionalLight(color.fg, 1.6);
  key.position.set(-2.5, 3, 4);
  const rim = new DirectionalLight(color.accent, 1.2);
  rim.position.set(3, 1, -3);
  scene.add(key, rim);

  const head = buildHead();
  const near = buildSparks(46, 1.45, 0.45, color.accent, 7);
  const far = buildSparks(28, 1.95, 0.5, color.fg, 13);
  scene.add(head, near.lines, far.lines);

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
    near.material.opacity = 0.5 + 0.35 * Math.sin(t * 2.1);
    far.material.opacity = 0.22 + 0.16 * Math.sin(t * 1.3 + 1);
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
        if (node instanceof Mesh || node instanceof LineSegments) {
          node.geometry.dispose();
          const material = node.material;
          if (Array.isArray(material)) for (const m of material) m.dispose();
          else material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
