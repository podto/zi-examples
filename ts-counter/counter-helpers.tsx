// counter-helpers.tsx — minimal helper module to prove cross-file imports
// survive the esbuild bundle step intact.
export function formatCount(n: number): string {
  return `Count = ${n}`;
}
