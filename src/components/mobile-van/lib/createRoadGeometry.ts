import { BufferGeometry, Float32BufferAttribute, Vector3 } from "three";
import { ROAD } from "./journeyConfig";
import type { RoadSampler } from "./createDrivingCurve";
import { leftOf } from "./createDrivingCurve";

type ProfilePoint = { x: number; y: number };
type Row = { p: Vector3; right: Vector3; d: number };

const UP = new Vector3(0, 1, 0);

function makeRows(
  sampler: RoadSampler,
  from: number,
  to: number,
  step: number,
): Row[] {
  const rows: Row[] = [];
  const n = Math.max(1, Math.ceil((to - from) / step));
  const tmp = { p: new Vector3(), t: new Vector3() };
  const left = new Vector3();
  for (let i = 0; i <= n; i++) {
    const d = Math.min(to, from + i * step);
    sampler.at(d, tmp);
    leftOf(tmp.t, left);
    rows.push({ p: tmp.p.clone(), right: left.clone().negate(), d });
  }
  return rows;
}

/**
 * Sweeps a 2D profile (lateral x, height y) along the rows. Each profile segment owns its vertices, so the
 * kerb and bevel edges stay crisp. Winding gives +Y normals for a profile that runs left to right.
 */
function sweep(
  rows: Row[],
  profile: ProfilePoint[],
  tile: number,
  uvScale = 1,
) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const v = new Vector3();
  const rowCount = rows.length;
  for (let s = 0; s < profile.length - 1; s++) {
    const base = positions.length / 3;
    for (const point of [profile[s], profile[s + 1]]) {
      for (let i = 0; i < rowCount; i++) {
        const row = rows[i];
        v.copy(row.p)
          .addScaledVector(row.right, point.x)
          .addScaledVector(UP, point.y);
        positions.push(v.x, v.y, v.z);
        uvs.push((point.x / tile) * uvScale, (row.d / tile) * uvScale);
      }
    }
    for (let i = 0; i < rowCount - 1; i++) {
      const a = base + i;
      const b = base + rowCount + i;
      const c = base + i + 1;
      const d = base + rowCount + i + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}

function merge(geometries: BufferGeometry[]) {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (const g of geometries) {
    const offset = positions.length / 3;
    positions.push(...(g.getAttribute("position").array as Float32Array));
    uvs.push(...(g.getAttribute("uv").array as Float32Array));
    for (const i of g.getIndex()!.array) indices.push(i + offset);
    g.dispose();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.computeBoundingBox();
  return geometry;
}

export type RoadGeometries = {
  asphalt: BufferGeometry;
  kerbs: BufferGeometry;
  edgeMarks: BufferGeometry;
  centreMarks: BufferGeometry;
  rows: number;
};

export function createRoadGeometries(sampler: RoadSampler): RoadGeometries {
  const hw = ROAD.width / 2;
  const T = ROAD.thickness;
  const from = -sampler.extension;
  const to = sampler.roadLength;
  const rows = makeRows(sampler, from, to, ROAD.sampleStep);

  const b = ROAD.bevel;
  const asphalt = sweep(
    rows,
    [
      { x: -hw, y: -T },
      { x: -hw, y: -b * 0.5 },
      { x: -hw + b, y: 0 },
      { x: hw - b, y: 0 },
      { x: hw, y: -b * 0.5 },
      { x: hw, y: -T },
    ],
    ROAD.textureTile,
  );

  const kw = ROAD.kerbWidth;
  const kh = ROAD.kerbHeight;
  const kerbs = merge([
    sweep(
      rows,
      [
        { x: -hw - kw, y: -T },
        { x: -hw - kw, y: kh },
        { x: -hw, y: kh },
        { x: -hw, y: 0 },
      ],
      1,
    ),
    sweep(
      rows,
      [
        { x: hw, y: 0 },
        { x: hw, y: kh },
        { x: hw + kw, y: kh },
        { x: hw + kw, y: -T },
      ],
      1,
    ),
  ]);

  const lift = ROAD.markLift;
  const mw = ROAD.edgeMarkWidth;
  const e = hw - ROAD.edgeMarkInset;
  const edgeMarks = merge([
    sweep(
      rows,
      [
        { x: -e - mw, y: lift },
        { x: -e, y: lift },
      ],
      1,
    ),
    sweep(
      rows,
      [
        { x: e, y: lift },
        { x: e + mw, y: lift },
      ],
      1,
    ),
  ]);

  const dashes: BufferGeometry[] = [];
  const cycle = ROAD.dashLength + ROAD.dashGap;
  for (
    let d = Math.ceil(from / cycle) * cycle;
    d < to - ROAD.dashLength;
    d += cycle
  ) {
    const dashRows = makeRows(
      sampler,
      d,
      d + ROAD.dashLength,
      ROAD.sampleStep * 2,
    );
    dashes.push(
      sweep(
        dashRows,
        [
          { x: -ROAD.dashWidth / 2, y: lift },
          { x: ROAD.dashWidth / 2, y: lift },
        ],
        1,
      ),
    );
  }
  const centreMarks = merge(dashes);

  return { asphalt, kerbs, edgeMarks, centreMarks, rows: rows.length };
}

/** Development check: top faces point up, rows never fold (inner edge keeps moving forward), no NaN. */
export function validateRoad(sampler: RoadSampler) {
  const hw = ROAD.width / 2 + ROAD.kerbWidth;
  const rows = makeRows(sampler, -sampler.extension, sampler.roadLength, 1);
  let minRadius = Infinity;
  let folded = 0;
  const inner = new Vector3();
  const prevInner = new Vector3();
  for (let i = 1; i < rows.length - 1; i++) {
    const a = rows[i - 1].p;
    const bb = rows[i].p;
    const c = rows[i + 1].p;
    const ab = bb.clone().sub(a);
    const bc = c.clone().sub(bb);
    const cross = ab.x * bc.z - ab.z * bc.x;
    const angle = Math.atan2(Math.abs(cross), ab.dot(bc));
    const radius = angle > 1e-6 ? ab.length() / angle : Infinity;
    minRadius = Math.min(minRadius, radius);
    const sign = Math.sign(cross) || 1;
    // the inner edge of the bend is on the side the road turns toward
    inner.copy(bb).addScaledVector(rows[i].right, hw * sign);
    if (i > 1 && inner.clone().sub(prevInner).dot(ab) <= 0) folded++;
    prevInner.copy(inner);
  }
  const meshes = createRoadGeometries(sampler);
  const normals = meshes.asphalt.getAttribute("normal");
  let inverted = 0;
  for (let i = 4 * meshes.rows; i < 6 * meshes.rows; i++)
    if (!(normals.getY(i) > 0.999)) inverted++;
  const triangles = meshes.asphalt.getIndex()!.count / 3;
  for (const geometry of Object.values(meshes))
    if (typeof geometry === "object") geometry.dispose();
  return { minRadius, folded, inverted, triangles };
}
