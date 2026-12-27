"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, DataTexture, DoubleSide, Group, LinearFilter, MathUtils, Vector3 } from "three";
import { cameraDistance, pageToWorld, type PageView } from "@/lib/page";

const tapeZ = -46;
const halfWidth = 1.9;
const fadeSteps = 24;

const fade = new DataTexture(new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]), 1, 2);
fade.magFilter = LinearFilter;
fade.needsUpdate = true;

function layTape(view: PageView) {
  const curve = new CatmullRomCurve3(view.knots.map(({ x, y }) => new Vector3(x, y, 0)));
  const length = curve.getLength() * view.unit;
  const steps = Math.ceil(length / 0.4);
  curve.arcLengthDivisions = steps;
  curve.updateArcLengths();
  const tape = new Float32Array((steps + 1) * 6);
  const shadow = new Float32Array((steps + 1) * 9);
  const shade = new Float32Array((steps + 1) * 12);
  const along = new Float32Array((steps + 1) * 6);
  const depths: number[] = [];
  const tapeIndex: number[] = [];
  const shadowIndex: number[] = [];

  curve.getSpacedPoints(steps).forEach((point, i, points) => {
    const next = points[Math.min(i + 1, steps)];
    const before = points[Math.max(i - 1, 0)];
    const direction = Math.atan2(next.y - before.y, next.x - before.x);
    const travelled = (i / steps) * length;
    const twist = 1.15 * Math.sin(travelled / 21);
    const lift = Math.sin(travelled / 34);
    const z = tapeZ + 7 * lift;
    const [x, y] = pageToWorld(view, point.x, point.y, tapeZ);
    const sideX = Math.sin(direction);
    const sideY = Math.cos(direction);

    [halfWidth, -halfWidth].forEach((side, edge) => {
      tape.set([x + sideX * Math.cos(twist) * side, y + sideY * Math.cos(twist) * side, z + Math.sin(twist) * side], (i * 2 + edge) * 3);
    });
    [5, 0, -5].forEach((side, row) => {
      shadow.set([x + 2.2 + lift + sideX * side, y - 3.4 - 1.6 * lift + sideY * side, tapeZ - 9], (i * 3 + row) * 3);
      shade.set([0, 0, 0, side ? 0 : 0.26 - 0.06 * lift], (i * 3 + row) * 4);
      along.set([0, i / fadeSteps], (i * 3 + row) * 2);
    });
    depths.push(Math.max(point.y, depths[i - 1] ?? 0));
    if (i === steps) return;
    tapeIndex.push(...strip(i * 2, 2));
    shadowIndex.push(...strip(i * 3, 3), ...strip(i * 3 + 1, 3));
  });

  const tapeShape = new BufferGeometry();
  tapeShape.setAttribute("position", new BufferAttribute(tape, 3));
  tapeShape.setIndex(tapeIndex);
  tapeShape.computeVertexNormals();
  const shadowShape = new BufferGeometry();
  shadowShape.setAttribute("position", new BufferAttribute(shadow, 3));
  shadowShape.setAttribute("color", new BufferAttribute(shade, 4));
  shadowShape.setAttribute("uv", new BufferAttribute(along, 2));
  shadowShape.setIndex(shadowIndex);
  return { tapeShape, shadowShape, depths };
}

function strip(corner: number, row: number) {
  return [corner, corner + 1, corner + row, corner + 1, corner + row + 1, corner + row];
}

export function PageTape({ view, openRef, calm }: { view: PageView; openRef: RefObject<number>; calm: boolean }) {
  const group = useRef<Group>(null);
  const laid = useRef(0);
  const { tapeShape, shadowShape, depths } = useMemo(() => layTape(view), [view]);

  useEffect(
    () => () => {
      tapeShape.dispose();
      shadowShape.dispose();
    },
    [tapeShape, shadowShape],
  );

  useFrame(({ invalidate }, delta) => {
    if (!group.current) return;
    const scrolled = Math.max(window.scrollY, view.stickEnd);
    const hidden = openRef.current < 0.7 && scrolled === view.stickEnd;
    const beyond = depths.findIndex((depth) => depth > scrolled + view.height * 0.86);
    const target = hidden ? 0 : beyond < 0 ? depths.length - 1 : beyond;
    laid.current = calm ? target : MathUtils.damp(laid.current, target, 4, Math.min(delta, 0.05));
    if (Math.abs(target - laid.current) > 0.5) invalidate();

    const steps = Math.round(laid.current);
    tapeShape.setDrawRange(0, steps * 6);
    fade.offset.setY(0.75 - steps / fadeSteps);
    group.current.position.y = scrolled * view.unit * ((cameraDistance - tapeZ) / cameraDistance);
  });

  return (
    <group ref={group}>
      <mesh geometry={tapeShape} frustumCulled={false}>
        <meshPhysicalMaterial color="#4a2114" roughness={0.3} metalness={0.2} clearcoat={0.5} side={DoubleSide} />
      </mesh>
      <mesh geometry={shadowShape} frustumCulled={false}>
        <meshBasicMaterial alphaMap={fade} vertexColors transparent depthWrite={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}
