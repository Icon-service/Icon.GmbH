// Wall sandwich panels the series can be built with.
// All values are taken from the panel manufacturer's data sheets and describe the panel itself,
// not the finished container.

export type WallCore = "pir" | "rw";
export type WallPanel = { mm: number; weight: string; u: string; reaction: string; fire: string };

export const WALL_CORES: Record<WallCore, { name: string; material: string; materialEn: string; panels: WallPanel[] }> = {
  pir: {
    name: "PIR/PUR",
    material: "PIR/PUR-Hartschaumkern",
    materialEn: "PIR/PUR rigid foam core",
    // fire resistance: EN 13501-2, standard fire curve
    panels: [
      { mm: 40, weight: "9,70", u: "0,551", reaction: "–", fire: "–" },
      { mm: 50, weight: "10,08", u: "0,434", reaction: "B-s1, d0", fire: "–" },
      { mm: 60, weight: "10,46", u: "0,354", reaction: "B-s1, d0", fire: "–" },
      { mm: 80, weight: "11,22", u: "0,262", reaction: "B-s1, d0", fire: "EI 20" },
      { mm: 100, weight: "12,08", u: "0,209", reaction: "B-s1, d0", fire: "EI 30" },
      { mm: 120, weight: "12,74", u: "0,174", reaction: "B-s1, d0", fire: "EI 30" },
      { mm: 150, weight: "13,86", u: "0,139", reaction: "B-s1, d0", fire: "EI 30" },
    ],
  },
  rw: {
    name: "Mineralwolle",
    material: "Mineralwollkern (Steinwolle)",
    materialEn: "mineral (rock) wool core",
    // fire resistance: EN 13501-2, standard fire curve, vertical installation
    panels: [
      { mm: 100, weight: "18,18", u: "0,395", reaction: "A2-s1, d0", fire: "EI 120" },
      { mm: 120, weight: "20,18", u: "0,331", reaction: "A2-s1, d0", fire: "EI 120" },
      { mm: 150, weight: "23,18", u: "0,266", reaction: "A2-s1, d0", fire: "EI 120" },
      { mm: 170, weight: "25,18", u: "0,236", reaction: "A2-s1, d0", fire: "EI 120" },
      { mm: 180, weight: "26,18", u: "0,223", reaction: "A2-s1, d0", fire: "EI 120" },
      { mm: 200, weight: "28,18", u: "0,201", reaction: "A2-s1, d0", fire: "EI 120" },
    ],
  },
};

export type SeriesWall = {
  /** the build the series is delivered with */
  standard: { core: WallCore; mm: number };
  /** selectable thicknesses per core: external wall and partition wall of each container */
  outer: Partial<Record<WallCore, number[]>>;
  inner: Partial<Record<WallCore, number[]>>;
};

/** Comfort follows later and has no entry yet. */
export const SERIES_WALLS: Record<string, SeriesWall> = {
  "icon-basic": {
    standard: { core: "pir", mm: 80 },
    outer: { pir: [60, 80, 100, 120, 150] },
    inner: { pir: [40, 50, 60, 80, 100, 120, 150] },
  },
  "icon-standard": {
    standard: { core: "pir", mm: 100 },
    outer: { pir: [60, 80, 100, 120, 150], rw: [100, 120, 150, 170, 180, 200] },
    inner: { pir: [40, 50, 60, 80, 100, 120, 150], rw: [100, 120, 150] },
  },
};
