"use client";

import { memo, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Group, MathUtils, NeutralToneMapping, Object3D, PerspectiveCamera } from "three";
import { Cassette, type Fonts } from "./Cassette";
import { PageTape } from "./PageTape";
import { cameraDistance, pageToWorld, readPage, type PageView } from "@/lib/page";
import { songs } from "@/lib/songs";
import { studioLight } from "@/lib/studio";
import type { Turn } from "./useTurning";

const { clamp, damp, lerp, radToDeg, smootherstep } = MathUtils;
const groundZ = -70;
const fullTurn = Math.PI * 2;
const closed = { x: -0.34, y: -0.36, z: 0.1 };
const openWide = { x: -0.42, y: -0.95, z: 0.1, width: 175, height: 138, right: 0.06 };
const openTall = { x: -1, y: -0.42, z: 0.2, width: 134, height: 190, right: 0.02 };

type Props = {
  songIndex: number;
  audioRef: RefObject<HTMLAudioElement | null>;
  mainRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLElement | null>;
  turnRef: RefObject<Turn>;
  fonts: Fonts;
  calm: boolean;
  onReady: () => void;
  onLost: () => void;
};

function Studio() {
  const gl = useThree((state) => state.gl);
  const light = useMemo(() => studioLight(gl), [gl]);
  return <primitive object={light} attach="environment" />;
}

function Sun({ view, color }: { view: PageView; color: string }) {
  const { width, height } = useThree((state) => state.size);
  const [x, y] = pageToWorld(view, width / 2, view.height / 2, groundZ);
  const reach = Math.max(width, height) * 0.5 * view.unit * 1.2 + 12;
  const target = useMemo(() => new Object3D(), []);

  return (
    <>
      <primitive object={target} position={[x, y, groundZ]} />
      <directionalLight
        key={reach}
        target={target}
        position={[x - 70, y + 120, 200]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[768, 768]}
        shadow-radius={(18 * 130 * 1.5) / reach}
        shadow-blurSamples={25}
        shadow-camera-left={-reach}
        shadow-camera-right={reach}
        shadow-camera-top={reach}
        shadow-camera-bottom={-reach}
        shadow-camera-near={50}
        shadow-camera-far={450}
      />
      <mesh position={[x, y, groundZ]} receiveShadow>
        <planeGeometry args={[reach * 1.96, reach * 1.96]} />
        <shadowMaterial color={color} opacity={0.36} />
      </mesh>
    </>
  );
}

