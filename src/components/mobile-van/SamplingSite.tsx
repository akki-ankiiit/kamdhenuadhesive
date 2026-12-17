"use client";
import { useMemo } from "react";
import {
  Block,
  Box,
  MAT,
  Pallet,
  ProductBag,
  BagPallet,
  BAG_MODELS,
  StopAnchor,
} from "./scenery";
import { GROUND_Y } from "./lib/journeyConfig";

const COLUMN_X = [11.5, 16.5, 21.5];
const COLUMN_Z = [-4, 3, 10];

/** Destination 02: a residential construction site with a sampling table beside the van. */
export default function SamplingSite() {
  const slabs = useMemo(() => Array.from({ length: 9 }, (_, i) => i), []);
  return (
    <StopAnchor index={1}>
      <group>
        {/* stabilised ground and a rough concrete pad */}
        <Block
          size={[9, 0.08, 24]}
          at={[6.2, 2]}
          material={MAT.concreteDark}
          lift={0.02}
        />
        <Block size={[14, 0.2, 16]} at={[17.5, 3]} material={MAT.concrete} />

        {/* unfinished villa: columns, two slabs, part-built walls */}
        {COLUMN_X.map((x) =>
          COLUMN_Z.map((z) => (
            <Block
              key={`${x}-${z}`}
              size={[0.5, 3.4, 0.5]}
              at={[x, z]}
              material={MAT.concrete}
              lift={0.2}
            />
          )),
        )}
        <Block
          size={[11.4, 0.32, 14.4]}
          at={[16.5, 3]}
          material={MAT.concrete}
          lift={3.6}
        />
        {COLUMN_X.slice(1).map((x) =>
          COLUMN_Z.slice(0, 2).map((z) => (
            <Block
              key={`u-${x}-${z}`}
              size={[0.5, 3.2, 0.5]}
              at={[x, z]}
              material={MAT.concrete}
              lift={3.9}
            />
          )),
        )}
        <Block
          size={[0.36, 3.3, 8.4]}
          at={[22, 3]}
          material={MAT.warmWhite}
          lift={0.2}
        />
        <Block
          size={[5.4, 3.3, 0.36]}
          at={[19, 10.2]}
          material={MAT.warmWhite}
          lift={0.2}
        />
        <Block
          size={[0.36, 1.5, 5.6]}
          at={[11.7, 5]}
          material={MAT.warmWhite}
          lift={0.2}
        />
        <Block
          size={[5.0, 0.9, 0.36]}
          at={[14.4, -4.2]}
          material={MAT.concreteDark}
          lift={0.2}
        />

        {/* scaffold bay on the road side of the slab */}
        {[-4, -1.5, 1].map((z) => (
          <Block
            key={z}
            size={[0.08, 4.2, 0.08]}
            at={[10.2, z]}
            material={MAT.steel}
            lift={0.2}
          />
        ))}
        {[1.2, 2.4, 3.6].map((y) => (
          <Box
            key={y}
            size={[0.08, 0.08, 5]}
            position={[10.2, GROUND_Y + y, -1.5]}
            material={MAT.steel}
          />
        ))}

        {/* stacked marble slabs on a timber bearer, left of the villa */}
        <Block size={[1.8, 0.14, 3.2]} at={[9.2, 14.2]} material={MAT.timber} />
        {slabs.map((i) => (
          <Block
            key={i}
            size={[1.6, 0.04, 3.0]}
            at={[9.2, 14.2]}
            material={i % 3 === 0 ? MAT.stone : MAT.marble}
            lift={0.14 + i * 0.045}
          />
        ))}
        {/* tile pallets */}
        <Pallet at={[8.4, -5.6]} />
        {[0, 1, 2].map((i) => (
          <Block
            key={i}
            size={[0.9, 0.16, 0.9]}
            at={[8.4, -5.6]}
            material={i === 1 ? MAT.tileAccent : MAT.tile}
            lift={0.15 + i * 0.17}
          />
        ))}

        {/* sampling table beside the van, ahead of the nose, with a shade */}
        <group
          position={[5.5, GROUND_Y + 0.1, 1.9]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          {[-0.85, 0.85].flatMap((x) =>
            [-0.4, 0.4].map((z) => (
              <Box
                key={`${x}${z}`}
                size={[0.06, 0.82, 0.06]}
                position={[x, 0.41, z]}
                material={MAT.steel}
              />
            )),
          )}
          <Box
            size={[1.9, 0.05, 0.95]}
            position={[0, 0.84, 0]}
            material={MAT.timber}
          />
          <Box
            size={[1.9, 0.01, 0.95]}
            position={[0, 0.88, 0]}
            material={MAT.warmWhite}
          />
          {/* tile samples */}
          {[-0.62, -0.3, 0.02].map((x, i) => (
            <Box
              key={x}
              size={[0.28, 0.018, 0.28]}
              position={[x, 0.9, -0.22]}
              material={i === 1 ? MAT.tileAccent : MAT.tile}
            />
          ))}
          <Box
            size={[0.28, 0.018, 0.28]}
            position={[-0.46, 0.92, 0.2]}
            rotation={[0, 0.4, 0]}
            material={MAT.marble}
          />
          <Box
            size={[0.28, 0.018, 0.28]}
            position={[-0.12, 0.92, 0.22]}
            rotation={[0, -0.3, 0]}
            material={MAT.stone}
          />
          <Box
            size={[0.32, 0.012, 0.12]}
            position={[0.24, 0.9, 0.32]}
            material={MAT.steel}
          />
          <Box
            size={[0.2, 0.055, 0.045]}
            position={[0.24, 0.94, 0.32]}
            material={MAT.timberDark}
          />
          {/* shade */}
          {[-1.6, 1.6].flatMap((x) =>
            [-1.3, 1.3].map((z) => (
              <Box
                key={`p${x}${z}`}
                size={[0.05, 2.6, 0.05]}
                position={[x, 1.3, z]}
                material={MAT.steel}
              />
            )),
          )}
          <Box
            size={[3.5, 0.06, 2.9]}
            position={[0, 2.62, 0]}
            material={MAT.canvas}
          />
          {/* real product packs */}
          <group position={[0.63, 0.89, 0.1]}>
            <ProductBag
              model={BAG_MODELS.k60}
              position={[0, 0, 0]}
              yaw={0.08}
              lying={false}
              height={0.72}
            />
          </group>
          <group position={[0.19, 0.89, 0]}>
            <ProductBag
              model={BAG_MODELS.grout}
              position={[0, 0, 0]}
              yaw={-0.12}
              lying={false}
              height={0.45}
            />
          </group>
        </group>
        <BagPallet
          at={[4.8, 5.6]}
          yaw={0.1}
          model={BAG_MODELS.k60}
          layers={6}
        />
        <BagPallet
          at={[4.7, 7.5]}
          yaw={-0.06}
          model={BAG_MODELS.k80}
          layers={6}
        />
        <BagPallet
          at={[4.9, 9.4]}
          yaw={0.05}
          model={BAG_MODELS.k90}
          layers={5}
        />
        <BagPallet
          at={[5.0, 11.3]}
          yaw={-0.04}
          model={BAG_MODELS.grout}
          layers={4}
          height={0.42}
          thickness={0.09}
        />
      </group>
    </StopAnchor>
  );
}
