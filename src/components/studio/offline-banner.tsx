import type { NowPlayingState } from '@/components/now-playing/use-now-playing';
import { useTheme } from '@/theme';
import { AppButton, StatusBanner } from '@/components/ui';
import { CircleAlert, RotateCw } from 'lucide-react-native';

type Props = {
  state: NowPlayingState;
  onRetry: () => void;
};

export function OfflineBanner({ state, onRetry }: Props) {
  const colors = useTheme();

  if (state.status !== 'offline') return null;

  return (
    <>
      <StatusBanner
        tone="error"
        title="Keine Verbindung zum Feedback-Dienst"
        text="Ticker und Barometer stehen still. Neue Bewertungen gehen nicht verloren — sie werden nachgeliefert, sobald die Verbindung steht."
        icon={<CircleAlert size={20} color={colors.critical.text} />}
      />
      <AppButton
        label="Erneut verbinden"
        icon={<RotateCw size={18} color={colors.accent.ink} />}
        onPress={onRetry}
      />
    </>
  );
}
