export function makePairKey(firstId, secondId) {
  return [String(firstId), String(secondId)].sort().join(":");
}
