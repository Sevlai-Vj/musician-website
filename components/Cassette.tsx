"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, DoubleSide, Group, MathUtils, Mesh, type WebGLProgramParametersWithUniforms } from "three";
import { albumLabel, facePrint, songLabel } from "@/lib/label";
import { facePlate, hub, label, screw, screwSpots, sheet, shellHalf, tapePack } from "@/lib/shapes";
import { songs } from "@/lib/songs";
import { packRadius, reelX, reelY, rollerRadius, rollerX, rollerY, tapePath } from "@/lib/tape";

const tapeSpeed = 47.6;
const tapeWidth = 3.8;
const { smoothstep, damp } = MathUtils;

function clearPlastic(shader: WebGLProgramParametersWithUniforms) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `float edge = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.0);
    float shine = dot(outgoingLight - totalDiffuse, vec3(0.33));
    outgoingLight -= totalDiffuse * edge * 0.45;
    diffuseColor.a = clamp(opacity + edge * 0.5 + shine * 0.8, 0.0, 1.0);
    #include <opaque_fragment>`,
  );
}

function emptyRibbon() {
  const points = tapePath(0).length;
  const geometry = new BufferGeometry();
  const index = [];
  for (let i = 0; i < points - 1; i++) {
    index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points * 6), 3));
  geometry.setIndex(index);
  return geometry;
}

function shapeRibbon(geometry: BufferGeometry, progress: number, open: number) {
  const position = geometry.attributes.position;
  tapePath(progress).forEach(([x, y], i, all) => {
    const middle = Math.sin((Math.PI * i) / (all.length - 1)) ** 2;
    const sag = y - open * middle * 26;
    const wave = open * middle * Math.sin(i * 0.32) * 14;
    position.setXYZ(i * 2, x, sag, wave + tapeWidth / 2);
    position.setXYZ(i * 2 + 1, x, sag, wave - tapeWidth / 2);
  });
  position.needsUpdate = true;
  geometry.computeVertexNormals();
}

export type Fonts = { display: string; text: string };

type ReelProps = {
  side: 1 | -1;
  color: string;
  hubShape: BufferGeometry;
  packShape: BufferGeometry;
  progressRef: RefObject<number>;
  audioRef: RefObject<HTMLAudioElement | null>;
  openRef: RefObject<number>;
};

function Reel({ side, color, hubShape, packShape, progressRef, audioRef, openRef }: ReelProps) {
  const reel = useRef<Group>(null);
  const pack = useRef<Mesh>(null);

  useFrame((_, delta) => {
    const audio = audioRef.current;
    const radius = packRadius(side === 1 ? progressRef.current : 1 - progressRef.current);
    pack.current?.scale.set(radius, radius, 1);
    if (audio && !audio.paused && audio.readyState > 2) reel.current?.rotateZ((tapeSpeed / radius) * delta);
    reel.current?.position.setZ(smoothstep(openRef.current, 0.35, 1) * side * -5);
  });

  return (
    <group ref={reel} position={[side * reelX, reelY, 0]}>
      <mesh geometry={hubShape} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.4} />
      </mesh>
      <mesh ref={pack} geometry={packShape} castShadow>
        <meshPhysicalMaterial color="#2b130b" roughness={0.38} metalness={0.25} anisotropy={0.85} />
      </mesh>
    </group>
  );
}

type CassetteProps = {
  songIndex: number;
  audioRef: RefObject<HTMLAudioElement | null>;
  openRef: RefObject<number>;
  fonts: Fonts;
};

