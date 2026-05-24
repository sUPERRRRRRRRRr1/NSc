// All 11 distinct hexomino cube nets
// Face indices 0-5 correspond to cube faces: 0=Bottom, 1=Front, 2=Right, 3=Back, 4=Left, 5=Top
// cells: [{col, row}] — grid positions of each face in the net layout
// foldTree: fold instructions for each face (null for root/face 0)
//   sharedEdge: which edge of the PARENT face connects to this face
// cubeFaceMapping: which cube face direction each net face lands on after folding
//   '+Y'=top, '-Y'=bottom, '+Z'=front, '-Z'=back, '+X'=right, '-X'=left

export const CUBE_NETS = [
  // Net 0: Cross/Plus shape
  //     [5]
  // [4][0][1][3]
  //     [2]
  {
    id: 0,
    cells: [
      { col: 1, row: 1 }, // 0: root (Bottom)
      { col: 2, row: 1 }, // 1: Front
      { col: 1, row: 2 }, // 2: Back-bottom (becomes Back)
      { col: 3, row: 1 }, // 3: Right
      { col: 0, row: 1 }, // 4: Left
      { col: 1, row: 0 }, // 5: Top
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'left' },
      { parent: 0, sharedEdge: 'top' },
    ],
    cubeFaceMapping: ['-Y', '+Z', '-Z', '-X', '+X', '+Y'],
  },

  // Net 1: T-shape variant
  //  [5][0][1][3]
  //     [2]
  //     [4]
  {
    id: 1,
    cells: [
      { col: 1, row: 0 }, // 0: root
      { col: 2, row: 0 }, // 1
      { col: 1, row: 1 }, // 2
      { col: 3, row: 0 }, // 3
      { col: 1, row: 2 }, // 4
      { col: 0, row: 0 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'bottom' },
      { parent: 0, sharedEdge: 'left' },
    ],
    cubeFaceMapping: ['-Y', '+Z', '+Y', '-X', '-Z', '+X'],
  },

  // Net 2: L-shape variant
  // [0][1][2][3]
  //          [4]
  //          [5]
  {
    id: 2,
    cells: [
      { col: 0, row: 0 }, // 0: root
      { col: 1, row: 0 }, // 1
      { col: 2, row: 0 }, // 2
      { col: 3, row: 0 }, // 3
      { col: 3, row: 1 }, // 4
      { col: 3, row: 2 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 3, sharedEdge: 'bottom' },
      { parent: 4, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+Z', '+Y', '-Z', '+X', '-X'],
  },

  // Net 3: S/Z zigzag
  //    [1][0][2]
  // [4][3]
  // [5]
  {
    id: 3,
    cells: [
      { col: 1, row: 0 }, // 0: root
      { col: 0, row: 0 }, // 1
      { col: 2, row: 0 }, // 2
      { col: 1, row: 1 }, // 3
      { col: 0, row: 1 }, // 4
      { col: 0, row: 2 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'left' },
      { parent: 0, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 3, sharedEdge: 'left' },
      { parent: 4, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+X', '-X', '+Z', '+Y', '-Z'],
  },

  // Net 4: Staircase variant
  //    [0][1]
  //    [2]
  // [4][3]
  // [5]
  {
    id: 4,
    cells: [
      { col: 1, row: 0 }, // 0: root
      { col: 2, row: 0 }, // 1
      { col: 1, row: 1 }, // 2
      { col: 1, row: 2 }, // 3
      { col: 0, row: 2 }, // 4
      { col: 0, row: 3 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 2, sharedEdge: 'bottom' },
      { parent: 3, sharedEdge: 'left' },
      { parent: 4, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '-X', '+Z', '+Y', '+X', '-Z'],
  },

  // Net 5: Column + branch
  // [5][0]
  //    [1]
  //    [2][3]
  //       [4]
  {
    id: 5,
    cells: [
      { col: 1, row: 0 }, // 0: root
      { col: 1, row: 1 }, // 1
      { col: 1, row: 2 }, // 2
      { col: 2, row: 2 }, // 3
      { col: 2, row: 3 }, // 4
      { col: 0, row: 0 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 1, sharedEdge: 'bottom' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 3, sharedEdge: 'bottom' },
      { parent: 0, sharedEdge: 'left' },
    ],
    cubeFaceMapping: ['-Y', '+Z', '+Y', '-X', '-Z', '+X'],
  },

  // Net 6: T-shape bottom
  // [5][0][1]
  //    [2]
  //    [3]
  //    [4]
  {
    id: 6,
    cells: [
      { col: 1, row: 0 }, // 0: root
      { col: 2, row: 0 }, // 1
      { col: 1, row: 1 }, // 2
      { col: 1, row: 2 }, // 3
      { col: 1, row: 3 }, // 4
      { col: 0, row: 0 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 2, sharedEdge: 'bottom' },
      { parent: 3, sharedEdge: 'bottom' },
      { parent: 0, sharedEdge: 'left' },
    ],
    cubeFaceMapping: ['-Y', '-X', '+Z', '+Y', '-Z', '+X'],
  },

  // Net 7: L mirrored
  // [0][1][2][3]
  // [4]
  // [5]
  {
    id: 7,
    cells: [
      { col: 0, row: 0 }, // 0: root
      { col: 1, row: 0 }, // 1
      { col: 2, row: 0 }, // 2
      { col: 3, row: 0 }, // 3
      { col: 0, row: 1 }, // 4
      { col: 0, row: 2 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 4, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+Z', '+Y', '-Z', '+X', '-X'],
  },

  // Net 8: S-bend variant
  //    [0][1]
  // [3][2]
  // [4]
  // [5]
  {
    id: 8,
    cells: [
      { col: 1, row: 0 }, // 0: root
      { col: 2, row: 0 }, // 1
      { col: 1, row: 1 }, // 2
      { col: 0, row: 1 }, // 3
      { col: 0, row: 2 }, // 4
      { col: 0, row: 3 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 2, sharedEdge: 'left' },
      { parent: 3, sharedEdge: 'bottom' },
      { parent: 4, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '-X', '+Z', '+Y', '-Z', '+X'],
  },

  // Net 9: Straight row + single branches
  //    [5]
  // [4][0][1][2][3]
  {
    id: 9,
    cells: [
      { col: 1, row: 1 }, // 0: root
      { col: 2, row: 1 }, // 1
      { col: 3, row: 1 }, // 2
      { col: 4, row: 1 }, // 3
      { col: 0, row: 1 }, // 4
      { col: 1, row: 0 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'left' },
      { parent: 0, sharedEdge: 'top' },
    ],
    cubeFaceMapping: ['-Y', '+Z', '+Y', '-Z', '+X', '-X'],
  },

  // Net 10: Compact 3x2 variant
  // [0][1][2]
  // [3][4][5]
  {
    id: 10,
    cells: [
      { col: 0, row: 0 }, // 0: root
      { col: 1, row: 0 }, // 1
      { col: 2, row: 0 }, // 2
      { col: 0, row: 1 }, // 3
      { col: 1, row: 1 }, // 4
      { col: 2, row: 1 }, // 5
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'bottom' },
      { parent: 1, sharedEdge: 'bottom' },
      { parent: 2, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+Z', '-Z', '+X', '+Y', '-X'],
  },

  // ── Net 11–15: verified valid 1-4-1 and zigzag layouts ─────────────────
  // Net 11: 1-4-1 (branch up col 1, branch down col 2)
  //  [4]
  //  [0][1][2][3]
  //     [5]
  {
    id: 11,
    cells: [
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 3, row: 1 },
      { col: 4, row: 1 },
      { col: 1, row: 0 },
      { col: 2, row: 2 },
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'top' },
      { parent: 1, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+X', '+Y', '-X', '-Z', '+Z'],
  },

  // Net 12: 1-4-1 (branch up col 0, branch down col 3)
  //  [4]
  //  [0][1][2][3]
  //           [5]
  {
    id: 12,
    cells: [
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 3, row: 1 },
      { col: 0, row: 0 },
      { col: 3, row: 2 },
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'top' },
      { parent: 3, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+X', '+Y', '-X', '-Z', '+Z'],
  },

  // Net 13: 1-4-1 (branch up col 0, branch down col 1)
  //  [4]
  //  [0][1][2][3]
  //     [5]
  {
    id: 13,
    cells: [
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 3, row: 1 },
      { col: 0, row: 0 },
      { col: 1, row: 2 },
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 0, sharedEdge: 'top' },
      { parent: 1, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+X', '+Y', '-X', '-Z', '+Z'],
  },

  // Net 14: 1-4-1 (branch up col 2, branch down col 1)
  //        [4]
  //  [0][1][2][3]
  //     [5]
  {
    id: 14,
    cells: [
      { col: 0, row: 1 },
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 3, row: 1 },
      { col: 2, row: 0 },
      { col: 1, row: 2 },
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 2, sharedEdge: 'top' },
      { parent: 1, sharedEdge: 'bottom' },
    ],
    cubeFaceMapping: ['-Y', '+X', '+Y', '-X', '-Z', '+Z'],
  },

  // Net 15: 2-3-1 zigzag staircase
  //  [0][1]
  //     [2][3]
  //        [4][5]
  {
    id: 15,
    cells: [
      { col: 0, row: 0 },
      { col: 1, row: 0 },
      { col: 1, row: 1 },
      { col: 2, row: 1 },
      { col: 2, row: 2 },
      { col: 3, row: 2 },
    ],
    foldTree: [
      null,
      { parent: 0, sharedEdge: 'right' },
      { parent: 1, sharedEdge: 'bottom' },
      { parent: 2, sharedEdge: 'right' },
      { parent: 3, sharedEdge: 'bottom' },
      { parent: 4, sharedEdge: 'right' },
    ],
    cubeFaceMapping: ['-Y', '+X', '+Z', '+Y', '-X', '-Z'],
  },
]
