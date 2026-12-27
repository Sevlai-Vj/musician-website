import { CanvasTexture, SRGBColorSpace } from "three";
import { album, artist, clock, type Song } from "./songs";
import { facePlate, label } from "./shapes";

const ink = "#1d1512";
const paper = "#fffaf0";
const scale = 18;

function draw(width: number, height: number, paint: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width * scale;
  canvas.height = height * scale;
  const context = canvas.getContext("2d")!;
  context.scale(scale, scale);
  paint(context);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function songLabel(song: Song, number: number, display: string, text: string) {
  return draw(label.width, label.height, (context) => {
    const { width, height } = label;
    context.fillStyle = paper;
    context.fillRect(0, 0, width, height);
    song.stripes.forEach((color, i) => {
      context.fillStyle = color;
      context.fillRect(0, height - 3.9 + i * 1.3, width, 1.31);
    });
    context.fillStyle = ink;
    context.font = `7.2px ${display}`;
    context.textBaseline = "alphabetic";
    context.fillText(song.title, 3.6, 8.9);
    context.textAlign = "right";
    context.font = `600 2.7px ${text}`;
    context.fillText(artist, width - 11.6, 5.1);
    context.fillText(clock(song.seconds), width - 11.6, 8.7);
    context.font = `7.6px ${display}`;
    context.fillText(String(number), width - 3.4, 8.9);
  });
}

export function albumLabel(song: Song, display: string, text: string) {
  return draw(label.width, label.height, (context) => {
    const { width, height } = label;
    context.fillStyle = song.stripes[0];
    context.fillRect(0, 0, width, height);
    context.fillStyle = paper;
    context.font = `6.6px ${display}`;
    context.fillText(album, 3.6, 8.4);
    context.font = `600 2.7px ${text}`;
    context.fillText(artist, 3.8, 12.6);
  });
}

export function facePrint(display: string, text: string) {
  return draw(facePlate.width, facePlate.height, (context) => {
    context.translate(facePlate.width / 2, facePlate.height / 2);
    context.fillStyle = paper;
    context.strokeStyle = paper;
    context.lineWidth = 0.35;
    context.beginPath();
    context.roundRect(-8.5, -9.5, 17, 13, 1.2);
    context.stroke();
    [-6, -3, 0, 3, 6].forEach((x, i) => context.fillRect(x - 0.15, 3.5 - (i % 2 ? 1.6 : 2.6), 0.3, i % 2 ? 1.6 : 2.6));
    context.textAlign = "center";
    context.font = `600 2.1px ${text}`;
    context.fillText("100", -5.6, -0.6);
    context.fillText("50", 0, -0.6);
    context.fillText("0", 6, -0.6);
    context.font = `4.2px ${display}`;
    context.textAlign = "left";
    context.fillText("Side A", -28, 21.6);
    context.textAlign = "right";
    context.font = `600 2.2px ${text}`;
    context.fillText(album, 28, 21.4);
  });
}
