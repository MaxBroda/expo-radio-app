import { calculateMood } from './mood';
import type { Rating, RatingId, Score } from './rating';
import type { TrackId } from './track';

const now = new Date(2026, 9, 15, 18, 45, 0);

const ratingAt = (hour: number, minute: number, second: number, score: Score): Rating => ({
  id: `r_${hour}_${minute}_${second}` as RatingId,
  score,
  subject: { kind: 'track', trackId: 't_1' as TrackId },
  createdAt: new Date(2026, 9, 15, hour, minute, second),
});

describe('calculateMood', () => {
  // equivalence class: no ratings
  it('has no average and no trend without ratings', () => {
    const mood = calculateMood([], now);

    expect(mood.recent).toEqual([]);
    expect(mood.average).toBeUndefined();
    expect(mood.trend).toBeUndefined();
  });

  // equivalence class: last 15 mins only
  it('averages the ratings of the last 15 minutes', () => {
    const mood = calculateMood([ratingAt(18, 40, 0, 4), ratingAt(18, 35, 0, 5)], now);

    expect(mood.average).toBe(4.5);
  });

  // equivalence class: last 15 mins only, so no trend
  it('has no trend when the 15 minutes before are empty', () => {
    const mood = calculateMood([ratingAt(18, 40, 0, 5)], now);

    expect(mood.trend).toBeUndefined();
  });

  // equivalence class: last 15 mins and the 15 mins before
  it('compares the average with the 15 minutes before', () => {
    const mood = calculateMood([ratingAt(18, 40, 0, 5), ratingAt(18, 20, 0, 3)], now);

    expect(mood.trend).toBe(2);
  });

  // boundary: on point 18:30
  // boundary: off point 18:30:01
  it('ignores a rating exactly 15 minutes ago but counts one a second later', () => {
    const mood = calculateMood([ratingAt(18, 30, 0, 1), ratingAt(18, 30, 1, 5)], now);

    expect(mood.recent.map((rating) => rating.score)).toEqual([5]);
  });

  // boundary: on point 18:45
  it('counts a rating made exactly now', () => {
    const mood = calculateMood([ratingAt(18, 45, 0, 3)], now);

    expect(mood.average).toBe(3);
  });

  // experience: the bars need the ratings in order
  it('sorts the recent ratings from oldest to newest', () => {
    const mood = calculateMood([ratingAt(18, 40, 0, 4), ratingAt(18, 35, 0, 5)], now);

    expect(mood.recent.map((rating) => rating.score)).toEqual([5, 4]);
  });
});
