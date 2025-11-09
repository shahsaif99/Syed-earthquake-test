export function getMagnitudeColor(magnitude: number | null): string {
  if (!magnitude) return 'grey';
  if (magnitude < 2) return 'green';
  if (magnitude < 4) return 'light-green';
  if (magnitude < 5) return 'yellow';
  if (magnitude < 6) return 'orange';
  return 'red';
}

export function getMagnitudeRGB(magnitude: number): [number, number, number] {
  if (magnitude < 2) return [76, 175, 80];
  if (magnitude < 4) return [139, 195, 74];
  if (magnitude < 5) return [255, 235, 59];
  if (magnitude < 6) return [255, 152, 0];
  return [244, 67, 54];
}
