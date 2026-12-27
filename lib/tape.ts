export const reelX = 21.25;
export const reelY = 3;
export const hubRadius = 11;
export const rollerX = 40.5;
export const rollerY = -25;
export const rollerRadius = 2.8;

const fullRadius = 25;
const bottomSteps = 32;
const cornerSteps = 6;

export function packRadius(share: number) {
  return Math.sqrt(hubRadius ** 2 + (fullRadius ** 2 - hubRadius ** 2) * share);
}

function outerSide(radius: number) {
  const dx = rollerX - reelX;
  const dy = rollerY - reelY;
  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) + Math.acos((radius - rollerRadius) / distance);
  const corner = [];
  for (let i = 0; i <= cornerSteps; i++) {
    const a = angle + (-Math.PI / 2 - angle) * (i / cornerSteps);
    corner.push([rollerX + Math.cos(a) * rollerRadius, rollerY + Math.sin(a) * rollerRadius]);
  }
  return [[reelX + Math.cos(angle) * radius, reelY + Math.sin(angle) * radius], ...corner];
}

export function tapePath(progress: number) {
  const left = outerSide(packRadius(1 - progress)).map(([x, y]) => [-x, y]);
  const right = outerSide(packRadius(progress)).reverse();
  const bottom = [];
  for (let i = 1; i < bottomSteps; i++) {
    bottom.push([-rollerX + (2 * rollerX * i) / bottomSteps, rollerY - rollerRadius]);
  }
  return [...left, ...bottom, ...right];
}
