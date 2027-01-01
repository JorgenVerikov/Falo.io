// Grid coordinate packing constants.
// Cell coordinates are shifted into positive integers so (cellX, cellY) packs into a single numeric Map key
// without allocating strings every frame.
const CELL_KEY_OFFSET = 32768;
const CELL_KEY_ROW_STRIDE = 65536;
const MAX_CELL_COORD = 32760;

function clampCellCoord(coord) {
  if (coord < -MAX_CELL_COORD) return -MAX_CELL_COORD;
  if (coord > MAX_CELL_COORD) return MAX_CELL_COORD;
  return coord;
}

/**
 * Uniform spatial hash grid for fast nearby-entity lookups.
 * Reuses cell arrays across frames via `frameStamp` so collision and AI queries
 * avoid per-frame garbage collection.
 */
export class SpatialHashGrid {
  constructor(cellSize = 200) {
    this.cellSize = cellSize;
    this.invCellSize = 1 / cellSize;
    this.oversizeThreshold = cellSize * 0.6;
    this.buckets = new Map();
    this.oversize = [];
    this.frameStamp = 1;
    this.maxItemRadius = 0;
  }

  /**
   * Advances the frame stamp so stale cell buckets are lazily reused instead of cleared upfront.
   */
  beginFrame() {
    this.frameStamp++;
    if (this.frameStamp > 0x7fffffff) {
      this.buckets.clear();
      this.frameStamp = 1;
    }
    this.oversize.length = 0;
    this.maxItemRadius = 0;
  }

  /**
   * Inserts an entity into the cell containing (x, y), or into the oversized list
   * when its radius is large enough to span multiple cells.
   */
  insert(item, x, y, radius = 20, forceOversize = false) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;

    const safeRadius = radius > 0 ? radius : 0;
    if (forceOversize || safeRadius > this.oversizeThreshold) {
      this.oversize.push(item);
      return;
    }

    if (safeRadius > this.maxItemRadius) {
      this.maxItemRadius = safeRadius;
    }

    const inverseCellSize = this.invCellSize;
    const cellX = clampCellCoord(Math.floor(x * inverseCellSize));
    const cellY = clampCellCoord(Math.floor(y * inverseCellSize));
    const cellKey = (cellY + CELL_KEY_OFFSET) * CELL_KEY_ROW_STRIDE + (cellX + CELL_KEY_OFFSET);

    let bucket = this.buckets.get(cellKey);
    if (!bucket) {
      bucket = [];
      bucket._stamp = this.frameStamp;
      this.buckets.set(cellKey, bucket);
    } else if (bucket._stamp !== this.frameStamp) {
      bucket.length = 0;
      bucket._stamp = this.frameStamp;
    }

    bucket.push(item);
  }

  /**
   * Collects all entities near (x, y) within `radius` (plus padding and largest inserted radius)
   * into the caller-provided `out` array.
   */
  query(x, y, radius, out, padding = 24) {
    out.length = 0;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return out;

    const oversizedItems = this.oversize;
    for (let i = 0; i < oversizedItems.length; i++) {
      out.push(oversizedItems[i]);
    }

    const searchReach = (radius > 0 ? radius : 0) + this.maxItemRadius + padding;
    const inverseCellSize = this.invCellSize;
    const minCellX = clampCellCoord(Math.floor((x - searchReach) * inverseCellSize));
    const maxCellX = clampCellCoord(Math.floor((x + searchReach) * inverseCellSize));
    const minCellY = clampCellCoord(Math.floor((y - searchReach) * inverseCellSize));
    const maxCellY = clampCellCoord(Math.floor((y + searchReach) * inverseCellSize));

    const buckets = this.buckets;
    const currentStamp = this.frameStamp;
    for (let cellY = minCellY; cellY <= maxCellY; cellY++) {
      const rowKeyBase = (cellY + CELL_KEY_OFFSET) * CELL_KEY_ROW_STRIDE;
      for (let cellX = minCellX; cellX <= maxCellX; cellX++) {
        const bucket = buckets.get(rowKeyBase + cellX + CELL_KEY_OFFSET);
        if (bucket && bucket._stamp === currentStamp) {
          for (let i = 0; i < bucket.length; i++) {
            out.push(bucket[i]);
          }
        }
      }
    }

    return out;
  }
}
