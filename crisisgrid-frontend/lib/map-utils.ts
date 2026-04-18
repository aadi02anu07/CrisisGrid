/**
 * Converts real lat/lng into normalised x/y (0–1) coordinates
 * for the CrisisGrid SVG map canvas.
 *
 * The fake map represents a generic metro area.
 * Adjust MAP_BOUNDS to match wherever your incidents will be.
 */

const MAP_BOUNDS = {
  latMin: 37.68,
  latMax: 37.84,
  lngMin: -122.55,
  lngMax: -122.35,
}

export function latLngToXY(lat: number, lng: number): { x: number; y: number } {
  const { latMin, latMax, lngMin, lngMax } = MAP_BOUNDS

  // Clamp so markers never fly off screen
  const clampedLat = Math.max(latMin, Math.min(latMax, lat))
  const clampedLng = Math.max(lngMin, Math.min(lngMax, lng))

  const x = (clampedLng - lngMin) / (lngMax - lngMin)
  // SVG y-axis is inverted (top = 0), latitude increases northward
  const y = 1 - (clampedLat - latMin) / (latMax - latMin)

  // Clamp to 5–95% so markers don't sit on the edge
  return {
    x: Math.max(0.05, Math.min(0.95, x)),
    y: Math.max(0.05, Math.min(0.95, y)),
  }
}

/** "2 minutes ago", "1 hour ago", etc. */
export function timeAgo(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1)  return "just now"
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24)  return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

/** Capitalises the first letter */
export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
