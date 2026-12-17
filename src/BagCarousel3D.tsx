"use client";
import { useEffect, useRef } from "react";
import type { Group, Material, Object3D, Mesh, Texture } from "three";
import { compactModels, mobileProduct } from "./lib/modelVariant";

export type BagSource = { model?: string; image: string; scale?: number };
type Props = {
  sources: BagSource[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onError?: () => void;
  onReady?: () => void;
  label?: string;
};

const RING_RADIUS = 1.55;
const FOV = 28;
const EASE = 4.2;
const mod = (n: number, m: number) => ((n % m) + m) % m;
const shortest = (a: number) => {
  const t = Math.PI * 2;
  return mod(a + Math.PI, t) - Math.PI;
};

export default function BagCarousel3D({
  sources,
  activeIndex,
  onSelect,
  onError,
  onReady,
  label = "Product range",
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef({ activeIndex, onSelect, onError, onReady });
  useEffect(() => {
    live.current = { activeIndex, onSelect, onError, onReady };
  });
  const key = sources.map((s) => s.model ?? s.image).join("|");

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false;
    let started = false;
    let cleanup = () => {};
    const fail = () => {
      if (!disposed) live.current.onError?.();
    };

    async function start() {
      try {
        const compact = compactModels();
        const [THREE, loaderModule, envModule] = await Promise.all([
          import("three"),
          import("three/examples/jsm/loaders/GLTFLoader.js"),
          import("three/examples/jsm/environments/RoomEnvironment.js"),
        ]);
        if (disposed || !el) return;
        const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const N = sources.length;
        const step = (Math.PI * 2) / N;

        const renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setPixelRatio(
          Math.min(devicePixelRatio, compact ? 1.25 : 1.5),
        );
        renderer.toneMapping = THREE.NeutralToneMapping;
        const canvas = renderer.domElement;
        canvas.className = "ring-canvas";
        el.appendChild(canvas);

        const scene = new THREE.Scene();
        const envTarget = (() => {
          if (
            !renderer.extensions.has("EXT_color_buffer_float") &&
            !renderer.extensions.has("EXT_color_buffer_half_float")
          )
            return;
          const pmrem = new THREE.PMREMGenerator(renderer);
          const room = new envModule.RoomEnvironment();
          const target = pmrem.fromScene(room, 0.04, 0.1, 100, {
            size: compact ? 64 : 256,
          });
          room.dispose();
          pmrem.dispose();
          return target;
        })();
        scene.environment = envTarget?.texture ?? null;
        scene.environmentIntensity = 0.3;
        scene.add(new THREE.HemisphereLight(0xffffff, 0xe6e0d4, 1.5));
        const key = new THREE.DirectionalLight(0xffffff, 0.8);
        key.position.set(1.5, 3, 5);
        const fill = new THREE.DirectionalLight(0xffffff, 0.6);
        fill.position.set(-3, 1.5, 4);
        scene.add(key, fill);

        const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
        const ring = new THREE.Group();
        scene.add(ring);

        const shadowTexture = (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 128;
          const g = c.getContext("2d")!;
          const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
          grad.addColorStop(0, "rgba(35,27,28,0.7)");
          grad.addColorStop(0.5, "rgba(35,27,28,0.25)");
          grad.addColorStop(1, "rgba(35,27,28,0)");
          g.fillStyle = grad;
          g.fillRect(0, 0, 128, 128);
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          return t;
        })();
        const shadowGeometry = new THREE.PlaneGeometry(1, 1);
        const shadowMaterials = [0.45, 0.7].map(
          (opacity) =>
            new THREE.MeshBasicMaterial({
              map: shadowTexture,
              transparent: true,
              opacity,
              depthWrite: false,
              toneMapped: false,
            }),
        );

        type Bag = {
          wrapper: Group;
          pivot: Group;
          angle: number;
          loadedAt: number;
        };
        const bags: Bag[] = sources.map((_, i) => {
          const wrapper = new THREE.Group();
          const angle = i * step;
          wrapper.position.set(
            Math.sin(angle) * RING_RADIUS,
            0,
            Math.cos(angle) * RING_RADIUS,
          );
          wrapper.rotation.y = angle;
          const pivot = new THREE.Group();
          pivot.visible = false;
          wrapper.add(pivot);
          for (const [w, h, m] of [
            [1.25, 0.7, 0],
            [0.7, 0.4, 1],
          ] as const) {
            const s = new THREE.Mesh(shadowGeometry, shadowMaterials[m]);
            s.rotation.x = -Math.PI / 2;
            s.position.y = 0.002;
            s.scale.set(w, h, 1);
            wrapper.add(s);
          }
          wrapper.visible = false;
          ring.add(wrapper);
          return { wrapper, pivot, angle, loadedAt: 0 };
        });

        const loader = new loaderModule.GLTFLoader();
        const fullModel = async (url: string) => {
          const { MeshoptDecoder } =
            await import("three/examples/jsm/libs/meshopt_decoder.module.js");
          return loader.setMeshoptDecoder(MeshoptDecoder).loadAsync(url);
        };
        const textures: Texture[] = [];

        const normalise = (obj: Object3D, bag: boolean, size = 1) => {
          const holder = new THREE.Group();
          holder.add(obj);
          obj.updateMatrixWorld(true);
          const whole = new THREE.Box3().setFromObject(obj);
          obj.traverse((o) => {
            if (/^(overlay|shell cut)/i.test(o.name)) o.visible = false;
          });
          if (bag) {
            const wholeCenter = whole.getCenter(new THREE.Vector3());
            const wholeSize = whole.getSize(new THREE.Vector3());
            let front: Mesh | null = null;
            let bottle = false;
            obj.traverse((o) => {
              const m = o as Mesh;
              if (!m.isMesh) return;
              const mats = Array.isArray(m.material)
                ? m.material
                : [m.material];
              const hit = mats.find((x: Material) =>
                /front[_ ]?(panel|print)/i.test(x.name),
              );
              if (hit) {
                front = m;
                if (/print/i.test(hit.name)) bottle = true;
              }
            });
            if (front) {
              const c = new THREE.Box3()
                .setFromObject(front)
                .getCenter(new THREE.Vector3())
                .sub(wholeCenter);
              if (
                Math.hypot(c.x, c.z) >
                0.01 * Math.max(wholeSize.x, wholeSize.z)
              )
                obj.rotation.y = -Math.atan2(c.x, c.z);
            }
            // Glossy moulded bottles keep their own finish; woven bags/buckets go matte.
            if (!bottle)
              obj.traverse((o) => {
                const m = o as Mesh;
                if (!m.isMesh) return;
                for (const mat of Array.isArray(m.material)
                  ? m.material
                  : [m.material]) {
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
          }
          obj.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(obj);
          const center = box.getCenter(new THREE.Vector3());
          obj.position.set(-center.x, -box.min.y, -center.z);
          holder.scale.setScalar(size / (box.max.y - box.min.y));
          return holder;
        };

        // Prioritise the selected bag and its neighbours. Don't block the first
        // render on the other eight downloads, or continue fetching off screen.
        const pending = new Set(sources.keys());
        let inFlight = 0;
        let visible = false;
        let nearby = false;
        const loadBag = async (i: number) => {
          const source = sources[i];
          let object: Object3D | undefined;
          if (source.model) {
            try {
              const url = source.model;
              const { scene } = await (compact
                ? loader
                    .loadAsync(mobileProduct(url))
                    .catch(() => fullModel(url))
                : fullModel(url));
              if (disposed) return;
              object = normalise(scene, true, source.scale);
            } catch (error) {
              if (disposed) return;
              console.warn(
                "Could not load 3D product; using pack image",
                source.model,
                error,
              );
            }
          }
          if (!object) {
            const tex = await new THREE.TextureLoader().loadAsync(source.image);
            if (disposed) {
              tex.dispose();
              return;
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            textures.push(tex);
            const img = tex.image as { width: number; height: number };
            const height = source.scale ?? 1;
            object = new THREE.Mesh(
              new THREE.PlaneGeometry(
                (height * img.width) / img.height,
                height,
              ),
              new THREE.MeshBasicMaterial({
                map: tex,
                transparent: true,
                toneMapped: false,
                side: THREE.DoubleSide,
              }),
            );
            object.position.y = height / 2;
          }
          const bag = bags[i];
          bag.pivot.add(object);
          bag.wrapper.visible = bag.pivot.visible = true;
          bag.loadedAt =
            performance.now() - (i === live.current.activeIndex ? 600 : 0);
        };
        const pump = () => {
          while (!disposed && nearby && pending.size && inFlight < 2) {
            const active = live.current.activeIndex;
            const distance = (i: number) =>
              Math.min(mod(i - active, N), mod(active - i, N));
            const i = Array.from(pending).reduce((best, n) =>
              distance(n) < distance(best) ? n : best,
            );
            if (!visible && distance(i) > 0) break;
            pending.delete(i);
            inFlight++;
            loadBag(i)
              .catch(fail)
              .finally(() => {
                inFlight--;
                pump();
              });
          }
        };

        let width = 1;
        const resize = () => {
          const w = el.clientWidth || 1;
          const h = el.clientHeight || 1;
          width = w;
          renderer.setSize(w, h);
          camera.aspect = w / h;
          const t = Math.tan((FOV * Math.PI) / 360);
          const byHeight = 0.9 / t;
          const byWidth =
            Math.min(1.75, 1.2 + 0.4 * (w / h)) / (t * camera.aspect);
          const d =
            w < 600
              ? RING_RADIUS + Math.max(0.68 / t, 0.62 / (t * camera.aspect))
              : Math.max(byHeight, byWidth) + 0.6;
          camera.position.set(0, 0.45, d);
          camera.lookAt(0, 0.5, 0);
          camera.updateProjectionMatrix();
        };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(el);
        resize();

        let target = -live.current.activeIndex * step;
        ring.rotation.y = target;
        let dragging = false;
        let lastX = 0;
        let moved = 0;
        const down = (e: PointerEvent) => {
          dragging = true;
          moved = 0;
          lastX = e.clientX;
          canvas.setPointerCapture(e.pointerId);
          el.classList.add("is-dragging");
        };
        const move = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          lastX = e.clientX;
          moved += Math.abs(dx);
          ring.rotation.y += (dx / width) * 3.2;
          target = ring.rotation.y;
        };
        const up = (e: PointerEvent) => {
          if (!dragging) return;
          dragging = false;
          el.classList.remove("is-dragging");
          if (canvas.hasPointerCapture(e.pointerId))
            canvas.releasePointerCapture(e.pointerId);
          if (moved < 4) return;
          const k = Math.round(-ring.rotation.y / step);
          target = -k * step;
          live.current.onSelect(mod(k, N));
        };
        canvas.addEventListener("pointerdown", down);
        canvas.addEventListener("pointermove", move);
        canvas.addEventListener("pointerup", up);
        canvas.addEventListener("pointercancel", up);

        const preload = new IntersectionObserver(
          ([entry]) => {
            nearby = entry.isIntersecting;
            pump();
          },
          { rootMargin: "400px" },
        );
        preload.observe(el);
        const io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          pump();
        });
        io.observe(el);

        let last = performance.now();
        let raf = 0;
        let presented = false;
        canvas.addEventListener("webglcontextlost", fail);
        const frame = (now: number) => {
          raf = requestAnimationFrame(frame);
          if (!visible || document.hidden) {
            last = now;
            return;
          }
          const dt = Math.min((now - last) / 1000, 0.1);
          last = now;
          if (!dragging) {
            const desired = -live.current.activeIndex * step;
            if (Math.abs(shortest(desired - target)) > 0.001)
              target += shortest(desired - target);
            const k = reduced ? 14 : EASE;
            ring.rotation.y +=
              (target - ring.rotation.y) * (1 - Math.exp(-dt * k));
          }
          const t = now / 1000;
          for (const bag of bags) {
            const diff = shortest(bag.angle + ring.rotation.y);
            const prox = Math.max(0, Math.cos(diff)) ** 3;
            const appear = reduced
              ? 1
              : Math.min(1, Math.max(0, (now - bag.loadedAt) / 600));
            const eased = 1 - (1 - appear) ** 3;
            bag.pivot.scale.setScalar((0.84 + 0.22 * prox) * eased);
            const sway = reduced ? 0 : prox;
            bag.pivot.rotation.y = Math.sin(t * 0.8) * 0.14 * sway;
            bag.pivot.position.y = Math.sin(t * 1.2) * 0.025 * sway;
          }
          renderer.render(scene, camera);
          if (!presented && bags[live.current.activeIndex]?.pivot.visible) {
            presented = true;
            live.current.onReady?.();
          }
        };
        raf = requestAnimationFrame(frame);

        cleanup = () => {
          cancelAnimationFrame(raf);
          canvas.removeEventListener("webglcontextlost", fail);
          resizeObserver.disconnect();
          io.disconnect();
          preload.disconnect();
          canvas.removeEventListener("pointerdown", down);
          canvas.removeEventListener("pointermove", move);
          canvas.removeEventListener("pointerup", up);
          canvas.removeEventListener("pointercancel", up);
          scene.traverse((o) => {
            const m = o as Mesh;
            if (!m.isMesh) return;
            m.geometry.dispose();
            for (const mat of Array.isArray(m.material)
              ? m.material
              : [m.material]) {
              for (const v of Object.values(mat)) {
                if (v && (v as Texture).isTexture) (v as Texture).dispose();
              }
              mat.dispose();
            }
          });
          textures.forEach((t) => t.dispose());
          shadowTexture.dispose();
          envTarget?.dispose();
          renderer.dispose();
          canvas.remove();
        };
      } catch {
        fail();
      }
    }

    const begin = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true;
          begin.disconnect();
          start();
        }
      },
      { rootMargin: "120px 0px" },
    );
    begin.observe(el);
    return () => {
      disposed = true;
      begin.disconnect();
      cleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <div ref={host} className="bagRing" role="img" aria-label={label} />;
}
