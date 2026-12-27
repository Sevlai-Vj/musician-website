import { BackSide, Color, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, type WebGLRenderer } from "three";

type Lamp = { brightness: number; size: [number, number]; at: [number, number, number]; tilt?: number };

const lamps: Lamp[] = [
  { brightness: 6, size: [0.55, 18], at: [-8.8, 7.5, 9], tilt: -0.6 },
  { brightness: 5, size: [0.2, 18], at: [-7.6, 8, 9], tilt: -0.6 },
  { brightness: 7, size: [16, 5], at: [0, 15, 1] },
  { brightness: 5, size: [3, 14], at: [14, 0, 3] },
  { brightness: 3, size: [14, 2], at: [0, -12, 6] },
];

export function studioLight(renderer: WebGLRenderer) {
  const room = new Scene();
  room.add(new Mesh(new SphereGeometry(20), new MeshBasicMaterial({ color: "#3a3734", side: BackSide })));
  for (const { brightness, size, at, tilt = 0 } of lamps) {
    const color = new Color(brightness, brightness, brightness);
    const lamp = new Mesh(new PlaneGeometry(...size), new MeshBasicMaterial({ color }));
    lamp.position.set(...at);
    lamp.lookAt(0, 0, 0);
    lamp.rotateZ(tilt);
    room.add(lamp);
  }
  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(room, 0.005);
  generator.dispose();
  return texture;
}