function Model({ songIndex, audioRef, stageRef, turnRef, fonts, calm, onReady, view }: Props & { view: PageView }) {
  const invalidate = useThree((state) => state.invalidate);
  const [shownIndex, setShownIndex] = useState(songIndex);
  const body = useRef<Group>(null);
  const roll = useRef<Group>(null);
  const flip = useRef({ left: 0, speed: 0 });
  const openRef = useRef(0);
  const idle = useRef(0);
  const frames = useRef(0);

  useEffect(() => {
    const draw = () => invalidate();
    addEventListener("scroll", draw, { passive: true });
    return () => removeEventListener("scroll", draw);
  }, [invalidate]);

  useFrame(({ camera, gl, size }, delta) => {
    if (!stageRef.current || !body.current || !roll.current || !(camera instanceof PerspectiveCamera)) return;
    const { start, end, stickEnd, lastScroll, height, unit } = view;
    const step = Math.min(delta, 0.04);
    const pose = height > size.width ? openTall : openWide;

    camera.position.set(0, 0, cameraDistance);
    camera.near = 100;
    camera.far = 900;
    camera.fov = radToDeg(2 * Math.atan((size.height * unit) / 2 / cameraDistance));
    camera.aspect = size.width / size.height;
    camera.setViewOffset(size.width, size.height, size.width / 2 - start.x, height / 2 - start.y, size.width, size.height);

    const scroll = window.scrollY;
    const held = scroll <= stickEnd;
    stageRef.current.style.position = held ? "fixed" : "absolute";
    stageRef.current.style.transform = `translateY(${held ? 0 : scroll}px)`;

    const ending = scroll > end.y - height * 1.6;
    const closing = Math.min(end.y - height * 0.55, lastScroll - height * 0.05);
    openRef.current = ending ? 1 - clamp((scroll - end.y + height) / (closing - end.y + height), 0, 1) : clamp(scroll / stickEnd, 0, 1);
    const open = smootherstep(openRef.current, 0, 1);

    const place = ending ? { ...end, y: end.y - scroll } : { ...start, y: start.y - Math.max(0, scroll - stickEnd) };
    const middle = pageToWorld(view, place.x, place.y, 0);
    const spread = ending ? [0, 0] : pageToWorld(view, size.width * (0.5 + pose.right), height / 2, 0);
    const closedScale = place.width / start.width;
    const openScale = closedScale * unit * Math.min(size.width / pose.width, height / pose.height);
    const wasVisible = body.current.visible;
    body.current.visible = place.y > -height && place.y < height * 1.7;
    gl.shadowMap.autoUpdate = body.current.visible;
    if (wasVisible !== body.current.visible) gl.shadowMap.needsUpdate = true;

    const turn = turnRef.current;
    if (!turn.held) {
      turn.speed += (-5 * Math.sin(turn.angle) - 2.2 * turn.speed) * step;
      turn.angle += turn.speed * step;
      turn.tilt = damp(turn.tilt, 0, 2.5, step);
    }

    const flipping = flip.current;
    if (shownIndex !== songIndex) {
      if (calm || !body.current.visible) setShownIndex(songIndex);
      else if (flipping.left < Math.PI) flipping.left += fullTurn;
      else if (flipping.left < fullTurn * 0.75) setShownIndex(songIndex);
    }
    flipping.speed += (34 * flipping.left - 9.5 * flipping.speed) * step;
    flipping.left -= flipping.speed * step;

    if (!calm) idle.current += step;
    body.current.rotation.set(
      lerp(closed.x, pose.x, open) + Math.sin(idle.current * 0.7) * 0.03 + turn.tilt,
      lerp(closed.y, pose.y, open) + Math.sin(idle.current * 0.5) * 0.06 + turn.angle,
      lerp(closed.z, pose.z, open),
    );
    body.current.position.set(middle[0] + spread[0] * open, middle[1] + spread[1] * open + Math.sin(idle.current * 0.9) * 0.8, 0);
    body.current.scale.setScalar(lerp(closedScale, openScale, open));
    roll.current.rotation.x = -flipping.left;
    roll.current.position.z = Math.sin(clamp(flipping.left / fullTurn, 0, 1) * Math.PI) * 30;

    if (body.current.visible) invalidate();
    frames.current += 1;
    if (frames.current === 3) onReady();
  });

  return (
    <>
      <group ref={body}>
        <group ref={roll}>
          <Cassette songIndex={shownIndex} audioRef={audioRef} openRef={openRef} fonts={fonts} />
        </group>
      </group>
      <PageTape view={view} openRef={openRef} calm={calm} />
    </>
  );
}

export default memo(function Stage(props: Props) {
  const { mainRef, onLost } = props;
  const [view, setView] = useState<PageView | null>(null);
  const song = songs[props.songIndex];

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    const watcher = new ResizeObserver(() => setView(readPage(main)));
    watcher.observe(main);
    watcher.observe(main.querySelector(".screen")!);
    return () => watcher.disconnect();
  }, [mainRef]);

  return (
    <Canvas
      shadows="variance"
      dpr={[1, 1.75]}
      frameloop="demand"
      gl={{ alpha: true, toneMapping: NeutralToneMapping }}
      onCreated={({ gl }) => gl.domElement.addEventListener("webglcontextlost", onLost)}
    >
      <Studio />
      <hemisphereLight args={["#ffffff", song.ground, 1.5]} />
      {view && <Sun view={view} color={song.dark} />}
      {view && <Model {...props} view={view} />}
    </Canvas>
  );
});
