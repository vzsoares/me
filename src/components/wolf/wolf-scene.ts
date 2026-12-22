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

// Hand-placed hulls of a maned wolf head (+z is the nose, +y up). Proportions follow the species
// accounts: fox-like, a slender muzzle, the head about twice as long as it is wide. Cranium and
// muzzle are separate hulls because a single convex hull can't show the stop (the step from
// forehead down to the muzzle bridge).
const cranium: P[] = mirror([
  [0, 0.6, 0.2],
  [0, 0.58, -0.2],
  [0, 0.3, -0.55],
  [0, -0.15, -0.5],
  [0, -0.52, 0],
  [0, -0.45, 0.4],
  [0, 0.42, 0.55],
  [0, -0.2, 0.6],
  [0.3, 0.42, 0.42],
  [0.52, 0, 0.18],
  [0.46, 0.48, -0.05],
  [0.42, 0.15, -0.42],
  [0.38, -0.38, 0.15],
  [0.32, -0.3, -0.4],
  [0.3, -0.25, 0.55],
]);

const muzzle: P[] = mirror([
  [0, 0.3, 0.3],
  [0, 0.24, 1.05],
  [0, 0.12, 1.42],
  [0, -0.12, 1.4],
  [0, -0.32, 1.05],
  [0, -0.34, 0.3],
  [0.2, 0.26, 0.3],
  [0.2, -0.28, 0.3],
  [0.17, 0.18, 0.95],
  [0.17, -0.24, 0.92],
  [0.1, 0.04, 1.38],
  [0.1, -0.1, 1.36],
]);

// Ears about three-fifths of the head's length and broad at the base (over half as wide as
// long), splayed outward, rounded at the tip, tilted slightly forward. Order: base front, outer, back, inner, tip front, tip back, tip peak.
const EAR: P[] = [
  [0.1, 0.52, 0.08],
  [0.62, 0.28, 0],
  [0.48, 0.4, -0.42],
  [0.08, 0.56, -0.3],
  [0.56, 1.5, -0.04],
  [0.8, 1.44, -0.26],
  [0.69, 1.6, -0.15],
];

type Stroke = { from: P; to: P; cast: "side" | "under" };

// Pale markings from the species' coloring, right side (mirrored for the left): a slanted eye,
// the mouth line, and the edge of the white throat bib.
const STROKES: Stroke[] = [
  { from: [0.2, 0.32, 0.62], to: [0.33, 0.36, 0.44], cast: "side" },
  { from: [0.15, -0.24, 0.95], to: [0.34, -0.34, 0.25], cast: "side" },
  { from: [0.1, 0, 0.98], to: [0.24, 0, 0.35], cast: "under" },
  { from: [0.24, 0, 0.35], to: [0.18, 0, -0.08], cast: "under" },
];

// Nose outline, drawn just in front of the muzzle tip.
const NOSE: P[] = [
  [-0.09, 0.08, 1.45],
  [0.09, 0.08, 1.45],
  [0, -0.06, 1.45],
];

// The black mane at the nape: three short strokes rising off the back of the skull.
const MANE: { base: P; lift: P }[] = [
  { base: [0, 0.42, -0.5], lift: [0, 0.2, -0.24] },
  { base: [0.14, 0.26, -0.48], lift: [0.06, 0.16, -0.24] },
  { base: [-0.14, 0.26, -0.48], lift: [-0.06, 0.16, -0.24] },
];

const PIVOT = new Vector3(0, 0.55, 0.43);
// The head reaches ~1.15 units above and below the pivot and ~1 unit from the spin axis, so at
// this scale it fills about 85% of the camera's half-height (1.74) at every rotation angle.
const SCALE = 1.28;
const FACE_OPACITY = 0.07;
const GHOST_OPACITY = 0.16;
const ASSEMBLE_SECONDS = 2.2;
// Its most readable angle (three-quarter view); the scene settles here and stops rendering.
const REST_Y = -0.65;
const SETTLE_FROM_Y = REST_Y - 1.4;
// Assembly and the ease to rest end together under WCAG 2.2.2's 5 s limit for unpausable motion.
const SETTLE_SECONDS = 3.4;
const TURN_SECONDS = 1.8;
const BUZZ_SECONDS = 0.34;
const easeOut = (p: number) => 1 - (1 - p) ** 3;
const easeInOut = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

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

