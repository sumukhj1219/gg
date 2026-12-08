/** Physical layout of the diorama, in CSS pixels. */
export interface GardenGeometry {
  cell: number;
  cols: number;
  rows: number;
  /** Top surface of the diorama slab. */
  slab: { x: number; y: number; width: number; height: number; radius: number };
  /** Visible thickness of the slab's front face. */
  depth: number;
  canvas: { width: number; height: number };
}

const CELL = 22;
const INSET = 16; // soil border around the planted grid
const DEPTH = 26;
const MARGIN = { x: 36, top: 28, bottom: 52 }; // room for the drop shadow

export function createGeometry(cols: number, rows = 7): GardenGeometry {
  const width = cols * CELL + INSET * 2;
  const height = rows * CELL + INSET * 2;

  return {
    cell: CELL,
    cols,
    rows,
    depth: DEPTH,
    slab: { x: MARGIN.x, y: MARGIN.top, width, height, radius: 14 },
    canvas: {
      width: width + MARGIN.x * 2,
      height: height + DEPTH + MARGIN.top + MARGIN.bottom,
    },
  };
}

/** Top-left corner of a calendar cell on the canvas. */
export function cellOrigin(g: GardenGeometry, col: number, row: number) {
  return {
    x: g.slab.x + INSET + col * g.cell,
    y: g.slab.y + INSET + row * g.cell,
  };
}

/** Inverse of `cellOrigin`; returns null outside the grid. */
export function cellAt(g: GardenGeometry, x: number, y: number) {
  const col = Math.floor((x - g.slab.x - INSET) / g.cell);
  const row = Math.floor((y - g.slab.y - INSET) / g.cell);
  if (col < 0 || row < 0 || col >= g.cols || row >= g.rows) return null;
  return { col, row };
}
