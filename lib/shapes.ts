import { BoxGeometry, BufferAttribute, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Path, RingGeometry, Shape, ShapeGeometry } from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { hubRadius, reelX, reelY } from "./tape";

export const width = 100.4;
export const height = 63.8;
export const screwSpots = [[-46, 27.7], [46, 27.7], [-46, -27.7], [46, -27.7], [0, -12.5]];
export const label = { width: 91, height: 15.5, y: 21.6 };
export const facePlate = { width: 96, height: 60 };

function roundedRect(w: number, h: number, r: number) {
  const x = w / 2;
  const y = h / 2;
  const shape = new Shape();
  shape.moveTo(-x + r, -y);
  shape.lineTo(x - r, -y).absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  shape.lineTo(x, y - r).absarc(x - r, y - r, r, 0, Math.PI / 2);
  shape.lineTo(-x + r, y).absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  shape.lineTo(-x, -y + r).absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return shape;
}

function hole(x: number, y: number, r: number) {
  return new Path().absarc(x, y, r, 0, Math.PI * 2);
}

function smooth(geometry: BufferGeometry) {
  const result = toCreasedNormals(geometry, 0.6);
  const { position, normal } = result.attributes;
  for (let i = 0; i < position.count; i += 3) {
    const [a, b, c] = [i, i + 1, i + 2].map((n) => position.getZ(n));
    const flat = Math.abs(a - b) < 0.001 && Math.abs(a - c) < 0.001;
    if (!flat) continue;
    const side = Math.sign(normal.getZ(i));
    [i, i + 1, i + 2].forEach((n) => normal.setXYZ(n, 0, 0, side));
  }
  return result;
}

function extrude(shape: Shape, depth: number, bevel: number, z: number) {
  const geometry = new ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 20,
  });
  return geometry.translate(0, 0, z + bevel);
}

function box(w: number, h: number, d: number, x: number, y: number, z: number) {
  return new BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();
}

function post(x: number, y: number, r: number, depth: number) {
  return new CylinderGeometry(r, r, depth, 20).rotateX(Math.PI / 2).translate(x, y, depth / 2).toNonIndexed();
}

export function shellHalf() {
  const plate = roundedRect(width, height, 3.4);
  plate.holes.push(hole(-reelX, reelY, 6), hole(reelX, reelY, 6), hole(-23, -26, 2.4), hole(23, -26, 2.4));

  const outside = roundedRect(width, height, 3.4).getPoints(12).slice(1);
  const inside = roundedRect(width - 2.8, height - 2.8, 2.2).getPoints(12).slice(1);
  const wall = new Shape([...outside, ...inside.reverse()]);

  const thick = new Shape();
  thick.moveTo(-35, -31.4).lineTo(35, -31.4).lineTo(31.5, -17.5).lineTo(-31.5, -17.5).closePath();
  thick.holes.push(hole(-23, -26, 2.4), hole(23, -26, 2.4), hole(-11, -27, 1.5), hole(11, -27, 1.5));

  return smooth(
    mergeGeometries([
      extrude(plate, 1.4, 0.45, 2.95),
      extrude(wall, 2.95, 0.12, 0),
      extrude(thick, 1.8, 0.5, 4.3),
      ...screwSpots.map(([x, y]) => post(x, y, 2.5, 2.95)),
      ...[-38.4, 38.4].map((x) => box(17, 1.4, 2.95, x, -31.2, 1.47)),
      ...[-19.5, -8, 8, 19.5].map((x) => box(1.6, 3, 2.95, x, -30.4, 1.47)),
    ]),
  );
}

export function hub() {
  const shape = new Shape().absarc(0, 0, hubRadius, 0, Math.PI * 2);
  const teeth = new Path();
  const half = 0.13;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    teeth.absarc(0, 0, 5.4, a + half, a + Math.PI / 3 - half);
    const next = a + Math.PI / 3;
    teeth.lineTo(Math.cos(next - half * 1.3) * 3.7, Math.sin(next - half * 1.3) * 3.7);
    teeth.lineTo(Math.cos(next + half * 1.3) * 3.7, Math.sin(next + half * 1.3) * 3.7);
  }
  shape.holes.push(teeth);
  const collar = new Shape().absarc(0, 0, 7.4, 0, Math.PI * 2);
  collar.holes.push(teeth);
  return smooth(mergeGeometries([extrude(shape, 4.4, 0.35, -2.2), extrude(collar, 6.4, 0.4, -3.2)]));
}

export function tapePack() {
  const side = new CylinderGeometry(1, 1, 3.8, 72, 1, true).rotateX(Math.PI / 2);
  addTangents(side);
  const front = polarRing().translate(0, 0, 1.9);
  const back = polarRing().rotateY(Math.PI).translate(0, 0, -1.9);
  return mergeGeometries([side, front, back]);
}

function polarRing() {
  const ring = new RingGeometry(0.3, 1, 72, 1);
  addTangents(ring);
  return ring;
}

function addTangents(geometry: BufferGeometry) {
  const { position } = geometry.attributes;
  const tangents = new Float32Array(position.count * 4);
  for (let i = 0; i < position.count; i++) {
    const angle = Math.atan2(position.getY(i), position.getX(i));
    tangents.set([-Math.sin(angle), Math.cos(angle), 0, 1], i * 4);
  }
  geometry.setAttribute("tangent", new BufferAttribute(tangents, 4));
}

export function screw() {
  const head = new Shape().absarc(0, 0, 2, 0, Math.PI * 2);
  const cross = new Path();
  const corners = [[0.3, 1.2], [0.3, 0.3], [1.2, 0.3], [1.2, -0.3], [0.3, -0.3], [0.3, -1.2], [-0.3, -1.2], [-0.3, -0.3], [-1.2, -0.3], [-1.2, 0.3], [-0.3, 0.3], [-0.3, 1.2]];
  corners.forEach(([x, y], i) => (i ? cross.lineTo(x, y) : cross.moveTo(x, y)));
  cross.closePath();
  head.holes.push(cross);
  return smooth(mergeGeometries([extrude(head, 1, 0.3, 0), post(0, 0, 1.9, 0.2), post(0, 0, 0.95, 7).translate(0, 0, -7)]));
}

export function sheet(w: number, h: number, r: number): BufferGeometry {
  const geometry = new ShapeGeometry(roundedRect(w, h, r), 8);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  }
  return geometry;
}
