"use client";
import { useCallback, useEffect, useState } from "react";
import { COLORS, GROUND_Y } from "./lib/journeyConfig";
import ConsultationOffice from "./ConsultationOffice";
import SamplingSite from "./SamplingSite";
import DeliverySite from "./DeliverySite";
import OptionalAsset from "./OptionalAsset";

function Mounted({ done }: { done: () => void }) {
  useEffect(done, [done]);
  return null;
}

export default function Environment({ onReady }: { onReady: () => void }) {
  const [sampling, setSampling] = useState(false);
  const [delivery, setDelivery] = useState(false);
  const sampled = useCallback(() => setSampling(true), []);
  const delivered = useCallback(() => setDelivery(true), []);
  useEffect(() => {
    if (sampling && delivery) onReady();
  }, [sampling, delivery, onReady]);
  return (
    <group name="Environment">
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, GROUND_Y - 0.002, 0]}
        receiveShadow
      >
        <planeGeometry args={[900, 900]} />
        <meshStandardMaterial color={COLORS.ground} roughness={1} />
      </mesh>
      <ConsultationOffice />
      <OptionalAsset onFailure={sampled}>
        <SamplingSite />
        <Mounted done={sampled} />
      </OptionalAsset>
      <OptionalAsset onFailure={delivered}>
        <DeliverySite />
        <Mounted done={delivered} />
      </OptionalAsset>
    </group>
  );
}
