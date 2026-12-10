import React, { useState, useRef } from 'react';
import { Play, Target, Plus, X, UserPlus, Check, Pencil } from 'lucide-react';
import { GoldButton, Ornament, Header } from '../components/ui.jsx';
import { TARGET_OPTIONS, MIN_TARGET } from '../constants/game.js';
import { useT, useLang, numberLocale } from '../lib/i18n.js';
import { showConfirm } from '../components/Dialogs.jsx';

export function NewTournament({ onBack, onStart, knownPlayers = [], onKnownPlayersChange, defaultTarget = 10000 }) {
  const t = useT();
  const lang = useLang();
  const fmtNum = (n) => n.toLocaleString(numberLocale(lang));
  const [count, setCount] = useState(3);
  // Predvolený cieľ z pravidla r15; iná hodnota než 5 000/10 000 sa ponúkne ako vlastný cieľ.
  const initialTarget = Number(defaultTarget) > 0 ? Math.max(MIN_TARGET, Math.round(Number(defaultTarget))) : 10000;
  const targetOptions = TARGET_OPTIONS.some(o => o.value === initialTarget)
    ? TARGET_OPTIONS
    : [...TARGET_OPTIONS, { value: initialTarget, label: 'Vlastný cieľ', labelKey: 'newt.target.custom' }];
  const [target, setTarget] = useState(initialTarget);
  const [selected, setSelected] = useState([]); // ordered list of selected names
  const [newName, setNewName] = useState('');
  const [showAddInput, setShowAddInput] = useState(false);
  // Mazanie zo zoznamu je v samostatnom režime úprav – na dotyku ani na TV
  // nie je hover, takže skryté tlačidlo sa nedalo bezpečne použiť.
  const [editingList, setEditingList] = useState(false);
  const inputRef = useRef(null);

  const togglePlayer = (name) => {
    setSelected(prev => {
      if (prev.includes(name)) {
        return prev.filter(n => n !== name);
      }
      if (prev.length >= count) {
        // replace last slot
        return [...prev.slice(0, count - 1), name];
      }
      return [...prev, name];
    });
  };

  const removeSlot = (i) => {
    setSelected(prev => prev.filter((_, idx) => idx !== i));
  };

  const handleAddNew = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    if (!knownPlayers.includes(trimmed)) {
      onKnownPlayersChange?.([...knownPlayers, trimmed]);
    }
    if (selected.length < count && !selected.includes(trimmed)) {
      setSelected(prev => [...prev, trimmed]);
    }
    setNewName('');
    setShowAddInput(false);
  };

  const removeKnown = async (name) => {
    if (!(await showConfirm(t('newt.removePlayer.msg', { name }), { title: t('newt.removePlayer.title'), confirmLabel: t('remove'), danger: true }))) return;
    onKnownPlayersChange?.(knownPlayers.filter(n => n !== name));
    setSelected(prev => prev.filter(n => n !== name));
  };

  function handleStart() {
    const playerNames = Array.from({ length: count }, (_, i) =>
      selected[i]?.trim() || t('game.playerN', { n: i + 1 })
    );
    onStart(playerNames, target);
  }

  return (
    <div className="min-h-screen ks-fade pb-8">
      <Header title={t('newt.title')} onBack={onBack} />
      <div className="p-5 max-w-md mx-auto space-y-6">

        {/* Target */}
        <div>
          <div className="ks-mono ks-gold text-xs mb-3 flex items-center gap-2"><Target size={12} /> {t('newt.target')}</div>
          <div className={`grid gap-2 ${targetOptions.length > 2 ? 'grid-cols-3' : 'grid-cols-2'}`}>
            {targetOptions.map(opt => (
              <button key={opt.value} onClick={() => setTarget(opt.value)}
                className={`ks-press py-3 px-3 rounded-sm text-left ${target === opt.value ? 'ks-gold-bg' : 'ks-card ks-cream'}`}>
                <div className="ks-display text-2xl font-semibold leading-tight">{fmtNum(opt.value)}</div>
                <div className={`text-xs ${target === opt.value ? 'opacity-80' : 'ks-muted'}`}>{opt.labelKey ? t(opt.labelKey) : opt.label}</div>
              </button>
            ))}
          </div>
        </div>

        <Ornament />

        {/* Player count */}
        <div>
          <div className="ks-mono ks-gold text-xs mb-3">{t('newt.count')}</div>
          <div className="grid grid-cols-5 gap-2">
            {[2,3,4,5,6].map(n => (
              <button key={n} onClick={() => { setCount(n); setSelected(prev => prev.slice(0, n)); }}
                className={`ks-press py-3 rounded-sm ks-display text-2xl font-semibold ${count === n ? 'ks-gold-bg' : 'ks-card ks-cream'}`}>
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Selected slots */}
        <div>
          <div className="ks-mono ks-gold text-xs mb-3">{t('newt.selected')}</div>
          <div className="space-y-2">
            {Array.from({ length: count }).map((_, i) => {
              const name = selected[i];
              return (
                <div key={i} className="ks-card flex items-center gap-3 p-2 rounded-sm">
                  <div className="w-9 h-9 rounded-sm border ks-border-accent ks-gold ks-display flex items-center justify-center text-lg font-semibold flex-shrink-0">
                    {i + 1}
                  </div>
                  {name ? (
                    <>
                      <span className="flex-1 ks-cream ks-body text-lg">{name}</span>
                      <button onClick={() => removeSlot(i)} className="ks-press opacity-50 hover:opacity-100 p-1">
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <span className="flex-1 ks-muted ks-body text-base italic">{t('newt.slot.empty')}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <Ornament />

        {/* Known players picker */}
        <div>
          <div className="ks-mono ks-gold text-xs mb-3 flex items-center justify-between">
            <span>{t('newt.list')}</span>
            <span className="flex items-center gap-3">
            {knownPlayers.length > 0 && (
              <button
                onClick={() => setEditingList(v => !v)}
                className={`ks-press flex items-center gap-1 text-xs ${editingList ? 'opacity-100' : 'opacity-70 hover:opacity-100'}`}
                aria-pressed={editingList}
              >
                {editingList ? <Check size={12} /> : <Pencil size={12} />} {editingList ? t('newt.list.done') : t('newt.list.edit')}
              </button>
            )}
            <button
              onClick={() => { setShowAddInput(v => !v); setTimeout(() => inputRef.current?.focus(), 50); }}
              className="ks-press flex items-center gap-1 text-xs opacity-70 hover:opacity-100"
            >
              <UserPlus size={12} /> {t('add')}
            </button>
            </span>
          </div>

          {showAddInput && (
            <div className="ks-card flex items-center gap-2 p-2 rounded-sm mb-3">
              <input
                ref={inputRef}
                value={newName}
                onChange={e => setNewName(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') handleAddNew(); if (e.key === 'Escape') { setShowAddInput(false); setNewName(''); } }}
                placeholder={t('newt.input.placeholder')}
                maxLength={18}
                className="flex-1 bg-transparent ks-cream ks-body text-base outline-none placeholder:text-stone-600"
              />
              <button onClick={handleAddNew} className="ks-press ks-gold p-1"><Check size={16} /></button>
              <button onClick={() => { setShowAddInput(false); setNewName(''); }} className="ks-press opacity-50 p-1"><X size={16} /></button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {knownPlayers.map(name => {
              const isSelected = selected.includes(name);
              const slotIndex = selected.indexOf(name);
              return (
                <div key={name} className="relative group">
                  <button
                    onClick={() => togglePlayer(name)}
                    className={`ks-press px-3 py-1.5 rounded-full ks-body text-sm flex items-center gap-1.5 transition-all ${
                      isSelected
                        ? 'ks-gold-bg font-semibold'
                        : 'ks-card ks-cream border ks-border'
                    }`}
                  >
                    {isSelected && (
                      <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-xs font-bold leading-none">
                        {slotIndex + 1}
                      </span>
                    )}
                    {name}
                  </button>
                  {/* Odstránenie zo zoznamu – iba v režime úprav, viditeľné a dosiahnuteľné aj D-padom */}
                  {editingList && (
                    <button
                      onClick={() => removeKnown(name)}
                      className="absolute -top-2 -right-2 min-h-0 w-6 h-6 rounded-full bg-red-900 text-red-100 border border-red-300/40 flex items-center justify-center ks-press"
                      title={t('newt.remove.tip')}
                      aria-label={`${t('newt.remove.tip')}: ${name}`}
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>
              );
            })}
            {knownPlayers.length === 0 && (
              <span className="ks-muted text-sm italic">{t('newt.no.players')}</span>
            )}
          </div>
        </div>

        <GoldButton onClick={handleStart} icon={Play} className="w-full text-lg">
          {t('newt.start')}
        </GoldButton>
      </div>
    </div>
  );
}