export function Cassette({ songIndex, audioRef, openRef, fonts }: CassetteProps) {
  const song = songs[songIndex];
  const progressRef = useRef(0);
  const screws = useRef<Group>(null);
  const frontLabel = useRef<Group>(null);
  const frontShell = useRef<Group>(null);
  const inside = useRef<Group>(null);
  const backShell = useRef<Group>(null);
  const backLabel = useRef<Group>(null);
  const ribbon = useRef<Mesh>(null);

  const shapes = useMemo(
    () => ({
      shell: shellHalf(),
      hub: hub(),
      pack: tapePack(),
      screw: screw(),
      label: sheet(label.width, label.height, 1.6),
      print: sheet(facePlate.width, facePlate.height, 0.1),
      ribbon: emptyRibbon(),
    }),
    [],
  );
  const face = useMemo(() => facePrint(fonts.display, fonts.text), [fonts]);
  const labels = useMemo(
    () => [songLabel(song, songIndex + 1, fonts.display, fonts.text), albumLabel(song, fonts.display, fonts.text)],
    [song, songIndex, fonts],
  );
  useEffect(() => () => labels.forEach((texture) => texture.dispose()), [labels]);

  useFrame((_, delta) => {
    const audio = audioRef.current;
    const played = audio && audio.duration ? audio.currentTime / audio.duration : 0;
    progressRef.current = damp(progressRef.current, played, 5, Math.min(delta, 0.05));

    const open = openRef.current;
    const screwsOut = smoothstep(open, 0, 0.35);
    const labelsOut = smoothstep(open, 0.12, 0.7);
    const shellsOut = smoothstep(open, 0.2, 0.9);
    const tapeOut = smoothstep(open, 0.35, 1);
    screws.current?.position.setZ(5.2 + screwsOut * 66);
    screws.current?.children.forEach((one) => one.rotation.set(0, 0, 0.6 - screwsOut * 9));
    frontLabel.current?.position.setZ(labelsOut * 46);
    frontShell.current?.position.setZ(shellsOut * 27);
    inside.current?.position.setZ(tapeOut * -10);
    backShell.current?.position.setZ(shellsOut * -27);
    backLabel.current?.position.setZ(labelsOut * -46);
    if (ribbon.current) shapeRibbon(ribbon.current.geometry, progressRef.current, tapeOut);
  });

  const shell = (
    <mesh geometry={shapes.shell} castShadow>
      <meshPhysicalMaterial
        color={song.shell}
        transparent
        opacity={0.26}
        roughness={0.06}
        clearcoat={1}
        clearcoatRoughness={0.02}
        side={DoubleSide}
        depthWrite={false}
        onBeforeCompile={clearPlastic}
      />
    </mesh>
  );
  const reel = { color: song.hub, hubShape: shapes.hub, packShape: shapes.pack, progressRef, audioRef, openRef };

  return (
    <group>
      <group ref={screws}>
        {screwSpots.map(([x, y]) => (
          <mesh key={`${x} ${y}`} geometry={shapes.screw} position={[x, y, 0]}>
            <meshStandardMaterial color="#d9d6d0" metalness={1} roughness={0.28} />
          </mesh>
        ))}
      </group>

      <group ref={frontLabel}>
        <mesh geometry={shapes.label} position={[0, label.y, 4.42]} castShadow>
          <meshStandardMaterial map={labels[0]} roughness={0.9} envMapIntensity={0.4} side={DoubleSide} />
        </mesh>
      </group>

      <group ref={frontShell}>
        {shell}
        <mesh geometry={shapes.print} position={[0, 0, 6.2]}>
          <meshStandardMaterial map={face} transparent roughness={0.6} depthWrite={false} />
        </mesh>
      </group>

      <Reel side={-1} {...reel} />
      <Reel side={1} {...reel} />
      <mesh ref={ribbon} geometry={shapes.ribbon} frustumCulled={false}>
        <meshStandardMaterial color="#5a2c1c" roughness={0.3} metalness={0.2} side={DoubleSide} />
      </mesh>

      <group ref={inside}>
        {[-rollerX, rollerX].map((x) => (
          <mesh key={x} position={[x, rollerY, 0]} rotation-x={Math.PI / 2} castShadow>
            <cylinderGeometry args={[rollerRadius - 0.1, rollerRadius - 0.1, 5, 28]} />
            <meshPhysicalMaterial color={song.hub} roughness={0.35} />
          </mesh>
        ))}
        <mesh position={[0, -22.6, 0]} castShadow>
          <boxGeometry args={[24, 0.5, 5.6]} />
          <meshStandardMaterial color="#cfcac2" metalness={1} roughness={0.3} />
        </mesh>
        <mesh position={[0, -24.8, 0]}>
          <boxGeometry args={[15, 0.3, 3.4]} />
          <meshStandardMaterial color="#d98a4e" metalness={1} roughness={0.25} />
        </mesh>
        <mesh position={[0, -26.2, 0]} castShadow>
          <boxGeometry args={[5, 2.6, 3.6]} />
          <meshStandardMaterial color={song.dark} roughness={1} />
        </mesh>
      </group>

      <group ref={backShell}>
        <group rotation-y={Math.PI}>{shell}</group>
      </group>
      <group ref={backLabel}>
        <mesh geometry={shapes.label} position={[0, label.y, -4.42]} rotation-y={Math.PI}>
          <meshStandardMaterial map={labels[1]} roughness={0.9} envMapIntensity={0.4} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
