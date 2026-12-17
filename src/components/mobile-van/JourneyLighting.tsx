/* eslint-disable react-hooks/immutability -- imperative three.js scene objects are mutated by design */
"use client";
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Color, DirectionalLight, PMREMGenerator } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { COLORS, RENDER } from "./lib/journeyConfig";

/** Soft neutral room reflection, one key light that carries the shadow map, and a little fill. */
export default function JourneyLighting({
  mobile,
  keyRef,
}: {
  mobile: boolean;
  keyRef: React.RefObject<DirectionalLight | null>;
}) {
  const { gl, scene } = useThree();

  useEffect(() => {
    if (
      !gl.extensions.has("EXT_color_buffer_float") &&
      !gl.extensions.has("EXT_color_buffer_half_float")
    )
      return;
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.12, 0.1, 100, {
      size: mobile ? 64 : 256,
    });
    scene.environment = target.texture;
    room.dispose();
    scene.environmentIntensity = RENDER.environment;
    scene.background = null;

    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, mobile]);
  const size = mobile ? RENDER.shadowMobile : RENDER.shadowDesktop;
  const extent = 34;
  return (
    <>
      <hemisphereLight
        args={[new Color("#ffffff"), new Color(COLORS.ground), RENDER.fill]}
      />
      <directionalLight
        ref={keyRef}
        position={RENDER.key}
        intensity={RENDER.intensity}
        color="#fff6e8"
        castShadow
        shadow-mapSize={[size, size]}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={3}
      />
    </>
  );
}
