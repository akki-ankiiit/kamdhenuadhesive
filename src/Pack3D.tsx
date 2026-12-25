"use client";
import { useEffect, useRef, useState } from "react";
import type { Group, Material, Mesh, Object3D, Texture } from "three";
import { compactModels, mobileProduct } from "./lib/modelVariant";

const FOV = 24;
// Packs rest slightly turned so their side shows.
const REST = -0.42;
const HOVER = 0.38;
const TURN = Math.PI * 2;

type View = {
  canvas: HTMLCanvasElement;
  group: Group;
  radius: number;
  angle: number;
  target: number;
  dragging: boolean;
  visible: boolean;
  dirty: boolean;
};
type Stage = {
  add: (canvas: HTMLCanvasElement, model: string) => Promise<View>;
  remove: (view: View) => void;
  wake: () => void;
};

// Browsers cap the number of WebGL contexts, so every card shares one renderer
// and copies its frame to a 2D canvas.
let shared: Promise<Stage> | undefined;

async function createStage(): Promise<Stage> {
  const [THREE, { GLTFLoader }, { RoomEnvironment }, { MeshoptDecoder }] =
    await Promise.all([
      import("three"),
      import("three/examples/jsm/loaders/GLTFLoader.js"),
      import("three/examples/jsm/environments/RoomEnvironment.js"),
      import("three/examples/jsm/libs/meshopt_decoder.module.js"),
    ]);
  const compact = compactModels();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(1);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setScissorTest(true);
  const ratio = Math.min(devicePixelRatio, compact ? 1.5 : 2);
  let bufferW = 0;
  let bufferH = 0;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room, 0.04, 0.1, 100, {
    size: compact ? 64 : 256,
  }).texture;
  scene.environmentIntensity = 0.3;
  room.dispose();
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff, 0xe6e0d4, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 0.8);
  key.position.set(1.5, 3, 5);
  const fill = new THREE.DirectionalLight(0xffffff, 0.6);
  fill.position.set(-3, 1.5, 4);
  scene.add(key, fill);
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

  const views = new Set<View>();
  let raf = 0;
  let last = 0;

  /** Stands the model on the floor, front panel forward, one unit tall. */
  function normalise(obj: Object3D) {
    const holder = new THREE.Group();
    holder.add(obj);
    obj.updateMatrixWorld(true);
    const whole = new THREE.Box3().setFromObject(obj);
    const centre = whole.getCenter(new THREE.Vector3());
    const size = whole.getSize(new THREE.Vector3());
    let front: Mesh | undefined;
    let bottle = false;
    const materials = (m: Mesh) =>
      Array.isArray(m.material) ? m.material : [m.material];
    obj.traverse((o) => {
      if (/^(overlay|shell cut)/i.test(o.name)) o.visible = false;
      const m = o as Mesh;
      if (!m.isMesh) return;
      const hit = materials(m).find((x: Material) =>
        /front[_ ]?(panel|print)/i.test(x.name),
      );
      if (!hit) return;
      front = m;
      if (/print/i.test(hit.name)) bottle = true;
    });
    if (front) {
      const c = new THREE.Box3()
        .setFromObject(front)
        .getCenter(new THREE.Vector3())
        .sub(centre);
      if (Math.hypot(c.x, c.z) > 0.01 * Math.max(size.x, size.z))
        obj.rotation.y = -Math.atan2(c.x, c.z);
    }
    // Glossy moulded bottles keep their own finish; woven bags/buckets go matte.
    if (!bottle)
      obj.traverse((o) => {
        const m = o as Mesh;
        if (!m.isMesh) return;
        for (const mat of materials(m)) {
          const p = mat as import("three").MeshPhysicalMaterial;
          p.roughness = 1;
          p.roughnessMap = null;
          p.metalness = 0;
          p.metalnessMap = null;
          if ("specularIntensity" in p) p.specularIntensity = 0;
          if ("clearcoat" in p) p.clearcoat = 0;
          if ("sheen" in p) p.sheen = 0;
          p.envMapIntensity = 0.3;
          p.needsUpdate = true;
        }
      });
    obj.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(obj);
    const mid = box.getCenter(new THREE.Vector3());
    const dims = box.getSize(new THREE.Vector3());
    obj.position.set(
      obj.position.x - mid.x,
      obj.position.y - box.min.y,
      obj.position.z - mid.z,
    );
    holder.scale.setScalar(1 / dims.y);
    const group = new THREE.Group();
    group.add(holder);
    return { group, radius: Math.hypot(dims.x, dims.z) / 2 / dims.y };
  }

  function draw(view: View) {
    const { canvas, group } = view;
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (w > bufferW || h > bufferH) {
      bufferW = Math.max(w, bufferW);
      bufferH = Math.max(h, bufferH);
      renderer.setSize(bufferW, bufferH, false);
    }
    renderer.setViewport(0, 0, w, h);
    renderer.setScissor(0, 0, w, h);
    camera.aspect = w / h;
    const t = Math.tan((FOV * Math.PI) / 360);
    const distance =
      Math.max(0.56 / t, (view.radius * 1.04) / (t * camera.aspect)) +
      view.radius * 0.6;
    camera.position.set(0, 0.72, distance);
    camera.lookAt(0, 0.5, 0);
    camera.updateProjectionMatrix();
    group.rotation.y = view.angle;
    scene.add(group);
    renderer.render(scene, camera);
    scene.remove(group);
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(renderer.domElement, 0, bufferH - h, w, h, 0, 0, w, h);
  }

  function frame(now: number) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    let moving = false;
    for (const view of views) {
      if (!view.visible) continue;
      const gap = view.target - view.angle;
      if (Math.abs(gap) > 0.001) {
        view.angle +=
          view.dragging || reduced ? gap : gap * (1 - Math.exp(-dt * 7));
        view.dirty = true;
        moving = true;
      }
      if (!view.dirty) continue;
      view.dirty = false;
      draw(view);
    }
    if (moving) raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  return {
    wake,
    async add(canvas, model) {
      const { scene: object } = await loader
        .loadAsync(model.replace("/web/", "/home/"))
        .catch(() => loader.loadAsync(mobileProduct(model)))
        .catch(() => loader.loadAsync(model));
      const view: View = {
        canvas,
        ...normalise(object),
        angle: REST,
        target: REST,
        dragging: false,
        visible: true,
        dirty: true,
      };
      views.add(view);
      draw(view);
      return view;
    },
    remove(view) {
      views.delete(view);
      view.group.traverse((o) => {
        const m = o as Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        for (const mat of Array.isArray(m.material)
          ? m.material
          : [m.material]) {
          for (const v of Object.values(mat))
            if (v && (v as Texture).isTexture) (v as Texture).dispose();
          mat.dispose();
        }
      });
    },
  };
}

