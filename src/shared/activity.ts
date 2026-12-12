export function activityDays(history: readonly {startUtc:number; creditedSeconds:number}[], count:number, today:Date) {
  const days = new Map<string, number>();
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    days.set(date.toDateString(), 0);
  }
  for (const entry of history) {
    const key = new Date(entry.startUtc).toDateString();
    if (days.has(key)) days.set(key, days.get(key)! + entry.creditedSeconds);
  }
  return Array.from(days, ([date, seconds]) => ({date, seconds}));
}

export function csvText(value: string) {
  const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replaceAll('"','""') + '"';
}
