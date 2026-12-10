// src/screens/AdminScreen.jsx
import React, { useState, useCallback, useRef } from 'react';
import { Shield, Bug, Wifi, Copy, Zap, Terminal, Wrench, BarChart2, RefreshCw } from 'lucide-react';
import { Header } from '../components/ui.jsx';
import { ToggleRow } from '../atoms/ToggleRow.jsx';
import { useFocusTrap } from '../hooks/useFocusTrap.js';
import { useT } from '../lib/i18n.js';

// ─── Sekcia ──────────────────────────────────────────────────────────────────
function Section({ label }) {
  return <div className="ks-mono ks-gold text-xs px-1 pt-4 pb-1">{label}</div>;
}

// ─── Input riadok ─────────────────────────────────────────────────────────────
function InputRow({ icon: Icon, title, subtitle, value, onChange, placeholder, maxLength = 30, actionLabel, onAction }) {
  return (
    <div className="ks-card w-full p-4 rounded-sm flex flex-col gap-3">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-sm border ks-border-sub flex items-center justify-center flex-shrink-0">
          <Icon size={22} className="ks-gold" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="ks-display ks-cream text-lg font-semibold">{title}</div>
          <div className="ks-muted text-xs">{subtitle}</div>
        </div>
      </div>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
          placeholder={placeholder}
          className="flex-1 ks-card px-3 py-2.5 rounded-sm ks-cream bg-transparent border ks-border-sub outline-none text-sm"
        />
        {actionLabel && (
          <button
            onClick={onAction}
            className="ks-gold-bg ks-press px-2.5 py-1 rounded-sm ks-mono text-xs font-bold flex-shrink-0"
          >
            {actionLabel}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Number input riadok ──────────────────────────────────────────────────────
function NumberRow({ icon: Icon, title, subtitle, value, onChange, min, max, step = 50 }) {
  return (
    <div className="ks-card w-full p-4 rounded-sm flex items-center gap-4">
      <div className="w-12 h-12 rounded-sm border ks-border-sub flex items-center justify-center flex-shrink-0">
        <Icon size={22} className="ks-gold" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="ks-display ks-cream text-lg font-semibold">{title}</div>
        <div className="ks-muted text-xs">{subtitle}</div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <button onClick={() => onChange(Math.max(min, value - step))}
          className="w-8 h-8 rounded-sm border ks-border-sub ks-card ks-cream ks-press flex items-center justify-center text-lg leading-none">−</button>
        <span className="ks-mono ks-cream text-sm w-12 text-center">{value}</span>
        <button onClick={() => onChange(Math.min(max, value + step))}
          className="w-8 h-8 rounded-sm border ks-border-sub ks-card ks-cream ks-press flex items-center justify-center text-lg leading-none">+</button>
      </div>
    </div>
  );
}

// ─── Akcia riadok ─────────────────────────────────────────────────────────────
function ActionRow({ icon: Icon, title, subtitle, label, onClick, danger }) {
  return (
    <div className="ks-card w-full p-4 rounded-sm flex items-center gap-4">
      <div className={`w-12 h-12 rounded-sm border flex items-center justify-center flex-shrink-0 ${danger ? 'border-red-700/50' : 'ks-border-sub'}`}>
        <Icon size={22} className={danger ? 'text-red-400' : 'ks-gold'} />
      </div>
      <div className="flex-1 min-w-0">
        <div className={`ks-display text-lg font-semibold ${danger ? 'text-red-300' : 'ks-cream'}`}>{title}</div>
        <div className="ks-muted text-xs">{subtitle}</div>
      </div>
      <button onClick={onClick}
        className={`ks-press px-2.5 py-1 rounded-sm ks-mono text-xs flex-shrink-0 ${danger ? 'border border-red-700/50 text-red-400' : 'ks-gold-bg'}`}>
        {label}
      </button>
    </div>
  );
}

// ─── Diagnostický panel ───────────────────────────────────────────────────────
function DiagnosticsPanel({ adminSettings, tournaments, active, appVersion }) {
  const t = useT();
  const storageUsed = (() => {
    try {
      let total = 0;
      for (const k of Object.keys(localStorage)) {
        total += (localStorage.getItem(k) || '').length;
      }
      return (total / 1024).toFixed(1) + ' KB';
    } catch { return '—'; }
  })();

  const rows = [
    [t('admin.diag.version'),     appVersion || '—'],
    [t('admin.diag.tournaments'), `${tournaments?.length ?? 0}`],
    [t('admin.diag.active'),      active ? t('admin.diag.activeVal', { n: active.players.length, round: active.currentRound + 1 }) : t('admin.diag.none')],
    ['localStorage',              storageUsed],
    [t('admin.diag.debug'),       adminSettings.debugMode ? t('admin.diag.on') : t('admin.diag.off')],
    [t('admin.diag.room'),        adminSettings.roomName || t('admin.diag.roomDefault')],
    [t('admin.diag.minwo'),       adminSettings.minWriteOffOverride ? t('admin.diag.minwoVal', { n: adminSettings.minWriteOffOverride }) : t('admin.diag.off')],
  ];

  return (
    <div className="ks-card rounded-sm overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b ks-border-sub ks-muted text-xs ks-mono">
        <BarChart2 size={13} />
        {t('admin.diag')}
      </div>
      <div className="divide-y ks-border-sub">
        {rows.map(([label, val]) => (
          <div key={label} className="flex items-center justify-between px-4 py-2.5">
            <span className="ks-muted text-xs">{label}</span>
            <span className="ks-cream ks-mono text-xs">{val}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── AdminScreen ──────────────────────────────────────────────────────────────
export function AdminScreen({ onBack, adminSettings, onAdminChange, tournaments, active, appVersion, onSimulateTurn, onExportState, onCreateRoom }) {
  const t = useT();
  const [copied, setCopied] = useState(false);

  const update = useCallback((key, val) => {
    onAdminChange({ ...adminSettings, [key]: val });
  }, [adminSettings, onAdminChange]);

  const handleExport = () => {
    if (onExportState) onExportState();
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="min-h-screen ks-fade pb-8">
      <Header title={t('admin.title')} onBack={onBack} />

      {/* Warning badge */}
      <div className="mx-4 mt-3 mb-1 flex items-center gap-2 px-3 py-2 rounded-sm border border-amber-700/40 bg-amber-950/20">
        <Shield size={14} className="ks-gold flex-shrink-0" />
        <span className="ks-muted text-xs">{t('admin.warning')}</span>
      </div>

      <div className="p-4 max-w-2xl mx-auto space-y-3">

        {/* ONLINE */}
        <Section label={t('admin.online.section')} />
        <InputRow
          icon={Wifi}
          title={t('admin.room.title')}
          subtitle={t('admin.room.sub')}
          value={adminSettings.roomName || ''}
          onChange={(v) => update('roomName', v)}
          placeholder={t('admin.room.placeholder')}
          maxLength={24}
          actionLabel={t('admin.room.create')}
          onAction={onCreateRoom}
        />

        {/* DEBUG */}
        <Section label={t('admin.debug.section')} />
        <ToggleRow
          icon={Bug}
          title={t('admin.debug.title')}
          subtitle={t('admin.debug.sub')}
          enabled={!!adminSettings.debugMode}
          onToggle={() => update('debugMode', !adminSettings.debugMode)}
        />
        <ActionRow
          icon={Zap}
          title={t('admin.simulate.title')}
          subtitle={t('admin.simulate.sub')}
          label={t('admin.simulate.btn')}
          onClick={onSimulateTurn}
        />
        <ActionRow
          icon={Copy}
          title={t('admin.export.title')}
          subtitle={t('admin.export.sub')}
          label={copied ? t('admin.export.copied') : t('admin.export.btn')}
          onClick={handleExport}
        />

        {/* GAMEPLAY OVERRIDE */}
        <Section label={t('admin.override.section')} />
        <ToggleRow
          icon={Wrench}
          title={t('admin.minwo.title')}
          subtitle={t('admin.minwo.sub')}
          enabled={!!adminSettings.minWriteOffOverride}
          onToggle={() => update('minWriteOffOverride', adminSettings.minWriteOffOverride ? null : 50)}
        />
        {adminSettings.minWriteOffOverride != null && (
          <NumberRow
            icon={Wrench}
            title={t('admin.minwoValue.title')}
            subtitle={t('admin.minwoValue.sub')}
            value={adminSettings.minWriteOffOverride || 50}
            onChange={(v) => update('minWriteOffOverride', v)}
            min={50}
            max={1000}
            step={50}
          />
        )}
        <ToggleRow
          icon={Terminal}
          title={t('admin.verbose.title')}
          subtitle={t('admin.verbose.sub')}
          enabled={!!adminSettings.verboseFirebase}
          onToggle={() => update('verboseFirebase', !adminSettings.verboseFirebase)}
        />

        {/* DIAGNOSTICS */}
        <Section label={t('admin.system.section')} />
        <DiagnosticsPanel
          adminSettings={adminSettings}
          tournaments={tournaments}
          active={active}
          appVersion={appVersion}
        />
        <ActionRow
          icon={RefreshCw}
          title={t('admin.reset.title')}
          subtitle={t('admin.reset.sub')}
          label={t('rules.reset')}
          onClick={() => onAdminChange(DEFAULT_ADMIN_SETTINGS)}
          danger
        />
      </div>
    </div>
  );
}

// ─── PIN dialog ───────────────────────────────────────────────────────────────
const ADMIN_PIN = '58290347';

export function AdminPinDialog({ onSuccess, onCancel }) {
  const t = useT();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const dialogRef = useRef(null);
  useFocusTrap(dialogRef, true);

  const handleSubmit = () => {
    if (pin === ADMIN_PIN) {
      onSuccess();
    } else {
      setError(true);
      setPin('');
      setTimeout(() => setError(false), 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-6">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="ks-admin-pin-title" className="ks-card border ks-border-sub rounded-sm w-full max-w-xs p-6 space-y-4">
        <div className="flex items-center gap-2 mb-1">
          <Shield size={18} className="ks-gold" />
          <h3 id="ks-admin-pin-title" className="ks-display ks-gold text-xl font-semibold">{t('admin.pin.title')}</h3>
        </div>
        <p className="ks-muted text-xs leading-relaxed">
          {t('admin.pin.desc')}
        </p>
        <input
          type="password"
          inputMode="numeric"
          maxLength={8}
          value={pin}
          onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 8)); setError(false); }}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="••••••••"
          className={`w-full ks-card px-3 py-3 rounded-sm bg-transparent border outline-none ks-mono text-center text-xl tracking-[0.4em] transition-colors ${error ? 'border-red-500 text-red-400' : 'ks-border-sub ks-cream'}`}
        />
        {error && <p className="text-red-400 text-xs text-center">{t('admin.pin.wrong')}</p>}
        <div className="flex gap-3">
          <button onClick={onCancel}
            className="flex-1 py-2.5 border ks-border-sub rounded-sm ks-muted text-sm ks-press">
            {t('cancel')}
          </button>
          <button onClick={handleSubmit}
            className="flex-1 py-2.5 ks-gold-bg rounded-sm ks-mono text-sm font-bold ks-press">
            {t('confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Default state ────────────────────────────────────────────────────────────
export const DEFAULT_ADMIN_SETTINGS = {
  roomName: '',
  debugMode: false,
  minWriteOffOverride: null,
  verboseFirebase: false,
};
