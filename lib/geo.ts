/** Poligon persegi di sekitar titik lokasi; luas (hektar) menentukan panjang sisi. */
export function polygonAround(lat: number, lng: number, hectares: number) {
  const half = Math.max(Math.sqrt(Math.max(hectares, 0.04) * 10_000) / 2, 20) / 111_320;
  const dLng = half / Math.max(Math.cos((lat * Math.PI) / 180), 0.1);
  return {
    type: "Polygon" as const,
    coordinates: [[
      [lng - dLng, lat - half],
      [lng + dLng, lat - half],
      [lng + dLng, lat + half],
      [lng - dLng, lat + half],
      [lng - dLng, lat - half],
    ]],
  };
}

export function centroidOfPolygon(geo: { coordinates?: number[][][] } | null | undefined): [number, number] | null {
  const ring = geo?.coordinates?.[0]?.slice(0, -1) ?? [];
  if (!ring.length) return null;
  const lat = ring.reduce((sum, p) => sum + (p[1] ?? 0), 0) / ring.length;
  const lng = ring.reduce((sum, p) => sum + (p[0] ?? 0), 0) / ring.length;
  return [lat, lng];
}
