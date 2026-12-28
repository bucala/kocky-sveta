import React, { useEffect, useState } from 'react';
import { Volume2, Minus, Plus, Play, Smartphone, Megaphone, AlertCircle, Mic, Laugh, Info, Trophy } from 'lucide-react';
import { Header } from '../components/ui.jsx';
import { ToggleRow } from '../atoms/ToggleRow.jsx';
import { sounds } from '../lib/sounds.js';
import { SOUND_GROUPS, LEVELS, VOICE_MODES, SPEAKERS } from '../lib/soundSettings.js';
import { commentator } from '../lib/commentator.js';
import { speechAvailable } from '../lib/speech.js';
import { hapticFeedback, HAPTICS } from '../lib/extensions.js';
import { useT, useLang } from '../lib/i18n.js';

function Choice({ options, value, onChange, label, cols }) {
  return (
    <div className={`grid gap-2 ${cols}`} role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={id} aria-pressed={value === id} onClick={() => onChange(id)}
          className={`ks-press px-1 py-2 rounded-sm border ks-body text-sm font-semibold ${value === id ? 'ks-gold-bg border-transparent' : 'ks-border-sub ks-muted'}`}>
          {text}
        </button>
      ))}
    </div>
  );
}

export function SoundSettingsScreen({ onBack, settings, onChange, hapticEnabled, onHapticToggle }) {
  const t = useT();
  const lang = useLang();
  const [hasVoice, setHasVoice] = useState(null);
  useEffect(() => {
    let live = true;
    speechAvailable(lang).then((ok) => { if (live) setHasVoice(ok); });
    return () => { live = false; };
  }, [lang]);

  // Ukážka musí znieť už s novou hodnotou, nie až po prekreslení.
  const change = (patch, preview) => {
    const next = { ...settings, ...patch };
    onChange(next);
    if (preview) { sounds.configure(next); sounds.preview(preview); }
  };
  const setVolume = (v) => change({ volume: Math.min(100, Math.max(0, v)) }, 'score');
  // Zmena hlasu alebo komentára sa hneď ozve ukážkou.
  const changeVoice = (patch, parts) => {
    const next = { ...settings, ...patch };
    onChange(next);
    commentator.configure(next, lang);
    if (parts) commentator.say(parts, { delay: 0 }); else commentator.stop();
  };
  const entrySample = (mode) => [
    mode === 'full' && { clips: ['n350'], text: t('speech.points', { name: t('sound.voice.sampleA'), n: 350 }) },
    { clips: ['next', 'left', 'k1', 'n200'], text: t('speech.turn', { name: t('sound.voice.sampleB'), n: 1200 }) },
  ];
  const COMMENT_ROWS = [
    ['funny', Laugh, { clips: ['f5'], text: lang === 'sk' ? 'Hej majster… si si istý?' : '' }],
    ['info', Info, { clips: ['leader'], text: t('dub.leader') }],
    ['result', Trophy, { clips: ['win1'], text: t('speech.win', { name: t('sound.voice.sampleA') }) }],
  ];

  return (
    <div className="min-h-screen ks-fade pb-8">
      <Header title={t('sound.title')} onBack={onBack} />
      <div className="p-4 max-w-2xl mx-auto space-y-3">
        <ToggleRow icon={Volume2} title={t('visual.sound.title')} subtitle={t(settings.enabled ? 'visual.sound.on' : 'visual.sound.off')}
          enabled={settings.enabled} onToggle={() => change({ enabled: !settings.enabled }, 'score')} />

        {settings.enabled && (
          <>
            <div className="ks-card p-3 rounded-sm">
              <div className="flex items-center gap-3">
                <div className="flex-1 ks-display ks-cream font-semibold">{t('sound.volume')}</div>
                <button aria-label={t('sound.volume.down')} disabled={settings.volume <= 0} onClick={() => setVolume(settings.volume - 10)}
                  className="ks-press w-11 h-11 rounded-sm border ks-border-sub ks-cream flex items-center justify-center disabled:opacity-40"><Minus size={18} /></button>
                <div className="ks-mono ks-gold w-14 text-center" aria-live="polite">{settings.volume} %</div>
                <button aria-label={t('sound.volume.up')} disabled={settings.volume >= 100} onClick={() => setVolume(settings.volume + 10)}
                  className="ks-press w-11 h-11 rounded-sm border ks-border-sub ks-cream flex items-center justify-center disabled:opacity-40"><Plus size={18} /></button>
              </div>
              <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden mt-3">
                <div className="h-full ks-gold-bg" style={{ width: `${settings.volume}%` }} />
              </div>
            </div>

            <div className="ks-card p-3 rounded-sm space-y-2">
              <div className="ks-display ks-cream font-semibold">{t('sound.pack')}</div>
              <Choice cols="grid-cols-2" label={t('sound.pack')} value={settings.pack}
                options={[['real', t('sound.pack.real')], ['tones', t('sound.pack.tones')]]}
                onChange={(pack) => change({ pack }, 'score')} />
            </div>

            <div className="ks-mono ks-gold text-xs px-1 pt-3">{t('sound.groups')}</div>
            {Object.entries(SOUND_GROUPS).map(([group, [first]]) => (
              <div key={group} className="ks-card p-3 rounded-sm space-y-2">
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="ks-display ks-cream font-semibold">{t(`sound.g.${group}`)}</div>
                    <div className="ks-muted text-xs">{t(`sound.g.${group}.sub`)}</div>
                  </div>
                  <button aria-label={t('sound.preview', { name: t(`sound.g.${group}`) })} disabled={!settings.levels[group]}
                    onClick={() => sounds.preview(first)}
                    className="ks-press w-11 h-11 rounded-sm border ks-border-sub ks-gold flex items-center justify-center disabled:opacity-40"><Play size={16} /></button>
                </div>
                <Choice cols="grid-cols-4" label={t(`sound.g.${group}`)} value={settings.levels[group]}
                  options={LEVELS.map((_, i) => [i, t(`sound.level.${i}`)])}
                  onChange={(level) => change({ levels: { ...settings.levels, [group]: level } }, first)} />
              </div>
            ))}

            <div className="ks-mono ks-gold text-xs px-1 pt-3">{t('sound.voice.section')}</div>
            <div className="ks-card p-3 rounded-sm space-y-2">
              <div className="flex items-center gap-3">
                <Mic size={20} className="ks-gold shrink-0" />
                <div className="flex-1">
                  <div className="ks-display ks-cream font-semibold">{t('sound.speaker')}</div>
                  <div className="ks-muted text-xs">{t(settings.speaker === 'device' ? 'sound.speaker.sub.device' : 'sound.speaker.sub.dub')}</div>
                </div>
              </div>
              <Choice cols="grid-cols-3" label={t('sound.speaker')} value={settings.speaker}
                options={SPEAKERS.map((s) => [s, t(`sound.speaker.${s}`)])}
                onChange={(speaker) => changeVoice({ speaker }, [{ clips: ['start'], text: t('dub.start') }])} />
              {settings.speaker === 'device' && hasVoice === false && (
                <div className="flex items-start gap-2 text-xs ks-text-accent" role="status">
                  <AlertCircle size={14} className="shrink-0 mt-0.5" /> {t('sound.voice.missing')}
                </div>
              )}
            </div>

            <div className="ks-card p-3 rounded-sm space-y-2">
              <div className="flex items-center gap-3">
                <Megaphone size={20} className="ks-gold shrink-0" />
                <div className="flex-1">
                  <div className="ks-display ks-cream font-semibold">{t('sound.voice')}</div>
                  <div className="ks-muted text-xs">{t('sound.voice.sub')}</div>
                </div>
              </div>
              <Choice cols="grid-cols-3" label={t('sound.voice')} value={settings.voice}
                options={VOICE_MODES.map((m) => [m, t(`sound.voice.${m}`)])}
                onChange={(voice) => changeVoice({ voice }, voice === 'off' ? null : entrySample(voice))} />
            </div>

            {COMMENT_ROWS.map(([id, icon, part]) => (
              <ToggleRow key={id} icon={icon} title={t(`sound.comment.${id}`)} subtitle={t(`sound.comment.${id}.sub`)}
                enabled={settings.comment[id]}
                onToggle={() => changeVoice({ comment: { ...settings.comment, [id]: !settings.comment[id] } }, settings.comment[id] ? null : [part])} />
            ))}
          </>
        )}

        <div className="ks-mono ks-gold text-xs px-1 pt-3">{t('sound.haptic.section')}</div>
        <ToggleRow icon={Smartphone} title={t('visual.haptic.title')} subtitle={t(hapticEnabled ? 'visual.haptic.on' : 'visual.haptic.off')}
          enabled={hapticEnabled} onToggle={() => { if (!hapticEnabled) hapticFeedback(HAPTICS.win); onHapticToggle(); }} />
      </div>
    </div>
  );
}
