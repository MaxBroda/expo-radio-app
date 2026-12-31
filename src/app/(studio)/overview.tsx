import { useRatings } from '@/components/studio/use-ratings';
import { useWishes } from '@/components/studio/use-wishes';
import { useNowPlaying } from '@/components/now-playing/use-now-playing';
import { useTickingNow } from '@/components/now-playing/use-ticking-now';
import { AreaScreen } from '@/components/area-screen';
import { NowPlayingBar } from '@/components/studio/now-playing-bar';
import { OfflineBanner } from '@/components/studio/offline-banner';
import { AppText } from '@/components/ui';
import { MoodCard } from '@/components/studio/mood-card';
import { KeyFigures } from '@/components/studio/key-figures';
import { LatestRating } from '@/components/studio/latest-rating';
import { TopWish } from '@/components/studio/top-wish';
import { spacing } from '@/theme';
import { ScrollView, StyleSheet } from 'react-native';

export default function OverviewScreen() {
  const ratings = useRatings();
  const { wishes, setStatus } = useWishes();
  const { state, retry } = useNowPlaying();
  const now = useTickingNow();

  const offline = state.status === 'offline';

  return (
    <AreaScreen area="studio">
      <NowPlayingBar state={state} />

      <OfflineBanner state={state} onRetry={retry} />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <MoodCard ratings={ratings} now={now} />

        {offline ? (
          <AppText tone="muted">
            Aktionen an der Wunschliste sind gesperrt, solange der Stand nicht aktuell ist.
          </AppText>
        ) : (
          <>
            <KeyFigures ratings={ratings} wishes={wishes} now={now} />
            <LatestRating ratings={ratings} now={now} />
            <TopWish wishes={wishes} onSetStatus={setStatus} />
          </>
        )}
      </ScrollView>
    </AreaScreen>
  );
}

const styles = StyleSheet.create({
  content: { gap: spacing.lg },
});
