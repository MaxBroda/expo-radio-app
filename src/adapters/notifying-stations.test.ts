import type { Rating, RatingId, RatingInput } from '@/domain/rating';
import type { TrackId } from '@/domain/track';
import type { Wish, WishId, WishInput } from '@/domain/wish';
import type { FeedbackHub } from '@/ports/feedback-hub';
import type { NotificationService } from '@/ports/notification-service';
import type { WishSystem } from '@/ports/wish-system';
import { NotifyingFeedbackHub, NotifyingWishSystem } from './notifying-stations';

const ratingInput: RatingInput = {
  score: 4,
  subject: { kind: 'track', trackId: 't_1' as TrackId },
};
const savedRating: Rating = {
  ...ratingInput,
  id: 'r_1' as RatingId,
  createdAt: new Date(2026, 9, 15, 18, 40, 0),
};

const wishInput: WishInput = { song: { kind: 'freeText', description: 'Wish song' } };
const savedWish: Wish = {
  ...wishInput,
  id: 'w_1' as WishId,
  createdAt: new Date(2026, 9, 15, 18, 40, 0),
  votes: 1,
  status: 'open',
};

const createNotifications = () =>
  ({
    notifyModerator: jest.fn(async () => {}),
    subscribe: jest.fn(() => () => {}),
  }) satisfies NotificationService;

const offline = async (): Promise<never> => {
  throw new Error('offline');
};

describe('NotifyingFeedbackHub', () => {
  // equivalence class: rating saved
  it('notifies the moderator about the saved rating', async () => {
    const hub: FeedbackHub = { submitRating: async () => savedRating, list: async () => [] };
    const notifications = createNotifications();

    const rating = await new NotifyingFeedbackHub(hub, notifications).submitRating(ratingInput);

    expect(rating).toBe(savedRating);
    expect(notifications.notifyModerator).toHaveBeenCalledWith({
      type: 'rating',
      rating: savedRating,
    });
  });

  // equivalence class: saving fails
  it('does not notify the moderator when saving fails', async () => {
    const hub: FeedbackHub = { submitRating: offline, list: async () => [] };
    const notifications = createNotifications();

    await expect(
      new NotifyingFeedbackHub(hub, notifications).submitRating(ratingInput),
    ).rejects.toThrow('offline');
    expect(notifications.notifyModerator).not.toHaveBeenCalled();
  });
});

describe('NotifyingWishSystem', () => {
  const wishSystem = (submitRequest: WishSystem['submitRequest']): WishSystem => ({
    submitRequest,
    list: async () => [],
    setStatus: async () => savedWish,
    quota: jest.fn(),
  });

  // equivalence class: wish saved
  it('notifies the moderator about the saved wish', async () => {
    const notifications = createNotifications();

    const wish = await new NotifyingWishSystem(
      wishSystem(async () => savedWish),
      notifications,
    ).submitRequest(wishInput);

    expect(wish).toBe(savedWish);
    expect(notifications.notifyModerator).toHaveBeenCalledWith({ type: 'wish', wish: savedWish });
  });

  // equivalence class: saving fails
  it('does not notify the moderator when saving fails', async () => {
    const notifications = createNotifications();

    await expect(
      new NotifyingWishSystem(wishSystem(offline), notifications).submitRequest(wishInput),
    ).rejects.toThrow('offline');
    expect(notifications.notifyModerator).not.toHaveBeenCalled();
  });
});
