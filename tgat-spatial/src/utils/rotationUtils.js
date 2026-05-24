import * as THREE from 'three'

// Generate all 24 distinct cube orientations as quaternions via BFS
export function buildCubeOrientationGroup() {
  const q90X = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)
  const q90Y = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)

  const seen = new Set()
  const result = []
  const queue = [new THREE.Quaternion()] // identity

  while (queue.length && result.length < 24) {
    const q = queue.shift()
    const key = quatKey(q)
    if (seen.has(key)) continue
    seen.add(key)
    result.push(q.clone())

    const qx = q.clone().multiply(q90X)
    const qy = q.clone().multiply(q90Y)
    queue.push(qx, qy)
  }

  return result
}

function quatKey(q) {
  return [q.x, q.y, q.z, q.w].map(n => Math.round(n * 1000) / 1000).join(',')
}

export function quatAngle(q1, q2) {
  const dot = Math.abs(q1.dot(q2))
  return 2 * Math.acos(Math.min(dot, 1))
}

let _orientations = null
export function getCanonicalOrientations() {
  if (!_orientations) _orientations = buildCubeOrientationGroup()
  return _orientations
}
