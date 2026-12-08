const SPATIAL_KEY_OFFSET = 32768;
const SPATIAL_KEY_STRIDE = 65536;
const SPATIAL_COORD_CLAMP = 32760;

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

  beginFrame() {
    this.frameStamp++;
    if (this.frameStamp > 0x7fffffff) {
      this.buckets.clear();
      this.frameStamp = 1;
    }
    this.oversize.length = 0;
    this.maxItemRadius = 0;
  }

  insert(item, x, y, radius = 20, forceOversize = false) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const r = radius > 0 ? radius : 0;
    if (forceOversize || r > this.oversizeThreshold) {
      this.oversize.push(item);
      return;
    }
    if (r > this.maxItemRadius) this.maxItemRadius = r;
    const inv = this.invCellSize;
    let cx = Math.floor(x * inv);
    let cy = Math.floor(y * inv);
    if (cx < -SPATIAL_COORD_CLAMP) cx = -SPATIAL_COORD_CLAMP;
    else if (cx > SPATIAL_COORD_CLAMP) cx = SPATIAL_COORD_CLAMP;
    if (cy < -SPATIAL_COORD_CLAMP) cy = -SPATIAL_COORD_CLAMP;
    else if (cy > SPATIAL_COORD_CLAMP) cy = SPATIAL_COORD_CLAMP;

    const key = (cy + SPATIAL_KEY_OFFSET) * SPATIAL_KEY_STRIDE + (cx + SPATIAL_KEY_OFFSET);
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = [];
      bucket._stamp = this.frameStamp;
      this.buckets.set(key, bucket);
    } else if (bucket._stamp !== this.frameStamp) {
      bucket.length = 0;
      bucket._stamp = this.frameStamp;
    }
    bucket.push(item);
  }

  query(x, y, radius, out, padding = 24) {
    out.length = 0;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return out;
    const oversize = this.oversize;
    for (let i = 0; i < oversize.length; i++) {
      out.push(oversize[i]);
    }
    const reach = (radius > 0 ? radius : 0) + this.maxItemRadius + padding;
    const inv = this.invCellSize;
    let minCx = Math.floor((x - reach) * inv);
    let maxCx = Math.floor((x + reach) * inv);
    let minCy = Math.floor((y - reach) * inv);
    let maxCy = Math.floor((y + reach) * inv);
    if (minCx < -SPATIAL_COORD_CLAMP) minCx = -SPATIAL_COORD_CLAMP;
    if (maxCx > SPATIAL_COORD_CLAMP) maxCx = SPATIAL_COORD_CLAMP;
    if (minCy < -SPATIAL_COORD_CLAMP) minCy = -SPATIAL_COORD_CLAMP;
    if (maxCy > SPATIAL_COORD_CLAMP) maxCy = SPATIAL_COORD_CLAMP;

    const buckets = this.buckets;
    const stamp = this.frameStamp;
    for (let cy = minCy; cy <= maxCy; cy++) {
      const rowBase = (cy + SPATIAL_KEY_OFFSET) * SPATIAL_KEY_STRIDE;
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = buckets.get(rowBase + cx + SPATIAL_KEY_OFFSET);
        if (bucket && bucket._stamp === stamp) {
          for (let i = 0; i < bucket.length; i++) {
            out.push(bucket[i]);
          }
        }
      }
    }
    return out;
  }
}
