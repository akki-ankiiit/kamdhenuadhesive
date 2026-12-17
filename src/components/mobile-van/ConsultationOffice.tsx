"use client";
import { useMemo } from "react";
import { Block, Box, MAT, Shrubs, StopAnchor } from "./scenery";
import { GROUND_Y } from "./lib/journeyConfig";

/** Destination 01: a minimal architectural consultation office on the left of the road. */
export default function ConsultationOffice() {
  const shrubs = useMemo(
    () => [
      ...[-3.4, -1.2, 1.0, 3.2, 5.4].map((z, i) => ({
        x: 9.3,
        z: z + 1.8,
        w: 1.1 + (i % 2) * 0.25,
        h: 0.7,
      })),
      ...[-6, 8.2, 10.4].map((z) => ({ x: 6.8, z, w: 1.3, h: 0.85 })),
    ],
    [],
  );

  return (
    <StopAnchor index={0}>
      <group position={[0, 0, -4]}>
        {/* paved forecourt from the kerb to the entrance */}
        <Block
          size={[8, 0.1, 22]}
          at={[5.9, 2]}
          material={MAT.stone}
          lift={0.04}
        />
        {/* podium and main volume */}
        <Block size={[10, 0.3, 17]} at={[14.3, 2]} material={MAT.concrete} />
        <Block
          size={[7.6, 4.1, 13]}
          at={[15.6, 2]}
          material={MAT.warmWhite}
          lift={0.3}
        />
        {/* roof slab with a deep overhang toward the road */}
        <Block
          size={[10, 0.35, 15]}
          at={[14.4, 2]}
          material={MAT.concrete}
          lift={4.4}
        />
        {/* glazing on the road elevation */}
        <Box
          size={[0.12, 2.7, 4.6]}
          position={[11.74, GROUND_Y + 1.75, -2.6]}
          material={MAT.glass}
        />
        <Box
          size={[0.12, 2.7, 4.6]}
          position={[11.74, GROUND_Y + 1.75, 6.6]}
          material={MAT.glass}
        />
        <Box
          size={[0.2, 3.3, 0.2]}
          position={[11.7, GROUND_Y + 1.95, 2]}
          material={MAT.timberDark}
        />
        <Box
          size={[0.2, 3.3, 0.2]}
          position={[11.7, GROUND_Y + 1.95, -5]}
          material={MAT.timberDark}
        />
        <Box
          size={[0.2, 3.3, 0.2]}
          position={[11.7, GROUND_Y + 1.95, 9]}
          material={MAT.timberDark}
        />
        {[-4.7, -3.5, -2.3, -1.1, 4.6, 5.8, 7, 8.2].map((z) => (
          <Box
            key={z}
            size={[0.14, 2.76, 0.055]}
            position={[11.62, GROUND_Y + 1.75, z]}
            material={MAT.steel}
          />
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <Box
            key={i}
            size={[0.32, 0.038, 14.8]}
            position={[9.58, GROUND_Y + 3.35 + i * 0.068, 2]}
            material={MAT.timberDark}
          />
        ))}
        {/* entrance: stone steps and a recessed timber door */}
        <Block
          size={[1.0, 0.16, 3]}
          at={[9.9, 2]}
          material={MAT.stone}
          lift={0.04}
        />
        <Block
          size={[1.0, 0.32, 2.6]}
          at={[10.8, 2]}
          material={MAT.stone}
          lift={0.04}
        />
        <Box
          size={[0.12, 2.5, 1.5]}
          position={[11.74, GROUND_Y + 1.6, 2]}
          material={MAT.timber}
        />
        <Box
          size={[1.2, 0.18, 3]}
          position={[11.2, GROUND_Y + 3.4, 2]}
          material={MAT.warmWhite}
        />
        {/* tall stone side wall */}
        <Block
          size={[3.2, 5.0, 0.5]}
          at={[13.4, -6.6]}
          material={MAT.stone}
          lift={0.3}
        />
        {/* concrete planter boxes along the facade */}
        <Block
          size={[1.2, 0.5, 14]}
          at={[9.2, 1.8]}
          material={MAT.concreteDark}
          lift={0.04}
        />
        <Shrubs spots={shrubs} />
      </group>
    </StopAnchor>
  );
}
