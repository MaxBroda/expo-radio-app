import type { RatingId } from '@/domain/rating';
import type { StudioEvent } from '@/domain/studio-event';
import type { TrackId } from '@/domain/track';
import { StubNotificationService } from './stub-notification-service';

const event: StudioEvent = {
  type: 'rating',
  rating: {
    id: 'r_1' as RatingId,
    score: 4,
    subject: { kind: 'track', trackId: 't_1' as TrackId },
    createdAt: new Date(2026, 9, 15, 18, 40, 0),
  },
};

describe('StubNotificationService', () => {
  // equivalence class: one subscriber
  it('passes the event to a subscriber', async () => {
    const service = new StubNotificationService();
    const handler = jest.fn();
    service.subscribe(handler);

    await service.notifyModerator(event);

    expect(handler).toHaveBeenCalledWith(event);
  });

  // equivalence class: several subscribers
  it('passes the event to every subscriber', async () => {
    const service = new StubNotificationService();
    const firstHandler = jest.fn();
    const secondHandler = jest.fn();
    service.subscribe(firstHandler);
    service.subscribe(secondHandler);

    await service.notifyModerator(event);

    expect(firstHandler).toHaveBeenCalledWith(event);
    expect(secondHandler).toHaveBeenCalledWith(event);
  });

  // equivalence class: unsubscribed
  it('stops passing events after unsubscribing', async () => {
    const service = new StubNotificationService();
    const handler = jest.fn();
    const unsubscribe = service.subscribe(handler);

    unsubscribe();
    await service.notifyModerator(event);

    expect(handler).not.toHaveBeenCalled();
  });

  // boundary: on point 0 subscribers
  // boundary: off point 1 subscriber, see 'passes the event to one subscriber'
  it('notifies without error when nobody is subscribed', async () => {
    const service = new StubNotificationService();

    await expect(service.notifyModerator(event)).resolves.toBeUndefined();
  });
});
