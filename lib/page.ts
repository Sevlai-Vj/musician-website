import { width } from "./shapes";

export const cameraDistance = width * 4;

export type Spot = { x: number; y: number; width: number };
export type PageView = ReturnType<typeof readPage>;

function spotOf(element: Element, left: number, top: number): Spot {
  const box = element.getBoundingClientRect();
  return { x: box.left - left + box.width / 2, y: box.top - top + box.height / 2, width: box.width };
}

export function readPage(main: HTMLElement) {
  const page = main.getBoundingClientRect();
  const screen = main.querySelector(".screen")!.getBoundingClientRect();
  const inPage = (element: Element) => spotOf(element, page.left, page.top);

  const start = spotOf(main.querySelector(".screen .place")!, screen.left, screen.top);
  const end = inPage(main.querySelector(".ending .place")!);
  const knots = [...main.querySelectorAll(".knot")].map(inPage);
  const stickEnd = main.querySelector(".opening")!.clientHeight - screen.height;
  const lastScroll = page.height - innerHeight;
  return { start, end, knots, stickEnd, lastScroll, height: screen.height, unit: width / start.width };
}

export function pageToWorld({ start, unit }: PageView, x: number, y: number, z: number) {
  const depth = (cameraDistance - z) / cameraDistance;
  return [(x - start.x) * unit * depth, (start.y - y) * unit * depth];
}
