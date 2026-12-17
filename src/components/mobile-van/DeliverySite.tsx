"use client";
import { useMemo } from "react";
import {
  Block,
  Box,
  MAT,
  BagPallet,
  BagRow,
  BAG_MODELS,
  Shrubs,
  StopAnchor,
} from "./scenery";
import { GROUND_Y } from "./lib/journeyConfig";

/** Destination 03: the completed residence, its stone driveway, and pallets ready to unload. */
export default function DeliverySite() {
  const shrubs = useMemo(
    () => [
      ...Array.from({ length: 7 }, (_, i) => ({
        x: 8.3,
        z: -6 + i * 1.9,
        w: 1.0,
        h: 0.75,
      })),
      ...Array.from({ length: 4 }, (_, i) => ({
        x: 8.3,
        z: 11 + i * 1.7,
        w: 1.0,
        h: 0.75,
      })),
    ],
    [],
  );

  const stoneSlabs = useMemo(() => Array.from({ length: 5 }, (_, i) => i), []);
  return (
    <StopAnchor index={2}>
      <group>
        {/* apron and driveway paved in large-format stone */}
        <Block
          size={[5.6, 0.1, 26]}
          at={[4.9, 4]}
          material={MAT.concreteDark}
          lift={0.03}
        />
        <group position={[-5, 0, -7]}>
          {stoneSlabs.map((i) => (
            <Block
              key={i}
              size={[7.4, 0.07, 2.9]}
              at={[11.4, 2.4 + i * 3.0 - 8]}
              material={i % 2 ? MAT.stone : MAT.marble}
              lift={0.04}
            />
          ))}
          <Block
            size={[5, 0.07, 8]}
            at={[20, 1.8]}
            material={MAT.stone}
            lift={0.04}
          />
          {/* lower volume */}
          <Block size={[10, 3.3, 13]} at={[21.5, 2]} material={MAT.warmWhite} />
          <Block
            size={[10.6, 0.3, 13.6]}
            at={[21.5, 2]}
            material={MAT.concrete}
            lift={3.3}
          />
          {/* cantilevered upper volume clad in stone */}
          <Block
            size={[8, 3.1, 11]}
            at={[20.2, 4.2]}
            material={MAT.stone}
            lift={3.6}
          />
          <Block
            size={[8.6, 0.3, 11.6]}
            at={[20.2, 4.2]}
            material={MAT.concrete}
            lift={6.7}
          />
          {/* glazing and timber screen */}
          <Box
            size={[0.12, 2.5, 6.4]}
            position={[16.45, GROUND_Y + 1.6, -0.6]}
            material={MAT.glass}
          />
          <Box
            size={[0.12, 2.2, 5.8]}
            position={[16.2, GROUND_Y + 5.3, 4.6]}
            material={MAT.glass}
          />
          {Array.from({ length: 12 }, (_, i) => (
            <Box
              key={i}
              size={[0.1, 2.6, 0.12]}
              position={[16.55, GROUND_Y + 1.7, 4.4 + i * 0.4]}
              material={MAT.timber}
            />
          ))}
          {Array.from({ length: 14 }, (_, i) => (
            <Box
              key={i}
              size={[0.14, 2.65, 0.055]}
              position={[16.31, GROUND_Y + 1.6, -3.8 + i * 0.49]}
              material={MAT.timberDark}
            />
          ))}
          <Block
            size={[2.4, 0.19, 9]}
            at={[15.25, 3]}
            material={MAT.warmWhite}
            lift={3.3}
          />
          <Block
            size={[0.12, 0.94, 9]}
            at={[14.1, 3]}
            material={MAT.glass}
            lift={3.5}
          />
          <Block
            size={[0.13, 0.05, 9]}
            at={[14.1, 3]}
            material={MAT.steel}
            lift={4.44}
          />
          {/* garage opening */}
          <Box
            size={[0.12, 2.4, 3.2]}
            position={[16.45, GROUND_Y + 1.5, 7.2]}
            material={MAT.timberDark}
          />
          {/* entrance canopy and a boundary wall */}
          <Block
            size={[2.4, 0.18, 3.8]}
            at={[15.2, 4.6]}
            material={MAT.concrete}
            lift={2.9}
          />
        </group>
        <Block size={[0.3, 0.55, 8]} at={[7.2, 2]} material={MAT.stone} />
        <Shrubs spots={shrubs} />

        {/* pallets of the confirmed order, ready to unload behind the van */}
        <group position={[0, 0, -2.6]}>
          <BagPallet
            at={[4.2, -3.4]}
            yaw={0.08}
            model={BAG_MODELS.k60}
            layers={7}
          />
          <BagPallet
            at={[4.4, -5.2]}
            yaw={-0.06}
            model={BAG_MODELS.k80}
            layers={6}
          />
          <BagPallet
            at={[5.7, -4.3]}
            yaw={0.02}
            model={BAG_MODELS.k90}
            layers={7}
          />
          <BagPallet
            at={[6.0, -2.4]}
            yaw={0.12}
            model={BAG_MODELS.k80}
            layers={5}
          />
          <BagPallet
            at={[6.0, -0.6]}
            yaw={-0.04}
            model={BAG_MODELS.grout}
            layers={5}
            height={0.42}
            thickness={0.09}
          />
        </group>
        <BagRow
          at={[8.2, -6.2]}
          models={[
            BAG_MODELS.k60,
            BAG_MODELS.k80,
            BAG_MODELS.k90,
            BAG_MODELS.grout,
          ]}
          count={8}
        />
      </group>
    </StopAnchor>
  );
}