const ray = new Raycaster();

/**
 * Snaps a point onto the hull, casting from outside: sideways toward the midline, or up from
 * below for markings on the underside. The result is lifted slightly off the face.
 */
function snap(targets: Mesh[], p: P, cast: Stroke["cast"] | "behind"): Vector3 {
  const point = centered(p);
  const out = Math.sign(point.x) || 1;
  if (cast === "side") ray.set(new Vector3(out * 4, point.y, point.z), new Vector3(-out, 0, 0));
  else if (cast === "under") ray.set(new Vector3(point.x, -4, point.z), new Vector3(0, 1, 0));
  else ray.set(new Vector3(point.x, point.y, -4), new Vector3(0, 0, 1));
  const hit = ray.intersectObjects(targets, false)[0];
  if (!hit) return point;
  const lift = cast === "side" ? [out, 0, 0] : cast === "under" ? [0, -1, 0] : [0, 0, -1];
  return hit.point.add(new Vector3(lift[0], lift[1], lift[2]).multiplyScalar(0.015));
}

function flat(points: Vector3[]): number[] {
  return points.flatMap((v) => [v.x, v.y, v.z]);
}

/** A triangle inset on the ear's front face (base front, base outer, tip). */
function innerEar(s: 1 | -1): number[] {
  const ear = side(EAR, s).map(centered);
  const [front, outer, , , tip] = ear;
  if (!front || !outer || !tip) return [];
  const middle = front.clone().add(outer).add(tip).divideScalar(3);
  // Lift along the front face's outward normal so the stroke never sinks into the ear.
  const centroid = ear.reduce((sum, v) => sum.add(v), new Vector3()).divideScalar(ear.length);
  const normal = outer.clone().sub(front).cross(tip.clone().sub(front)).normalize();
  if (normal.dot(middle.clone().sub(centroid)) < 0) normal.negate();
  const [a, b, c] = [front, outer, tip].map((v) =>
    v.clone().lerp(middle, 0.42).addScaledVector(normal, 0.025),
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
  const hulls = [cranium, muzzle, side(EAR, 1), side(EAR, -1)].map(
    (points) => new ConvexGeometry(points.map(centered)),
  );

  const faces = new MeshBasicMaterial({
    color: color.accent,
    transparent: true,
    opacity: FACE_OPACITY,
    depthWrite: false,
  });
  // Transparent faces draw after the opaque lines, so they can't hide edges. An invisible
  // depth-only pass of the same hulls draws first; the offset keeps edges on the surface visible.
  const depthOnly = new MeshBasicMaterial({
    colorWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const meshes = hulls.map((hull) => new Mesh(hull, faces));
  const occluders = hulls.map((hull) => {
    const mesh = new Mesh(hull, depthOnly);
    mesh.renderOrder = -1;
    return mesh;
  });
  const group = new Group();
  group.add(...occluders, ...meshes);

  const creases = hulls.map((hull) => pruneStubs(positions(new EdgesGeometry(hull, 30))));
  const edgePoints = sortByHeight(creases.flat());
  // The muzzle's back half sits inside the cranium, so it stays out of the see-through lines.
  const ghostPoints = creases.filter((_, i) => i !== 1).flat();
  const edges = boldLines(edgePoints, color.accent, 2.2);

  const ghostGeometry = new BufferGeometry();
  ghostGeometry.setAttribute("position", new Float32BufferAttribute(ghostPoints, 3));
  const ghostMaterial = new LineBasicMaterial({
    color: color.accent,
    transparent: true,
    opacity: GHOST_OPACITY,
    depthTest: false,
  });
  const ghost = new LineSegments(ghostGeometry, ghostMaterial);

  const head = meshes.slice(0, 2);
  const mirrored = (stroke: Stroke): Stroke => ({
    ...stroke,
    from: [-stroke.from[0], stroke.from[1], stroke.from[2]],
    to: [-stroke.to[0], stroke.to[1], stroke.to[2]],
  });
  const markings = head.length
    ? [...STROKES, ...STROKES.map(mirrored)].flatMap((stroke) =>
        flat([snap(head, stroke.from, stroke.cast), snap(head, stroke.to, stroke.cast)]),
      )
    : [];
  const mane = head.length
    ? MANE.flatMap(({ base, lift }) => {
        const root = snap(head, base, "behind");
        return flat([root, root.clone().add(new Vector3(...lift))]);
      })
    : [];
  const nose = NOSE.map(centered);
  const noseLines = nose.flatMap((v, i) => {
    const next = nose[(i + 1) % nose.length] ?? v;
    return [v.x, v.y, v.z, next.x, next.y, next.z];
  });
  const details = boldLines(
    [...markings, ...mane, ...noseLines, ...innerEar(1), ...innerEar(-1)],
    color.fg,
    1.4,
  );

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

  holo.group.rotation.y = animated ? SETTLE_FROM_Y : REST_Y;
  assembleTo(animated ? 0 : 1);
  resize();

  const timer = new Timer();
  // Scene clock; deltas are capped so a pause (hidden tab, off screen) does not skip ahead.
  let t = 0;
  let turnStart: number | null = null;
  let glitchUntil = 0;
  let allowed = false;
  let looping = false;

  const settled = () => t >= SETTLE_SECONDS;
  const busy = () => !settled() || turnStart !== null || t < glitchUntil;

  const loop = (on: boolean) => {
    if (on === looping) return;
    looping = on;
    renderer.setAnimationLoop(on ? frame : null);
    if (on) timer.reset();
  };

  function frame(time: number) {
    timer.update(time);
    t += Math.min(timer.getDelta(), 1 / 20);

    if (!settled()) {
      assembleTo(Math.min(t / ASSEMBLE_SECONDS, 1));
      holo.group.rotation.y =
        SETTLE_FROM_Y + (REST_Y - SETTLE_FROM_Y) * easeOut(Math.min(t / SETTLE_SECONDS, 1));
    } else if (turnStart !== null) {
      const p = Math.min((t - turnStart) / TURN_SECONDS, 1);
      holo.group.rotation.y = REST_Y + Math.PI * 2 * easeInOut(p);
      if (p >= 1) turnStart = null;
    }
    if (settled() && turnStart === null) holo.group.rotation.y = REST_Y;

    // Glitch: the lines jolt sideways, an off-white copy splits off, and some segments drop out.
    const glitching = t < glitchUntil;
    holo.split.lines.visible = glitching;
    if (glitching) {
      holo.group.position.x = (Math.random() - 0.5) * 0.09;
      holo.split.lines.position.x = 0.05 + Math.random() * 0.03;
      holo.edges.geometry.instanceCount =
        Math.random() < 0.5
          ? Math.floor(holo.segmentCount * (0.55 + Math.random() * 0.4))
          : holo.segmentCount;
    } else {
      holo.group.position.x = 0;
      if (settled()) holo.edges.geometry.instanceCount = holo.segmentCount;
    }

    renderer.render(scene, camera);
    if (!busy()) loop(false);
  }

  const setRunning = (next: boolean) => {
    if (!animated) return;
    allowed = next;
    loop(allowed && busy());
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
      if (!animated || !allowed || !settled() || turnStart !== null) return;
      glitchUntil = t + BUZZ_SECONDS;
      turnStart = t;
      loop(true);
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
