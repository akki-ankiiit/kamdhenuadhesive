"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import "./RDFloorLayers.css";

export const MODEL_URL = "/rd/tiled-floor.glb";

export const LAYERS = [
  {
    id: "grout",
    title: "Grout joints",
    text: "Grout fills the narrow spaces between tiles. Joint width and depth determine how much material you need.",
  },
  {
    id: "tile",
    title: "Tile slabs",
    text: "The visible surface takes foot traffic. Check tile flatness and the layout of cut edges before fixing.",
  },
  {
    id: "adhesive",
    title: "Adhesive bed",
    text: "A notched trowel forms parallel ridges. Pressing the tile across them helps close gaps beneath the slab.",
  },
  {
    id: "screed",
    title: "Prepared substrate",
    text: "A clean, level surface gives the adhesive consistent contact. Correct high spots and depressions before tiling.",
  },
  {
    id: "substrate",
    title: "Concrete base",
    text: "The supporting base carries the installation. Assess cracks, moisture and movement before preparing the surface.",
  },
];

// Fallback heights (metres) if the file's own layer metadata is missing.
const FALLBACK = {
  grout: [0.292, 1.142],
  tile: [0.292, 1.142],
  adhesive: [0.28, 0.84],
  screed: [0.22, 0.49],
  substrate: [0, 0],
};

