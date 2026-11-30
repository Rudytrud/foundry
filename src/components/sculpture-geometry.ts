/** Shared maths for the Foundry sculpture: used by the WebGL scene and the static SVG fallback. */
export const MODULE_COUNT = 6;
export const R_IN = 1.0;
export const R_OUT = 2.15;
export const SWIRL = 0.55; // radians the radial edges sweep from inner to outer radius
export const GAP = 0.045; // angular gap between modules (radians)

export function sectorAngles(i: number) {
  const span = (Math.PI * 2) / MODULE_COUNT;
  return { a0: i * span + GAP / 2, a1: (i + 1) * span - GAP / 2 };
}

/** Outline points of module i: swirled radial edges (turbine-blade curve) between two arcs. */
export function sectorOutline(i: number, radial = 14, arc = 18): [number, number][] {
  const { a0, a1 } = sectorAngles(i);
  const pts: [number, number][] = [];
  const at = (r: number, a: number): [number, number] => [Math.cos(a) * r, Math.sin(a) * r];
  const ease = (u: number) => u * u * (3 - 2 * u);
  // leading edge: inner -> outer
  for (let k = 0; k <= radial; k++) {
    const u = k / radial;
    pts.push(at(R_IN + (R_OUT - R_IN) * u, a0 + SWIRL * ease(u)));
  }
  // outer arc
  for (let k = 1; k <= arc; k++) {
    const u = k / arc;
    pts.push(at(R_OUT, a0 + SWIRL + (a1 - a0) * u));
  }
  // trailing edge: outer -> inner
  for (let k = radial - 1; k >= 0; k--) {
    const u = k / radial;
    pts.push(at(R_IN + (R_OUT - R_IN) * u, a1 + SWIRL * ease(u)));
  }
  // inner arc back to start
  for (let k = arc - 1; k >= 1; k--) {
    const u = k / arc;
    pts.push(at(R_IN, a0 + (a1 - a0) * u));
  }
  return pts;
}

/** Centroid, used for exploded direction and pin position. */
export function sectorCenter(i: number): [number, number] {
  const { a0, a1 } = sectorAngles(i);
  const a = (a0 + a1) / 2 + SWIRL * 0.5;
  const r = (R_IN + R_OUT) / 2;
  return [Math.cos(a) * r, Math.sin(a) * r];
}

/** Module depth steps up around the ring so the assembled object reads as a spiral. */
export const moduleDepth = (i: number) => 0.42 + i * 0.1;
