/** Diametre (px) d'un cluster selon le nombre de lieux : 4 paliers, jamais sous 44 px (cible tactile). */
export function clusterSize(count: number): number {
  if (count >= 200) return 60
  if (count >= 50) return 54
  if (count >= 10) return 48
  return 44
}