export default function RDFloorLayers() {
  const stageRef = useRef(null);
  const tagRefs = useRef({});
  const api = useRef({ select: () => {}, toggle: () => {} });
  const [picked, setPicked] = useState(-1);
  const [hovered, setHovered] = useState(-1);
  const [opened, setOpened] = useState(0);
  const [forced, setForced] = useState([]);
  const itemRefs = useRef([]);
  const autoSeparated = useRef(false);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const isOpenItem = (i) => i < opened || forced.includes(i);
  const focus = hovered >= 0 ? hovered : picked >= 0 ? picked : opened - 1;
  useEffect(() => {
    api.current.select(focus);
  }, [focus]);

  const onReady = useCallback(() => setReady(true), []);

  // Open the layers one at a time as they pass the middle of the screen; they stay open.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOpened(LAYERS.length);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.45;
      let count = 0;
      itemRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top < line) count = i + 1;
      });
      setOpened((prev) => (prev === count ? prev : count));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // The first layer opening also separates the model, once, so each layer can be seen as it is explained.
  useEffect(() => {
    if (!ready || opened < 1 || autoSeparated.current) return;
    autoSeparated.current = true;
    api.current.toggle(true);
  }, [ready, opened]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let disposed = false;
    let started = false;
    let cleanup = () => {};
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    async function start() {
      if (started) return;
      started = true;
      const canvas = document.createElement("canvas");
      if (!canvas.getContext("webgl2")) return;
      const [THREE, { GLTFLoader }, { MeshoptDecoder }, { RoomEnvironment }, { gsap }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/loaders/GLTFLoader.js"),
        import("three/examples/jsm/libs/meshopt_decoder.module.js"),
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("gsap"),
      ]);
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.toneMapping = THREE.NeutralToneMapping;
      stage.prepend(renderer.domElement);
      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = env.texture;
      scene.environmentIntensity = 0.55;
      scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d0c4, 0.9));
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(3, 5, 4);
      const rim = new THREE.DirectionalLight(0xfff1de, 0.5);
      rim.position.set(-4, 2, -3);
      scene.add(key, rim);
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

      const turntable = new THREE.Group();
      scene.add(turntable);

      const loader = new GLTFLoader();
      loader.setMeshoptDecoder(MeshoptDecoder);
      let gltf;
      try {
        gltf = await loader.loadAsync(MODEL_URL);
      } catch {
        return;
      }
      if (disposed) return;
      const model = gltf.scene;
      turntable.add(model);

      const layers = LAYERS.map((l) => {
        const node = model.getObjectByName(l.id);
        const x = node?.userData || {};
        const [a, e] = FALLBACK[l.id];
        const assembled = typeof x.assembled_z_m === "number" ? x.assembled_z_m : a;
        const exploded = typeof x.exploded_z_m === "number" ? x.exploded_z_m : e;
        const mats = new Set();
        node?.traverse((o) => {
          if (!o.isMesh) return;
          o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
            m.userData.base = m.opacity;
            mats.add(m);
          });
        });
        return { id: l.id, node, assembled, exploded, mats: [...mats], opacity: 1 };
      }).filter((l) => l.node);

      // Grout shares the tile's plane in the file, which hides it; lift it clear above the tiles.
      const tileL = layers.find((l) => l.id === "tile");
      const groutL = layers.find((l) => l.id === "grout");
      if (tileL && groutL) groutL.exploded = tileL.exploded + 0.55;

      // Centre the model once, in its exploded pose, so the turntable spins about its middle.
      layers.forEach((l) => (l.node.position.y = l.exploded));
      const box = new THREE.Box3().setFromObject(model);
      const centre = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      model.position.set(-centre.x, -centre.y, -centre.z);
      const radius = Math.max(size.x, size.z) * 0.5;
      const setT = (t) => {
        layers.forEach((l) => (l.node.position.y = l.assembled + (l.exploded - l.assembled) * t));
      };
      setT(0);
      // After the layers close up the stack is much shorter than the exploded view.
      const state = { t: 0, rot: -0.65, vel: 0, drag: false, focus: 0, visible: true, openedOnce: false };

      const resize = () => {
        const w = stage.clientWidth || 1;
        const h = stage.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const fov = (camera.fov * Math.PI) / 360;
        const half = Math.max(size.x, size.z) * 0.78 + 0.2;
        const fitW = half / (Math.tan(fov) * Math.min(camera.aspect, 1.4));
        const fitH = (size.y * 0.5 + half * 0.55) / Math.tan(fov);
        const d = Math.max(fitW, fitH) * 1.1;
        camera.position.set(d * 0.5, d * 0.42, d * 0.76);
        camera.lookAt(0, -size.y * 0.04, 0);
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(stage);

      const applyFocus = (i) => {
        state.focus = i;
        layers.forEach((l) => {
          const target = 1;
          gsap.to(l, {
            opacity: target,
            duration: 0.45,
            ease: "power2.out",
            onUpdate: () =>
              l.mats.forEach((m) => {
                m.transparent = l.opacity < 0.999;
                m.opacity = l.opacity * (m.userData.base ?? 1);
                m.depthWrite = l.opacity > 0.6;
              }),
          });
        });
        tagEls.forEach((el, idx) => el && (idx === i ? el.setAttribute("data-on", "") : el.removeAttribute("data-on")));
      };
      const tagEls = LAYERS.map((l) => tagRefs.current[l.id]);
      api.current.select = applyFocus;
      applyFocus(-1);

      const goTo = (target) => {
        state.openedOnce = true;
        gsap.killTweensOf(state);
        isOpen = target === 1;
        setOpen(isOpen);
        if (reduced) {
          state.t = target;
          setT(target);
          return;
        }
        gsap.to(state, {
          t: target,
          duration: 1.8,
          ease: "power3.inOut",
          onUpdate: () => setT(state.t),
        });
      };
      api.current.toggle = (next) => goTo(next ? 1 : 0);

      const tmp = new THREE.Vector3();
      const project = () => {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        layers.forEach((l, i) => {
          const el = tagEls[i];
          if (!el) return;
          // grout shares the tile's plane, so it is tagged at the front corner instead of the right edge
          if (l.id === "grout") tmp.set(radius * 1.05, 0, 0);
          else tmp.set(radius * 1.05, 0, 0);
          l.node.localToWorld(tmp);
          const p = tmp.project(camera);
          const x = (p.x * 0.5 + 0.5) * w;
          const y = (-p.y * 0.5 + 0.5) * h;
          el.style.transform = `translate(${x}px, ${y}px)`;
        });
      };

      // pointer drag to turn the stack
      let lastX = 0;
      let moved = 0;
      let isOpen = false;
      const down = (e) => {
        if (e.target.closest("button")) return;
        state.drag = true;
        moved = 0;
        lastX = e.clientX;
        stage.setPointerCapture?.(e.pointerId);
      };
      const move = (e) => {
        if (!state.drag) return;
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        moved += Math.abs(dx);
        state.rot += dx * 0.008;
        state.vel = dx * 0.008;
      };
      const up = (e) => {
        if (!state.drag) return;
        state.drag = false;
        if (e.type === "pointerup" && moved < 5) api.current.toggle(!isOpen);
      };
      stage.addEventListener("pointerdown", down);
      stage.addEventListener("pointermove", move);
      stage.addEventListener("pointerup", up);
      stage.addEventListener("pointercancel", up);

      const io = new IntersectionObserver(
        ([entry]) => {
          state.visible = entry.isIntersecting;
        },
        { threshold: [0] },
      );
      io.observe(stage);

      let raf = 0;
      let last = performance.now();
      const frame = (now) => {
        raf = requestAnimationFrame(frame);
        if (!state.visible) {
          last = now;
          return;
        }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!state.drag) {
          state.rot += state.vel;
          state.vel *= 0.92;
          if (!reduced && state.openedOnce) state.rot += dt * 0.12;
        }
        turntable.rotation.y = state.rot;
        project();
        renderer.render(scene, camera);
      };
      raf = requestAnimationFrame(frame);
      onReady();

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        gsap.killTweensOf(state);
        layers.forEach((l) => gsap.killTweensOf(l));
        stage.removeEventListener("pointerdown", down);
        stage.removeEventListener("pointermove", move);
        stage.removeEventListener("pointerup", up);
        stage.removeEventListener("pointercancel", up);
        scene.traverse((o) => {
          if (!o.isMesh) return;
          o.geometry?.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
            Object.values(m).forEach((v) => v?.isTexture && v.dispose());
            m.dispose();
          });
        });
        env.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    }

    // load the scene only when the section is near the viewport
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          near.disconnect();
          start();
        }
      },
      { rootMargin: "300px" },
    );
    near.observe(stage);
    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, [onReady]);

  return (
    <div className="rdfl">
      <div className="rdfl__side">
      <div
        ref={stageRef}
        className="rdfl__stage"
        data-ready={ready || undefined}
        data-open={open || undefined}
        role="button"
        tabIndex={0}
        aria-pressed={open}
        aria-label={
          (open ? "Assemble" : "Separate") +
          " the layers of a tiled floor: grout, tile, adhesive, prepared substrate and concrete"
        }
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && ready) {
            e.preventDefault();
            api.current.toggle(!open);
          }
        }}
      >
        <div className="rdfl__poster" aria-hidden="true">
          Loading 3D model
        </div>
        {LAYERS.map((l, i) => (
          <button
            key={l.id}
            type="button"
            ref={(el) => (tagRefs.current[l.id] = el)}
            className="rdfl__tag"
            aria-label={l.title}
            onClick={() => setPicked(i)}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(-1)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(-1)}
          >
            {i + 1}
            <span>{l.title}</span>
          </button>
        ))}
      </div>
      <p className="rdfl__hint" aria-live="polite">
        {open ? "Click the model to assemble it" : "Click the model to separate the layers"}
      </p>
      </div>
      <ol className="rdfl__list">
        {LAYERS.map((l, i) => {
          const on = isOpenItem(i);
          return (
            <li
              key={l.id}
              ref={(el) => (itemRefs.current[i] = el)}
              className="rdfl__item"
              data-open={on || undefined}
              data-on={focus === i || undefined}
              style={{ "--i": i }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(-1)}
            >
              <button
                type="button"
                className="rdfl__head"
                aria-expanded={on}
                aria-controls={"rdfl-" + l.id}
                onClick={() => {
                  setPicked(i);
                  setForced((f) => (f.includes(i) ? f : [...f, i]));
                }}
                onFocus={() => setHovered(i)}
                onBlur={() => setHovered(-1)}
              >
                <span className="rdfl__num">{String(i + 1).padStart(2, "0")}</span>
                <span className="rdfl__name">{l.title}</span>
              </button>
              <div id={"rdfl-" + l.id} className="rdfl__panel" role="region" aria-label={l.title}>
                <div>
                  <p>{l.text}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
