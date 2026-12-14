// Time-based availability. Each window is [start, end) in elapsed minutes.
export function budget(minutes, target, windows) {
  if (!Number.isFinite(minutes) || minutes <= 0 || !Number.isFinite(target) ||
      target <= 0 || target > 100) throw new RangeError('Invalid period or target');
  let outage = 0, covered = 0;
  for (const [start,end] of [...windows].sort((a,b) => a[0]-b[0])) {
    if (![start,end].every(Number.isFinite) || end <= start)
      throw new RangeError('Invalid outage window');
    const stop = Math.min(minutes, end);
    outage += Math.max(0, stop - Math.max(covered, start));
    covered = Math.max(covered, stop);
  }
  const allowed = minutes * (100 - target) / 100;
  return {outage, remaining: Number((allowed - outage).toFixed(8)),
          availability: 100 * (minutes - outage) / minutes};
}
