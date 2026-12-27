import React from 'react';
import { translate } from '../lib/i18n.js';
import { rescueStoredData } from '../lib/storedData.js';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null, armed: false };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      // Mimo LangContext: jazyk berieme z <html lang>, ktorý nastavuje App.
      const lang = document.documentElement.lang === 'en' ? 'en' : 'sk';
      const t = (key) => translate(lang, key);
      return (
        <div style={{
          minHeight: '100dvh', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center', padding: '24px',
          background: '#0e0c0a', color: '#f3ead4', fontFamily: 'sans-serif', textAlign: 'center',
        }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🎲</div>
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8, color: '#d4b86a' }}>
            {t('error.title')}
          </div>
          <div style={{ fontSize: 13, color: '#a89679', marginBottom: 24, maxWidth: 320 }}>
            {this.state.error?.message || t('error.unknown')}
          </div>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 28px', borderRadius: 4, border: 'none', cursor: 'pointer',
              background: '#d4b86a', color: '#1a1410', fontWeight: 700, fontSize: 14,
            }}
          >
            {t('error.reload')}
          </button>
          <div style={{ fontSize: 12, color: '#a89679', margin: '28px 0 10px', maxWidth: 320 }}>
            {t('error.rescueHint')}
          </div>
          <button
            onClick={() => {
              if (!this.state.armed) { this.setState({ armed: true }); return; }
              rescueStoredData();
              window.location.reload();
            }}
            style={{
              padding: '10px 28px', borderRadius: 4, border: '1px solid #a89679', cursor: 'pointer',
              background: 'transparent', color: '#f3ead4', fontSize: 14,
            }}
          >
            {t(this.state.armed ? 'error.rescueConfirm' : 'error.rescue')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
