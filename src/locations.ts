// Coordenadas da maquete: os lugares são demonstrativos, não assentos oficiais.
export type Location = { row: number; place: number; eye: [number, number, number] };
export type SeatChoice = { row: number; place: number };
const ranges = [[0, 20], [0, 48], [0, 6], [6, 11], [11, 20]];
export function rowsFor(sector: number) { return sector === 0 || sector === 1 ? 29 : sector === 3 ? 2 : 22; }

// Reproduz os segmentos, degraus, corredores e túneis da geometria de model.ts.
export function placesFor(sector: number, row: number): Location[] {
  const r = Math.max(0, Math.min(rowsFor(sector) - 1, row - 1));
  if (sector === 3) {
    return Array.from({ length: 9 }, (_, k) => ({
      row: r + 1, place: k + 1, eye: [-9 + k * 3, 10.45 + r * 0.25, 54.85 + r * 0.8],
    }));
  }
  const curved = sector === 1, social = sector >= 2, N = curved ? 48 : 20;
  const R = 41 + r * 0.83, Y = 1 + r * 0.447;
  const points: Location[] = [];
  for (let j = ranges[sector][0]; j < ranges[sector][1]; j++) {
    const a = curved ? -Math.PI * (j + 0.5) / N : social ? 0 : Math.PI;
    const s = Math.sin(a), c = Math.cos(a), X = curved ? -40 : -40 + (j + 0.5) * 5;
    const W = curved ? Math.PI * R / N : 5;
    if (j % 5 === 2 && r >= 6 && r < 11) continue;
    for (let k = 0; k < Math.floor(W / 0.55); k++) {
      if (j % 3 === 0 && k < 2) continue;
      const off = (k + 0.5) * 0.55 - W / 2;
      points.push({ row: r + 1, place: points.length + 1, eye: [X + s * R + c * off, Y + 1.55, c * R - s * off] });
    }
  }
  return points;
}
export function getLocation(sector: number, choice?: SeatChoice): Location {
  const row = choice?.row ?? Math.ceil(rowsFor(sector) / 2);
  const options = placesFor(sector, row);
  const place = Math.max(1, Math.min(options.length, choice?.place ?? Math.ceil(options.length / 2)));
  return options[place - 1];
}
export function nearestLocation(sector: number, point: { x: number; y: number; z: number }): SeatChoice {
  let closest = getLocation(sector), distance = Infinity;
  for (let row = 1; row <= rowsFor(sector); row++) {
    for (const location of placesFor(sector, row)) {
      const [x, y, z] = location.eye;
      const d = (x - point.x) ** 2 + (y - 1.3 - point.y) ** 2 + (z - point.z) ** 2;
      if (d < distance) { closest = location; distance = d; }
    }
  }
  return { row: closest.row, place: closest.place };
}
export function locationLabel(location: SeatChoice) {
  return `Fileira ${location.row} · Lugar ${location.place}`;
}
