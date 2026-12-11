import { useEffect, useState } from 'react';

import type { RatingSubject } from '@/domain/rating';
import { useStations } from '@/stations/stations-provider';

export function useSubjectName(subject: RatingSubject) {
  const { musicDatabase, playout } = useStations();
  const [name, setName] = useState('');

  useEffect(() => {
    if (subject.kind === 'track') {
      musicDatabase.lookup(subject.trackId).then(
        (track) => {
          if (track) setName(`${track.title} — ${track.artist}`);
        },
        () => {},
      );
    } else {
      playout.getShow(subject.showId).then(
        (show) => {
          if (show) setName(show.hostName ? `${show.title} — ${show.hostName}` : show.title);
        },
        () => {},
      );
    }
  }, [musicDatabase, playout, subject]);

  return name;
}
