"use client";
import { COLORS, GROUND_Y } from "./lib/journeyConfig";
import ConsultationOffice from "./ConsultationOffice";
import SamplingSite from "./SamplingSite";
import DeliverySite from "./DeliverySite";
import OptionalAsset from "./OptionalAsset";

export default function Environment() {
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
      <OptionalAsset>
        <SamplingSite />
      </OptionalAsset>
      <OptionalAsset>
        <DeliverySite />
      </OptionalAsset>
    </group>
  );
}
