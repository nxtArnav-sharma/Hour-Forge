import { describe, expect, it } from 'vitest';
import { activityDays, csvText } from '../../src/shared/activity';

describe('Local playtime summaries', () => {
  it('includes today and the six previous dates in order', () => {
    const entries = [25,26,31,31].map(day => ({startUtc:new Date(2025,11,day,23,59).getTime(),creditedSeconds:40}));
    const days=activityDays(entries,7,new Date(2026,0,1,0,1));
    expect(days.map(d=>d.seconds)).toEqual([40,0,0,0,0,80,0]);
  });
  it('excludes a matching weekday and date from an earlier year', () => {
    const days = activityDays([{startUtc:new Date(2020,11,12).getTime(),creditedSeconds:3600}],30,new Date(2026,11,12));
    expect(days).toHaveLength(30);
    expect(days.every(d=>d.seconds===0)).toBe(true);
  });
  it('escapes commas, quotes and formula prefixes in export fields', () => {
    expect(csvText('A, "B"')).toEqual('"A, ""B"""');
    expect(csvText(' =1+1')).toEqual("\"' =1+1\"");
  });
});
