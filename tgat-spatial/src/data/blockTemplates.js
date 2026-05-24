// Curated voxel shapes for Parts 2, 3, 4
// Each template is an array of {x, y, z} voxel positions (integer grid, 0-indexed)

export const BLOCK_TEMPLATES = [
  // L-shape
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
  ],
  // T-shape
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 },
    { x: 1, y: 1, z: 0 },
  ],
  // S-shape (3D stair)
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
    { x: 1, y: 1, z: 0 }, { x: 2, y: 1, z: 0 },
  ],
  // Corner L 3D
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 2 },
  ],
  // Staircase
  [
    { x: 0, y: 0, z: 0 },
    { x: 1, y: 0, z: 0 }, { x: 1, y: 1, z: 0 },
    { x: 2, y: 0, z: 0 }, { x: 2, y: 1, z: 0 }, { x: 2, y: 2, z: 0 },
  ],
  // U-shape flat
  [
    { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }, { x: 0, y: 0, z: 2 },
    { x: 1, y: 0, z: 0 },
    { x: 1, y: 0, z: 2 },
  ],
  // 3D L-corner
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 },
    { x: 0, y: 0, z: 1 },
  ],
  // Cross 3D
  [
    { x: 1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 }, { x: 2, y: 1, z: 0 },
    { x: 1, y: 2, z: 0 },
    { x: 1, y: 1, z: 1 },
  ],
  // Tower with arm
  [
    { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 },
    { x: 1, y: 0, z: 0 }, { x: 1, y: 1, z: 0 },
  ],
  // Z-stair 3D
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
    { x: 1, y: 1, z: 0 }, { x: 2, y: 1, z: 0 },
    { x: 2, y: 2, z: 0 },
  ],
  // Compact T 3D
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 },
    { x: 1, y: 0, z: 1 }, { x: 1, y: 1, z: 0 },
  ],
  // Flag
  [
    { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 },
    { x: 1, y: 2, z: 0 }, { x: 2, y: 2, z: 0 },
    { x: 1, y: 1, z: 0 },
  ],
  // Hook
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 }, { x: 0, y: 2, z: 0 }, { x: 1, y: 2, z: 0 },
  ],
  // Brick tower
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 },
    { x: 0, y: 1, z: 0 }, { x: 1, y: 1, z: 0 },
    { x: 0, y: 2, z: 0 },
  ],
  // Pyramid base
  [
    { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 2, y: 0, z: 0 },
    { x: 0, y: 0, z: 1 }, { x: 1, y: 0, z: 1 }, { x: 2, y: 0, z: 1 },
    { x: 1, y: 1, z: 0 },
  ],
]
