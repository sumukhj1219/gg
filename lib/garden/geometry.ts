export interface GardenGeometry {
  cellWidth: number;
  cellHeight: number;
  cols: number;
  rows: number;
  slab: { x: number; y: number; width: number; height: number; radius: number };
  feather: number;
  canvas: { width: number; height: number };
}

const CELL_WIDTH = 16;
const CELL_HEIGHT = 22;
const INSET = 16;
const FEATHER = 28;
const MARGIN = 40;

export function createGeometry(cols: number, rows = 7): GardenGeometry {
  const width = cols * CELL_WIDTH + INSET * 2;
  const height = rows * CELL_HEIGHT + INSET * 2;

  return {
    cellWidth: CELL_WIDTH,
    cellHeight: CELL_HEIGHT,
    cols,
    rows,
    feather: FEATHER,
    slab: { x: MARGIN, y: MARGIN, width, height, radius: 24 },
    canvas: { width: width + MARGIN * 2, height: height + MARGIN * 2 },
  };
}

export function cellOrigin(g: GardenGeometry, col: number, row: number) {
  return {
    x: g.slab.x + INSET + col * g.cellWidth,
    y: g.slab.y + INSET + row * g.cellHeight,
  };
}

export function cellAt(g: GardenGeometry, x: number, y: number) {
  const col = Math.floor((x - g.slab.x - INSET) / g.cellWidth);
  const row = Math.floor((y - g.slab.y - INSET) / g.cellHeight);
  if (col < 0 || row < 0 || col >= g.cols || row >= g.rows) return null;
  return { col, row };
}
