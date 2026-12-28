// Zvuk, komentátor a podpichovacie hlášky po každom zápise. Reaguje na zmenu tabuľky,
// nie na tlačidlá, takže funguje rovnako na zapisovateľovi aj na sledujúcej TV.
import { useEffect, useRef } from 'react';
import { sounds } from '../lib/sounds.js';
import { commentator } from '../lib/commentator.js';
import { entryParts } from '../lib/dubbing.js';
import { deservesFunny, findNewEntry, soundForEntry } from '../lib/gameEvents.js';

// `onFunny(hráč)` zobrazí hlášku a vráti ju ako časť komentára (alebo null).
export function useGameFeedback({ rounds, players, totals, target, currentPlayer, hasWinner, deciding, t, soundSettings, onFunny }) {
  const prevRef = useRef(rounds);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = rounds;
    const entry = findNewEntry(prev, rounds);
    // Výherný zápis má vlastnú fanfáru.
    if (!entry || hasWinner) return;
    const sound = soundForEntry(entry, prev, rounds, players.length);
    sounds.play(sound);
    const funny = deservesFunny(entry, prev, players.length, target) ? onFunny(entry.player) : null;
    commentator.say(entryParts({
      entry, sound, players, deciding, t,
      mode: soundSettings.voice,
      info: soundSettings.comment.info,
      funny: soundSettings.comment.funny ? funny : null,
      missing: target - (totals[currentPlayer] || 0),
      nextPlayer: currentPlayer,
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rounds]);

  useEffect(() => {
    if (!deciding) return;
    sounds.play('drama');
    if (soundSettings.comment.info) commentator.say([{ clips: ['confirm'], text: t('dub.confirm') }], { append: true, delay: 1 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deciding]);
}
