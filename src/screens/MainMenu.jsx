import React from 'react';
import { Play, Archive as ArchiveIcon, ScrollText, Settings, ChevronRight, Wifi, WifiOff, AlertCircle, BarChart2, FileSpreadsheet } from 'lucide-react';
import { Ornament } from '../components/ui.jsx';
import { DiceHero } from '../components/Dice.jsx';
import { useOnlineStore } from '../online/onlineStore.ts';
import { useT, useLang, numberLocale, pluralKey } from '../lib/i18n.js';
import { version as APP_VERSION } from '../../package.json';

function OnlineStatusBadge({ onClick }) {
  const t = useT();
  const status = useOnlineStore((s) => s.status);
  const map = {
    connected: { Icon: Wifi,        color: 'text-green-400', labelKey: 'online.connected' },
    error:     { Icon: AlertCircle, color: 'text-red-400',   labelKey: 'online.error' },
  };
  const { Icon, color, labelKey } = map[status] || { Icon: WifiOff, color: 'ks-muted', labelKey: 'online.offline' };
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 border ks-border-sub rounded-sm px-3 py-1 ks-press"
    >
      <Icon size={12} className={color} />
      <span className={`ks-mono text-xs ${color}`}>{t(labelKey)}</span>
    </button>
  );
}

export function MainMenu({ onNew, onArchive, onStats, onrules, onSettings, onResume, onOnline, active, tournamentCount, diceAnimated = true, liteEffects = false, backupCount = 0, onBackup, onBackupLater }) {
  const t = useT();
  const lang = useLang();
  const archiveCount = tournamentCount || 0;
  return (
    <div className="ks-menu min-h-screen flex flex-col">
      <div className="ks-menu-hero px-5 pt-[max(18px,env(safe-area-inset-top))] pb-5 max-w-md w-full mx-auto">
        <div className="ks-gold text-xs ks-mono mb-2">{t('menu.founded')}</div>
        <div className="ks-menu-brand">
          <h1 className="ks-title ks-display font-bold">
            Kocky<br/><span className="italic font-medium">sveta</span>
          </h1>
          <DiceHero animated={diceAnimated} lite={liteEffects} />
        </div>
        <OnlineStatusBadge onClick={onOnline} />
      </div>
      <div className="ks-menu-list flex-1 px-5 pb-8 max-w-md w-full mx-auto space-y-3">
        {onResume && (
          <button onClick={onResume} data-autofocus
            className="ks-card-prom ks-resume w-full p-4 rounded-sm flex items-center gap-4 ks-press">
            <span className="ks-gold-bg w-12 h-12 rounded-sm flex items-center justify-center shrink-0"><Play size={22} fill="currentColor" /></span>
            <div className="text-left flex-1">
              <div className="ks-mono ks-gold text-sm">{t('menu.resume')}</div>
              <div className="ks-body ks-cream text-sm opacity-80">
                {t(pluralKey('menu.players', active.players.length), { n: active.players.length })} · {t('game.target').toLowerCase()} {(active.targetScore || 10000).toLocaleString(numberLocale(lang))} · {t('game.round').toLowerCase()} {active.currentRound + 1}
              </div>
            </div>
            <ChevronRight className="ks-gold" size={20} />
          </button>
        )}
        {backupCount > 0 && (
          <div className="ks-card rounded-sm p-3 border ks-border-accent" role="status">
            <div className="flex items-start gap-3">
              <FileSpreadsheet size={20} className="ks-gold shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="ks-display ks-cream font-semibold">{t('backup.title')}</div>
                <div className="ks-muted text-xs">{t('backup.sub', { n: backupCount })}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
              <button onClick={onBackupLater} className="ks-press border ks-border-sub ks-cream py-2 rounded-sm ks-mono text-xs">{t('backup.later')}</button>
              <button onClick={onBackup} className="ks-gold-bg ks-press py-2 rounded-sm ks-mono text-xs font-bold">{t('backup.now')}</button>
            </div>
          </div>
        )}
        <MenuButton icon={Play}        title={t('menu.new')}
          subtitle={active ? t('menu.new.disabled') : t('menu.new.sub')}
          onClick={onNew} primary disabled={!!active} />
        <MenuButton icon={ArchiveIcon} title={t('menu.archive')} subtitle={t(pluralKey('menu.archive.count', archiveCount), { n: archiveCount })} onClick={onArchive} />
        <MenuButton icon={BarChart2}   title={t('menu.stats')}   subtitle={t('menu.stats.sub')}   onClick={onStats} />
        <MenuButton icon={ScrollText}  title={t('menu.rules')}   subtitle={t('menu.rules.sub')}   onClick={onrules} />
        <MenuButton icon={Settings}    title={t('menu.settings')} subtitle={t('menu.settings.sub')} onClick={onSettings} />
      </div>
      <div className="ks-menu-foot text-center ks-muted text-xs pb-6 ks-mono">
        <Ornament />
        KOCKY · SVETA · KOCKY
        <div className="mt-1 opacity-60">v{APP_VERSION}</div>
      </div>
    </div>
  );
}

export function MenuButton({ icon: Icon, title, subtitle, onClick, primary, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} data-autofocus={primary && !disabled ? '' : undefined}
      className={`ks-card ks-menu-item w-full p-4 rounded-sm flex items-center gap-4 ks-press text-left ${primary ? 'border-amber-700/40' : ''} ${disabled ? 'ks-menu-item-off cursor-not-allowed' : ''}`}>
      <div className={`w-12 h-12 rounded-sm flex items-center justify-center shrink-0 ${primary ? 'ks-gold-bg' : 'ks-icon-tile'}`}>
        <Icon size={22} className={primary ? '' : 'ks-gold'} />
      </div>
      <div className="flex-1">
        <div className="ks-display ks-cream text-xl font-semibold">{title}</div>
        <div className="ks-muted text-sm">{subtitle}</div>
      </div>
      <ChevronRight className="ks-muted" size={20} />
    </button>
  );
}
