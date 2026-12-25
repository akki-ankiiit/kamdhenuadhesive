"use client";

import "./RDFloorLayers.css";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const MODEL_URL = "/rd/tiled-floor.glb";

/*
 * Node elevations from the model. "assembled" matches frame 20 of the file's own animation;
 * "exploded" spreads the layers evenly so each one can be read on its own, with grout lifted
 * clear of the tiles to show its joint network.
 */
const LAYER_Y = {
  substrate: [0, 0],
  screed: [0.22, 0.58],
  adhesive: [0.268, 1.0],
  tile: [0.292, 1.4],
  grout: [0.292, 1.78],
};

// Layer thickness in model units, used to pin each number to the middle of its layer.
const LAYER_THICKNESS = { substrate: 0.22, screed: 0.06, adhesive: 0.011, tile: 0.012, grout: 0.012 };
// Width kept clear for the layer names.
const LABEL_COLUMN = 210;
const LABEL_SPACING = 54;
// The dark materials are lifted so they read against the navy section.
const BRIGHTEN = { substrate: 2.2, grout: 5 };
const CORNERS = [
  [1.2, 1.2],
  [1.2, -1.2],
  [-1.2, 1.2],
  [-1.2, -1.2],
];

// Top to bottom, the order a reader expects when looking down at a floor.
export const FLOOR_LAYER_IDS = ["grout", "tile", "adhesive", "screed", "substrate"];

const loadThree = () =>
  Promise.all([
    import("three"),
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/controls/OrbitControls.js"),
    import("three/examples/jsm/environments/RoomEnvironment.js"),
    import("three/examples/jsm/libs/meshopt_decoder.module.js"),
  ]);

