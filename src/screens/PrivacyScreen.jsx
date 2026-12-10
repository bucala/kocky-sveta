import React from 'react';
import { Header } from '../components/ui.jsx';
import { PRIVACY_SECTIONS, PRIVACY_UPDATED, PRIVACY_SECTIONS_EN, PRIVACY_UPDATED_EN } from '../content/privacy.js';
import { useT, useLang } from '../lib/i18n.js';

export function PrivacyScreen({ onBack }) {
  const t = useT();
  const en = useLang() === 'en';
  const sections = en ? PRIVACY_SECTIONS_EN : PRIVACY_SECTIONS;
  return (
    <div className="min-h-screen ks-fade pb-8">
      <Header title={t('settings.privacy')} onBack={onBack} />
      <div className="p-4 max-w-2xl mx-auto space-y-3">
        {sections.map(sec => (
          <section key={sec.title} className="ks-card rounded-sm p-4">
            <h3 className="ks-display ks-cream text-lg font-semibold mb-1">{sec.title}</h3>
            <p className="ks-body ks-cream text-sm leading-relaxed opacity-90">{sec.body}</p>
          </section>
        ))}
        <p className="ks-muted text-xs px-1">{t('privacy.updated', { date: en ? PRIVACY_UPDATED_EN : PRIVACY_UPDATED })}</p>
      </div>
    </div>
  );
}
