import { demoDay, demoMoment } from '@/demo/demo-clock';

import { catalog } from './catalog';
import { ownDemoRatings } from './own-ratings';
import { Rotation } from './rotation';
import { schedule } from './schedule';

const rotation = new Rotation(catalog, schedule, demoDay);
const now = new Date(2026, 9, 15, 18, 42);

test('rates the last played track high and an earlier one low', () => {
  const history = rotation.history(now, 5);

  expect(ownDemoRatings(rotation, schedule, now)).toEqual([
    { subject: { kind: 'track', trackId: history[0].track.id }, score: 4 },
    { subject: { kind: 'track', trackId: history[4].track.id }, score: 2 },
  ]);
});

test('never rates the track on air, so it stays open for the demo', () => {
  const onAir = rotation.at(now).track.id;

  expect(ownDemoRatings(rotation, schedule, now).map(({ subject }) => subject)).not.toContainEqual({
    kind: 'track',
    trackId: onAir,
  });
});

test('keeps the same tracks when the seed is written later in the same show', () => {
  const atStart = ownDemoRatings(rotation, schedule, now);

  for (const minute of [45, 59]) {
    const later = new Date(2026, 9, 15, 18, minute);
    expect(rotation.history(later, 1)[0].track.id).not.toBe(rotation.history(now, 1)[0].track.id);
    expect(ownDemoRatings(rotation, schedule, later)).toEqual(atStart);
  }
});

test('picks tracks of the new show after a jump', () => {
  const morning = demoMoment(schedule.slot('morgen'));
  const history = rotation.history(morning, 5);

  expect(ownDemoRatings(rotation, schedule, morning).map(({ subject }) => subject)).toEqual([
    { kind: 'track', trackId: history[0].track.id },
    { kind: 'track', trackId: history[4].track.id },
  ]);
});