/** One product pack in 3D. Turns on hover and follows a sideways drag. */
export default function Pack3D({
  model,
  image,
  name,
}: {
  model: string;
  image: string;
  name: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let disposed = false;
    let requested = false;
    let stage: Stage | undefined;
    let view: View | undefined;
    let startX = 0;
    let startAngle = 0;

    const load = async () => {
      requested = true;
      try {
        stage = await (shared ??= createStage());
        if (disposed) return;
        const added = await stage.add(el, model);
        if (disposed) return stage.remove(added);
        view = added;
        setReady(true);
      } catch (error) {
        console.warn("Could not load 3D pack; using pack image", model, error);
      }
    };
    const turn = (angle: number) => {
      if (!view) return;
      view.target = angle;
      stage?.wake();
    };
    // Settle facing forward by the shortest way round.
    const settle = (angle: number) => {
      if (view) turn(Math.round(view.angle / TURN) * TURN + angle);
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && !view?.dragging) settle(HOVER);
    };
    const leave = () => {
      if (!view?.dragging) settle(REST);
    };
    const down = (e: PointerEvent) => {
      if (!view) return;
      view.dragging = true;
      startX = e.clientX;
      startAngle = view.angle;
      view.target = view.angle;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (view?.dragging)
        turn(startAngle + ((e.clientX - startX) / el.clientWidth) * Math.PI);
    };
    const up = () => {
      if (!view?.dragging) return;
      view.dragging = false;
      settle(REST);
    };

    const card = el.closest<HTMLElement>(".packCard") ?? el;
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !requested) load();
        if (!view) return;
        view.visible = entry.isIntersecting;
        stage?.wake();
      },
      { rootMargin: "600px" },
    );
    near.observe(el);
    const resize = new ResizeObserver(() => {
      if (!view) return;
      view.dirty = true;
      stage?.wake();
    });
    resize.observe(el);
    return () => {
      disposed = true;
      near.disconnect();
      resize.disconnect();
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      if (view) stage?.remove(view);
    };
  }, [model]);

  return (
    <div className="pack3d" data-ready={ready}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" loading="lazy" draggable={false} />
      <canvas ref={canvas} role="img" aria-label={`${name} pack in 3D`} />
    </div>
  );
}