export default function RDFloorLayers({ copy, children }) {
  const hostRef = useRef(null);
  const sceneApi = useRef(null);
  const [active, setActive] = useState("adhesive");
  const [hovered, setHovered] = useState(null);
  const [exploded, setExploded] = useState(false);
  const [status, setStatus] = useState("idle");

  // Build the scene once the section is close to the viewport.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;
    let disposed = false;
    let cleanup = () => {};

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const start = () => {
      setStatus("loading");
      loadThree()
        .then(([THREE, { GLTFLoader }, { OrbitControls }, { RoomEnvironment }, { MeshoptDecoder }]) => {
          if (disposed) return;

          const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          renderer.toneMapping = THREE.NeutralToneMapping;
          renderer.toneMappingExposure = 1;
          renderer.shadowMap.enabled = true;
          renderer.shadowMap.type = THREE.PCFShadowMap;
          renderer.domElement.className = "rd-floor__canvas";
          renderer.domElement.setAttribute("aria-hidden", "true");
          host.appendChild(renderer.domElement);

          const scene = new THREE.Scene();
          const pmrem = new THREE.PMREMGenerator(renderer);
          const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
          scene.environment = envTexture;
          scene.environmentIntensity = 0.55;

          scene.add(new THREE.HemisphereLight(0xffffff, 0xd9d4cc, 0.7));
          const key = new THREE.DirectionalLight(0xffffff, 1.6);
          key.position.set(3, 6, 2.5);
          key.castShadow = true;
          key.shadow.mapSize.set(1024, 1024);
          key.shadow.camera.left = -2.5;
          key.shadow.camera.right = 2.5;
          key.shadow.camera.top = 2.5;
          key.shadow.camera.bottom = -2.5;
          key.shadow.bias = -0.0008;
          key.shadow.radius = 4;
          scene.add(key);

          const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(12, 12),
            new THREE.ShadowMaterial({ color: 0x231b1c, opacity: 0.12 }),
          );
          ground.rotation.x = -Math.PI / 2;
          ground.position.y = -0.001;
          ground.receiveShadow = true;
          scene.add(ground);

          const camera = new THREE.PerspectiveCamera(26, 1, 1, 60);
          const controls = new OrbitControls(camera, renderer.domElement);
          controls.enableDamping = true;
          controls.dampingFactor = 0.07;
          controls.enablePan = false;
          controls.enableZoom = false;
          controls.rotateSpeed = 0.6;
          controls.minPolarAngle = 0.55;
          controls.maxPolarAngle = 1.35;
          if (window.matchMedia("(pointer: coarse)").matches) {
            renderer.domElement.style.touchAction = "pan-y";
          }

          const target = new THREE.Vector3(0, 0.8, 0);
          camera.position.set(5, 4.1, 5.5);
          controls.target.copy(target);

          const wide = window.matchMedia("(min-width: 1100px)");
          const resize = () => {
            const { clientWidth: w, clientHeight: h } = host;
            if (!w || !h) return;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            // Keep the whole stack in frame on narrow screens.
            camera.zoom = wide.matches ? Math.min(1, (w - LABEL_COLUMN) / (h * 1.02)) : 0.98;
            controls.target.y = w < 600 ? 0.7 : 0.8;
            // Centre the model over its button, leaving room for the layer names on desktop.
            const shift = 0.095 * h * camera.zoom + (wide.matches ? LABEL_COLUMN / 2 : 0);
            camera.setViewOffset(w, h, shift, 0, w, h);
            camera.updateProjectionMatrix();
          };
          resize();
          const ro = new ResizeObserver(resize);
          ro.observe(host);

          const layers = {};
          const state = { explode: 0 };

          new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(
            MODEL_URL,
            (gltf) => {
              if (disposed) return;
              const root = gltf.scene;
              root.traverse((obj) => {
                if (!obj.isMesh) return;
                obj.castShadow = true;
                obj.receiveShadow = true;
              });
              Object.keys(LAYER_Y).forEach((id) => {
                const node = root.getObjectByName(id);
                if (!node) return;
                const materials = [];
                node.traverse((obj) => {
                  if (!obj.isMesh) return;
                  // Each layer gets its own materials so it can fade independently.
                  const list = Array.isArray(obj.material) ? obj.material : [obj.material];
                  const cloned = list.map((m) => {
                    const c = m.clone();
                    c.color?.multiplyScalar(BRIGHTEN[id] ?? 1);
                    materials.push(c);
                    return c;
                  });
                  obj.material = Array.isArray(obj.material) ? cloned : cloned[0];
                  obj.userData.layer = id;
                });
                layers[id] = { node, materials, colors: materials.map((m) => m.color?.clone()), tint: { value: 1 } };
              });
              scene.add(root);
              applyExplode();
              setStatus("ready");
            },
            undefined,
            () => !disposed && setStatus("error"),
          );

          const applyExplode = () => {
            Object.entries(layers).forEach(([id, { node }]) => {
              const [a, b] = LAYER_Y[id];
              node.position.y = a + (b - a) * state.explode;
            });
          };

          const raycaster = new THREE.Raycaster();
          const pointer = new THREE.Vector2();
          let downAt = null;
          const pick = (event) => {
            const rect = renderer.domElement.getBoundingClientRect();
            pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
            raycaster.setFromCamera(pointer, camera);
            const hit = raycaster.intersectObjects(Object.values(layers).map((l) => l.node), true)[0];
            return hit?.object.userData.layer ?? null;
          };
          let lastHover = null;
          const onMove = (event) => {
            if (event.pointerType !== "mouse" || downAt) return;
            const id = pick(event);
            renderer.domElement.style.cursor = id ? "pointer" : "grab";
            if (id !== lastHover) {
              lastHover = id;
              setHovered(id);
            }
          };
          const onLeave = () => {
            lastHover = null;
            setHovered(null);
          };
          const onDown = (event) => {
            downAt = { x: event.clientX, y: event.clientY };
          };
          const onUp = (event) => {
            // A click, not a drag, selects a layer.
            if (downAt && Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y) < 5) {
              const id = pick(event);
              if (id) setActive(id);
            }
            downAt = null;
          };
          renderer.domElement.addEventListener("pointermove", onMove);
          renderer.domElement.addEventListener("pointerdown", onDown);
          renderer.domElement.addEventListener("pointerup", onUp);
          renderer.domElement.addEventListener("pointerleave", onLeave);

          // Pin each number to the corner of its layer that sits furthest right on screen.
          const labelEls = {};
          host.parentElement.querySelectorAll("[data-floor-label]").forEach((el) => {
            labelEls[el.dataset.floorLabel] = el;
          });
          const point = new THREE.Vector3();
          const placeLabels = () => {
            const { clientWidth: w, clientHeight: h } = host;
            let previousY = -Infinity;
            FLOOR_LAYER_IDS.forEach((id) => {
              const el = labelEls[id];
              const node = layers[id]?.node;
              if (!el || !node) return;
              const y = node.position.y + LAYER_THICKNESS[id] / 2;
              let best = null;
              CORNERS.forEach(([x, z]) => {
                point.set(x, y, z).project(camera);
                if (!best || point.x > best.x) best = { x: point.x, y: point.y };
              });
              const sx = (best.x * 0.5 + 0.5) * w;
              const sy = (-best.y * 0.5 + 0.5) * h;
              // Names keep a minimum distance; the leader tilts to reach its layer.
              const ly = Math.max(sy, previousY + LABEL_SPACING);
              previousY = ly;
              const dx = Math.max(12, w - LABEL_COLUMN - sx - 6);
              el.style.setProperty("--y", `${ly.toFixed(1)}px`);
              el.style.setProperty("--leader", `${Math.hypot(dx, ly - sy).toFixed(1)}px`);
              el.style.setProperty("--tilt", `${Math.atan2(ly - sy, dx).toFixed(4)}rad`);
              el.style.setProperty("--reveal", Math.max(0, (state.explode - 0.55) / 0.45).toFixed(3));
            });
          };

          let running = false;
          const render = () => {
            controls.update();
            renderer.render(scene, camera);
            placeLabels();
          };
          const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !running) {
              running = true;
              renderer.setAnimationLoop(render);
            } else if (!entry.isIntersecting && running) {
              running = false;
              renderer.setAnimationLoop(null);
            }
          });
          io.observe(host);

          const dur = (s) => (reducedMotion ? 0 : s);

          sceneApi.current = {
            setFocus(id) {
              Object.entries(layers).forEach(([layerId, layer]) => {
                gsap.to(layer.tint, {
                  value: !id || id === layerId ? 1 : 0.62,
                  duration: dur(0.35),
                  ease: "power2.out",
                  overwrite: true,
                  onUpdate: () => layer.materials.forEach((m, n) => m.color?.copy(layer.colors[n]).multiplyScalar(layer.tint.value)),
                });
              });
            },
            setExploded(value) {
              gsap.to(state, {
                explode: value ? 1 : 0,
                duration: dur(1.8),
                ease: "power3.inOut",
                onUpdate: applyExplode,
                overwrite: true,
              });
            },
          };

          cleanup = () => {
            io.disconnect();
            ro.disconnect();
            renderer.setAnimationLoop(null);
            renderer.domElement.removeEventListener("pointermove", onMove);
            renderer.domElement.removeEventListener("pointerdown", onDown);
            renderer.domElement.removeEventListener("pointerup", onUp);
            renderer.domElement.removeEventListener("pointerleave", onLeave);
            gsap.killTweensOf(state);
            Object.values(layers).forEach(({ tint }) => gsap.killTweensOf(tint));
            controls.dispose();
            scene.traverse((obj) => {
              if (obj.geometry) obj.geometry.dispose();
              const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
              mats.forEach((m) => {
                Object.values(m).forEach((v) => v?.isTexture && v.dispose());
                m.dispose();
              });
            });
            envTexture.dispose();
            pmrem.dispose();
            renderer.dispose();
            renderer.domElement.remove();
            sceneApi.current = null;
          };
        })
        .catch(() => !disposed && setStatus("error"));
    };

    start();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  // Open the stack the first time the section is in view, so the layers are obvious without a click.
  useEffect(() => {
    if (status !== "ready") return undefined;
    const host = hostRef.current;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setExploded(true);
      },
      { threshold: 0.5 },
    );
    io.observe(host);
    return () => io.disconnect();
  }, [status]);

  useEffect(() => {
    sceneApi.current?.setExploded(exploded);
  }, [exploded, status]);

  const focus = hovered ?? active;
  useEffect(() => {
    sceneApi.current?.setFocus(focus);
  }, [focus, status]);


  const select = (id) => {
    setActive(id);
    setExploded(true);
  };

  const layerList = FLOOR_LAYER_IDS.map((id) => ({ id, ...copy.layers[id] }));

  return (
    <div className="rd-floor">
      <div className="rd-floor__intro">
        {children}
        <div className="rd-floor__details" aria-live="polite">
          {layerList.map((layer) => (
            <div key={layer.id} className={`rd-floor__detail${active === layer.id ? " is-active" : ""}`}>
              <h3 className="rd-floor__detail-name">{layer.name}</h3>
              <p>{layer.text}</p>
              {layer.product ? (
                <a className="rd-floor__product" href={layer.product.href}>
                  {layer.product.label}
                </a>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className={`rd-floor__stage is-${status}${exploded ? " is-open" : ""}`}>
        <div
          ref={hostRef}
          data-asset-pending={status === "idle" || status === "loading" ? "floor" : undefined}
          className={`rd-floor__canvas-host is-${status}`}
          role="img"
          aria-label={copy.stageLabel}
        />
        {status !== "ready" ? (
          <p className="rd-floor__status">{status === "error" ? copy.error : copy.loading}</p>
        ) : (
          <div className="rd-floor__controls">
            <button type="button" className="rd-floor__toggle" onClick={() => setExploded((v) => !v)}>
              {exploded ? copy.assemble : copy.explode}
            </button>
            <span className="rd-floor__hint">{copy.hint}</span>
          </div>
        )}
        <div className="rd-floor__labels" role="group" aria-label={copy.listLabel}>
          {layerList.map((layer) => (
            <button
              key={layer.id}
              type="button"
              data-floor-label={layer.id}
              className={`rd-floor__label${active === layer.id ? " is-active" : ""}${hovered === layer.id ? " is-hover" : ""}`}
              aria-pressed={active === layer.id}
              onMouseEnter={() => setHovered(layer.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => select(layer.id)}
            >
              <span className="rd-floor__label-name">{layer.name}</span>
              <span className="rd-floor__label-size">{layer.size}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
