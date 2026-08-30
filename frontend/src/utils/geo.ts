export function degreesToCompass(deg?: number | null): string {
  if (deg === undefined || deg === null) return 'N/A';
  const val = Math.floor((deg / 22.5) + 0.5);
  const arr = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return arr[val % 16];
}

export function getBearingDescription(bearing?: number | null): string {
  if (bearing === undefined || bearing === null) return 'Unknown';
  return `${bearing.toFixed(1)}° (${degreesToCompass(bearing)})`;
}
