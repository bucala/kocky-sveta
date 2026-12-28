// Zvuk, hlas a podpichovacie hlášky po každom zápise. Reaguje na zmenu tabuľky,
// nie na tlačidlá, takže funguje rovnako na zapisovateľovi aj na sledujúcej TV.
import { useEffect, useRef } from 'react';
import { sounds } from '../lib/sounds.js';
import { speak } from '../lib/speech.js';
import { deservesFunny, findNewEntry, soundForEntry } from '../lib/gameEvents.js';

export function useGameFeedback({ rounds, players, totals, target, currentPlayer, hasWinner, deciding, lang, t, voice, voiceVolume, onFunny }) {
  const prevRef = useRef(rounds);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = rounds;
    const entry = findNewEntry(prev, rounds);
    // Výherný zápis má vlastnú fanfáru.
    if (!entry || hasWinner) return;
    sounds.play(soundForEntry(entry, prev, rounds, players.length));
    if (deservesFunny(entry, prev, players.length, target)) onFunny(entry.player);
    if (voice === 'off') return;
    const parts = [];
    if (voice === 'full') {
      const name = players[entry.player];
      if (typeof entry.value !== 'number' || entry.value === 0) parts.push(t('speech.dash', { name }));
      else parts.push(t(entry.value < 0 ? 'speech.penalty' : 'speech.points', { name, n: Math.abs(entry.value) }));
    }
    const missing = target - (totals[currentPlayer] || 0);
    parts.push(t(missing > 0 ? 'speech.turn' : 'speech.turnOnly', { name: players[currentPlayer], n: missing }));
    speak(parts.join(' '), lang, voiceVolume);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rounds]);

  useEffect(() => { if (deciding) sounds.play('drama'); }, [deciding]);
}
