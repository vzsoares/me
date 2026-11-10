import {
  BufferGeometry,
  EdgesGeometry,
  Float32BufferAttribute,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Timer,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { ConvexGeometry } from "three/addons/geometries/ConvexGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineSegments2 } from "three/addons/lines/LineSegments2.js";
import { LineSegmentsGeometry } from "three/addons/lines/LineSegmentsGeometry.js";
import { color } from "@/lib/tokens";

type P = [number, number, number];

const mirror = (points: P[]): P[] => [
  ...points,
  ...points.filter(([x]) => x !== 0).map(([x, y, z]): P => [-x, y, z]),
];

// Hand-placed hull of a maned wolf head (+z is the nose, +y up): narrow muzzle, broad cheeks.
const skull: P[] = mirror([
  [0, -0.02, 1.48],
  [0, -0.16, 1.44],
  [0, 0.14, 0.95],
  [0, 0.36, 0.45],
  [0, 0.5, 0.05],
  [0, 0.48, -0.35],
  [0, 0.18, -0.68],
  [0, -0.25, -0.6],
  [0, -0.32, 1.12],
  [0, -0.48, 0.55],
  [0, -0.55, 0],
  [0.13, 0.04, 1.2],
  [0.14, -0.22, 1.05],
  [0.3, 0.26, 0.42],
  [0.46, -0.08, 0.2],
  [0.44, 0.34, -0.05],
  [0.42, 0.1, -0.45],
  [0.3, -0.42, 0.25],
  [0.32, -0.36, -0.42],
]);

// The oversized upright ears are the species' signature: base front, outer, back, inner, tip.
const EAR: P[] = [
  [0.2, 0.47, -0.02],
  [0.46, 0.3, -0.12],
  [0.32, 0.4, -0.38],
  [0.12, 0.5, -0.25],
  [0.55, 1.55, -0.3],
];

// Facial strokes (one slanted eye, the jaw line), right side; mirrored for the left.
const STROKES: [P, P][] = [
  [
    [0.23, 0.21, 0.62],
    [0.37, 0.15, 0.4],
  ],
  [
    [0.14, -0.2, 1.0],
    [0.33, -0.3, 0.38],
  ],
];

const PIVOT = new Vector3(0, 0.5, 0.4);
// Farthest point from the pivot is the ear tip (~1.2 units); at this scale it stays inside the
// canvas edge fade at every rotation angle.
const SCALE = 1.15;
const FACE_OPACITY = 0.07;
const GHOST_OPACITY = 0.16;
const ASSEMBLE_SECONDS = 2.2;

const side = (points: P[], s: 1 | -1) => points.map(([x, y, z]): P => [x * s, y, z]);
const centered = ([x, y, z]: P) => new Vector3(x - PIVOT.x, y - PIVOT.y, z - PIVOT.z);

function positions(geometry: BufferGeometry): number[] {
  const attribute = geometry.getAttribute("position");
  const out: number[] = [];
  for (let i = 0; i < attribute.count; i++) {
    out.push(attribute.getX(i), attribute.getY(i), attribute.getZ(i));
  }
  return out;
}

/**
 * Drops segments with a loose end. On a closed hull every real crease joins others at both ends;
 * a loose end is a stub left where the angle threshold catches only part of a shallow seam.
 */
function pruneStubs(flat: number[]): number[] {
  const key = (x: number, y: number, z: number) =>
    `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
  let segments: number[][] = [];
  for (let i = 0; i < flat.length; i += 6) segments.push(flat.slice(i, i + 6));
  for (;;) {
    const degree = new Map<string, number>();
    const ends = (s: number[]) => [
      key(s[0] ?? 0, s[1] ?? 0, s[2] ?? 0),
      key(s[3] ?? 0, s[4] ?? 0, s[5] ?? 0),
    ];
    for (const s of segments) for (const k of ends(s)) degree.set(k, (degree.get(k) ?? 0) + 1);
    const kept = segments.filter((s) => ends(s).every((k) => (degree.get(k) ?? 0) > 1));
    if (kept.length === segments.length) return kept.flat();
    segments = kept;
  }
}

/** Bottom-up order, so a growing instance count assembles the head from the chin to the ears. */
function sortByHeight(flat: number[]): number[] {
  const segments: number[][] = [];
  for (let i = 0; i < flat.length; i += 6) segments.push(flat.slice(i, i + 6));
  const height = (s: number[]) => (s[1] ?? 0) + (s[4] ?? 0);
  segments.sort((a, b) => height(a) - height(b));
  return segments.flat();
}

/** Lays strokes on the hull by raycasting sideways from outside it, then lifts them off the face. */
function onSurface(target: Mesh, strokes: [P, P][]): number[] {
  const ray = new Raycaster();
  const project = (p: P) => {
    const point = centered(p);
    const out = Math.sign(point.x) || 1;
    ray.set(new Vector3(out * 4, point.y, point.z), new Vector3(-out, 0, 0));
    const hit = ray.intersectObject(target)[0];
    const surface = hit ? hit.point : point;
    return [surface.x + out * 0.015, surface.y, surface.z];
  };
  return strokes.flatMap(([a, b]) => [...project(a), ...project(b)]);
}

/** A triangle inset on the ear's front face (base front, base outer, tip). */
function innerEar(s: 1 | -1): number[] {
  const [front, outer, , , tip] = side(EAR, s).map(centered);
  if (!front || !outer || !tip) return [];
  const middle = front.clone().add(outer).add(tip).divideScalar(3);
  const [a, b, c] = [front, outer, tip].map((v) =>
    v
      .clone()
      .lerp(middle, 0.42)
      .setZ(v.z + 0.03),
  );
  if (!a || !b || !c) return [];
  return [a, c, c, b, b, a].flatMap((v) => [v.x, v.y, v.z]);
}

// Wide lines need LineMaterial; plain WebGL lines are always 1px.
function boldLines(points: number[], tint: string, width: number) {
  const geometry = new LineSegmentsGeometry();
  geometry.setPositions(points);
  const material = new LineMaterial({ color: tint, linewidth: width });
  return { lines: new LineSegments2(geometry, material), geometry, material };
}

function buildHologram() {
  const hulls = [skull, side(EAR, 1), side(EAR, -1)].map(
    (points) => new ConvexGeometry(points.map(centered)),
  );

  const faces = new MeshBasicMaterial({
    color: color.accent,
    transparent: true,
    opacity: FACE_OPACITY,
    // Faces write depth so front edges hide the far ones; the offset keeps edges on top.
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const meshes = hulls.map((hull) => new Mesh(hull, faces));
  const group = new Group();
  group.add(...meshes);

  const edgePoints = sortByHeight(
    hulls.flatMap((hull) => pruneStubs(positions(new EdgesGeometry(hull, 30)))),
  );
  const edges = boldLines(edgePoints, color.accent, 2.2);

  const ghostGeometry = new BufferGeometry();
  ghostGeometry.setAttribute("position", new Float32BufferAttribute(edgePoints, 3));
  const ghostMaterial = new LineBasicMaterial({
    color: color.accent,
    transparent: true,
    opacity: GHOST_OPACITY,
    depthTest: false,
  });
  const ghost = new LineSegments(ghostGeometry, ghostMaterial);

  const skullMesh = meshes[0];
  const strokes = [
    ...STROKES,
    ...STROKES.map(([a, b]): [P, P] => [side([a], -1)[0] ?? a, side([b], -1)[0] ?? b]),
  ];
  const facial = skullMesh ? onSurface(skullMesh, strokes) : [];
  const details = boldLines([...facial, ...innerEar(1), ...innerEar(-1)], color.fg, 1.4);

  const split = boldLines(edgePoints, color.fg, 1.2);
  split.lines.visible = false;

  group.add(edges.lines, ghost, details.lines, split.lines);
  group.scale.setScalar(SCALE);

  return {
    group,
    meshes,
    edges,
    details,
    split,
    faces,
    ghostMaterial,
    segmentCount: edgePoints.length / 6,
    lineMaterials: [edges.material, details.material, split.material],
  };
}

export type WolfHandle = {
  setRunning: (running: boolean) => void;
  /** Whether a point in normalized device coordinates (-1..1) lands on the head. */
  hits: (x: number, y: number) => boolean;
  buzz: () => void;
  dispose: () => void;
};

export async function mountWolf(canvas: HTMLCanvasElement, animated: boolean): Promise<WolfHandle> {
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
  camera.position.set(0, 0.1, 6.5);
  camera.lookAt(0, 0, 0);

  const holo = buildHologram();
  scene.add(holo.group);

  // Compiling up front (in parallel where KHR_parallel_shader_compile exists) keeps shader linking
  // off the main thread instead of stalling the first frame.
  await renderer.compileAsync(scene, camera);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    for (const material of holo.lineMaterials) material.resolution.set(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const assembleTo = (p: number) => {
    const eased = 1 - (1 - p) ** 3;
    holo.edges.geometry.instanceCount = Math.ceil(eased * holo.segmentCount);
    holo.ghostMaterial.opacity = GHOST_OPACITY * eased;
    holo.faces.opacity = FACE_OPACITY * Math.max(0, (p - 0.5) / 0.5);
    holo.details.lines.visible = p > 0.85;
  };

  holo.group.rotation.y = -0.65;
  assembleTo(animated ? 0 : 1);
  resize();

  const timer = new Timer();
  let assembled = false;
  let nextGlitch = ASSEMBLE_SECONDS + 2.5;
  let glitchUntil = 0;
  let buzzQueued = false;

  const frame = (time: number) => {
    timer.update(time);
    const dt = timer.getDelta();
    const t = timer.getElapsed();
    holo.group.rotation.y += dt * 0.32;

    if (!assembled) {
      const p = Math.min(t / ASSEMBLE_SECONDS, 1);
      assembleTo(p);
      assembled = p >= 1;
    } else if (buzzQueued) {
      glitchUntil = t + 0.34;
      nextGlitch = t + 4 + Math.random() * 3;
    } else if (t >= nextGlitch) {
      glitchUntil = t + 0.16;
      nextGlitch = t + 4 + Math.random() * 3;
    }
    buzzQueued = false;

    // Glitch: the lines jolt sideways, an off-white copy splits off, and some segments drop out.
    const glitching = assembled && t < glitchUntil;
    holo.split.lines.visible = glitching;
    if (glitching) {
      holo.group.position.x = (Math.random() - 0.5) * 0.09;
      holo.split.lines.position.x = 0.05 + Math.random() * 0.03;
      holo.edges.geometry.instanceCount =
        Math.random() < 0.5
          ? Math.floor(holo.segmentCount * (0.55 + Math.random() * 0.4))
          : holo.segmentCount;
    } else if (assembled) {
      holo.group.position.x = 0;
      holo.edges.geometry.instanceCount = holo.segmentCount;
    }

    renderer.render(scene, camera);
  };

  let running = false;
  const setRunning = (next: boolean) => {
    if (!animated || next === running) return;
    running = next;
    renderer.setAnimationLoop(running ? frame : null);
    if (running) timer.reset();
  };

  const ray = new Raycaster();
  const pointer = new Vector2();

  return {
    setRunning,
    hits: (x, y) => {
      pointer.set(x, y);
      ray.setFromCamera(pointer, camera);
      return ray.intersectObjects(holo.meshes, false).length > 0;
    },
    buzz: () => {
      if (animated && running) buzzQueued = true;
    },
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
