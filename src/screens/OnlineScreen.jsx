// src/screens/OnlineScreen.jsx
import React, { useState, useRef, useEffect } from 'react';
import { friendlyFirebaseError } from '../online/errors.js';
import { showAlert, showConfirm } from '../components/Dialogs.jsx';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { Wifi, WifiOff, AlertCircle, ChevronLeft, Copy, Check, LogOut, Info, User, Users, MessageCircle, Send, X, Trash2, Shield } from 'lucide-react';
import { useOnlineStore } from '../online/onlineStore.ts';
import { createRoom } from '../online/createRoom.ts';
import { joinRoom } from '../online/joinRoom.ts';
import { updateGameState } from '../online/updateGameState.ts';
import { QrCode } from '../components/QrCode.jsx';
import { roomLink } from '../lib/roomLink.js';
import { useT, useLang } from '../lib/i18n.js';

const MAX_CHAT_MESSAGES = 100;

function ChatPanel({ roomId, myUid, roomState, deviceName, onClose }) {
  const t = useT();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  const messages = (() => {
    const raw = roomState?.chatMessages;
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return []; }
  })();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const send = async () => {
    const msgText = text.trim();
    if (!msgText || busy) return;
    setBusy(true);
    setText('');
    try {
      const newMsg = { text: msgText, author: deviceName || 'hráč', uid: myUid, ts: Date.now() };
      const next = [...messages, newMsg].slice(-MAX_CHAT_MESSAGES);
      await updateGameState(roomId, { chatMessages: JSON.stringify(next) });
    } catch (e) {
      console.error('[chat] send failed:', e);
      setText(msgText);
    } finally {
      setBusy(false);
    }
  };

  const fmt = (ts) => {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
  };

  return (
    <div className="ks-card border ks-border-sub rounded-sm overflow-hidden flex flex-col" style={{ maxHeight: '420px' }}>
      <div className="flex items-center gap-2 px-4 py-2 border-b ks-border-sub">
        <MessageCircle size={14} className="ks-gold" />
        <span className="ks-mono ks-gold text-xs font-semibold flex-1">{t('online.chat.caps')}</span>
        <button onClick={onClose} className="ks-press p-1"><X size={14} className="ks-muted" /></button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2 min-h-[160px]">
        {messages.length === 0 && (
          <div className="text-center ks-muted text-xs pt-6">{t('online.chat.empty')}</div>
        )}
        {messages.map((m, i) => {
          const isMe = m.uid === myUid;
          return (
            <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[80%] px-3 py-1.5 rounded-sm text-sm ${
                isMe ? 'bg-amber-900/40 ks-cream' : 'bg-stone-800 ks-cream'
              }`}>
                {!isMe && <div className="ks-gold text-xs ks-mono mb-0.5 font-semibold">{m.author}</div>}
                <div className="break-words">{m.text}</div>
              </div>
              <div className="ks-muted text-[0.625rem] mt-0.5 px-1">{fmt(m.ts)}</div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <div className="border-t ks-border-sub px-3 py-2 flex gap-2">
        <input
          value={text}
          onChange={e => setText(e.target.value.slice(0, 200))}
          onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
          placeholder={t('online.chat.placeholder')}
          disabled={busy}
          className="flex-1 bg-transparent border ks-border-sub rounded-sm px-3 py-1.5 text-sm ks-cream outline-none placeholder:ks-muted"
        />
        <button
          onClick={send}
          disabled={busy || !text.trim()}
          className="ks-press p-2 rounded-sm ks-gold-bg disabled:opacity-40"
        >
          <Send size={14} className="text-black" />
        </button>
      </div>
    </div>
  );
}
export function OnlineStatusIcon() {
  const status = useOnlineStore((s) => s.status);
  if (status === 'connected') return <Wifi size={18} className="text-green-400" />;
  if (status === 'error') return <AlertCircle size={18} className="text-red-400" />;
  return <WifiOff size={18} className="ks-muted" />;
}

// A player is considered online if their lastSeen heartbeat arrived within 150 s
// (heartbeat beží raz za minútu, len keď je aplikácia na obrazovke).
// Falls back to the legacy boolean field for entries that predate heartbeats.
function isPlayerOnline(player) {
  if (player.lastSeen) {
    const ms = player.lastSeen?.toMillis?.() ?? player.lastSeen;
    if (typeof ms === 'number') return Date.now() - ms < 150_000;
  }
  return player.online ?? false;
}

function ActivePlayersPanel({ roomState, myUid }) {
  const t = useT();
  if (!roomState?.players) return null;
  const players = Object.entries(roomState.players);
  if (players.length === 0) return null;

  // Force re-render every 15 s so the presence dots stay accurate
  const [, tick] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => tick(n => n + 1), 15_000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="ks-card border ks-border-sub rounded-sm overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2 border-b ks-border-sub ks-muted text-xs ks-mono">
        <Users size={13} />
        {t('online.playersInRoom', { n: players.length })}
      </div>
      <div className="divide-y ks-border-sub">
        {players.map(([uid, player]) => {
          const online = isPlayerOnline(player);
          return (
            <div key={uid} className="flex items-center gap-3 px-4 py-3">
              <div className={`w-2 h-2 rounded-full flex-shrink-0 ${online ? 'bg-green-400' : 'bg-zinc-600'}`} />
              <div className="flex-1 min-w-0">
                <div className="ks-cream text-sm font-medium truncate">
                  {player.name || t('online.player')}
                  {uid === myUid && <span className="ks-muted text-xs ml-1.5">{t('online.you')}</span>}
                </div>
                <div className="ks-muted text-xs">{online ? t('online.status.online') : t('online.status.offline')}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OnlineScreen({ onBack, activeSkin, activeRules, defaultRoomName, invite = null, onInviteDone }) {
  const t = useT();
  const lang = useLang();
  const { roomId, uid: myUid, roomState, status, setRoomId, setUid, setRoomState, setStatus, reset } = useOnlineStore();

  const [joinCode, setJoinCode] = useState(invite || '');
  const [fromQr, setFromQr] = useState(!!invite);
  // Kód z QR sa len predvyplní; v inej miestnosti treba najprv odísť.
  useEffect(() => {
    if (!invite) return;
    if (roomId && roomId !== invite) showAlert(t('online.qr.busy', { code: invite, current: roomId }), { title: t('online.qr.busyTitle') });
    setJoinCode(invite);
    setFromQr(true);
    onInviteDone?.();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invite]);
  const [joinErr, setJoinErr] = useState('');
  const [createErr, setCreateErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showChat, setShowChat] = useState(false);

  const [useName, setUseName] = useState(!!defaultRoomName);
  const [name, setName] = useState(defaultRoomName || '');

  // Wait for Firebase to restore persisted auth before signing in anonymously.
  // auth.currentUser is null immediately after page load — authStateReady() waits
  // for the initial restore so we don't accidentally create a new anonymous user.
  const ensureAuth = async () => {
    const auth = getAuth();
    await auth.authStateReady();
    if (!auth.currentUser) await signInAnonymously(auth);
    return auth.currentUser.uid;
  };

  const playerName = useName && name.trim() ? name.trim() : 'hráč';

  const handleCreate = async () => {
    setBusy(true);
    setCreateErr('');
    try {
      const uid = await ensureAuth();
      const { roomId: rid } = await createRoom({
        hostName: playerName,
        selectedSkin: activeSkin || 'classic',
        rules: activeRules || [],
      });
      setRoomId(rid);
      setUid(uid);
      setStatus('connected');
    } catch (e) {
      const msg = friendlyFirebaseError(e, t('online.createFailed'), lang);
      setCreateErr(t('online.errorPrefix', { msg }));
      console.error('[OnlineScreen] createRoom failed:', e);
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async () => {
    const rid = joinCode.toUpperCase().trim();
    if (!rid) {
      setJoinErr(t('online.codeRequired'));
      return;
    }

    setBusy(true);
    setJoinErr('');
    try {
      const uid = await ensureAuth();
      await joinRoom({ roomId: rid, playerName });
      setRoomId(rid);
      setUid(uid);
      setStatus('connected');
    } catch (e) {
      setJoinErr(friendlyFirebaseError(e, t('online.joinFailed'), lang));
    } finally {
      setBusy(false);
    }
  };

  const handleBack = () => {
    onBack();
  };

  // Zmazanie miestnosti pre všetkých – druhé ťuknutie do 4 s potvrdí.
  const [deleteArmed, setDeleteArmed] = useState(false);
  const [deleteErr, setDeleteErr] = useState('');
  useEffect(() => {
    if (!deleteArmed) return;
    const id = setTimeout(() => setDeleteArmed(false), 4000);
    return () => clearTimeout(id);
  }, [deleteArmed]);
  const handleDeleteRoom = async () => {
    if (!deleteArmed) { setDeleteArmed(true); return; }
    setDeleteArmed(false);
    setDeleteErr('');
    try {
      const { deleteRoom } = await import('../online/deleteRoom.ts');
      await deleteRoom(roomId);
      reset();
      onBack();
    } catch (e) {
      setDeleteErr(friendlyFirebaseError(e, t('online.deleteFailed'), lang));
    }
  };

  const handleDisconnect = async () => {
    const ok = await showConfirm(t('online.disconnect.msg', { code: roomId || '' }), { title: t('online.disconnect.title'), confirmLabel: t('online.disconnect.confirm') });
    if (!ok) return;
    reset();
    onBack();
  };

  const copyCode = () => {
    navigator.clipboard.writeText(roomId || '').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="min-h-screen ks-bg ks-cream ks-body flex flex-col">
      <div className="flex items-center gap-3 px-4 pt-[max(14px,env(safe-area-inset-top))] pb-4 border-b ks-border-sub">
        <button aria-label={t('back')} onClick={handleBack} className="ks-press p-2 rounded-sm ks-border-sub border">
          <ChevronLeft size={20} className="ks-gold" />
        </button>
        <h2 className="ks-display ks-gold text-2xl font-semibold flex-1">{t('online.title')}</h2>
        <OnlineStatusIcon />
      </div>

      <div className="flex-1 px-4 py-5 max-w-md w-full mx-auto flex flex-col gap-4 overflow-y-auto">
        {!roomId && (
          <>
            <div className="ks-card border ks-border-sub rounded-sm overflow-hidden">
              <div className="px-4 py-4 space-y-4">
                {fromQr && joinCode && <p className="ks-gold text-sm" role="status">{t('online.qr.ready', { code: joinCode })}</p>}
                <div>
                  <label className="ks-muted text-xs ks-mono block mb-1">{t('online.code.label')}</label>
                  <input
                    value={joinCode}
                    onChange={(e) => {
                      setJoinCode(e.target.value.toUpperCase().slice(0, 8));
                      setFromQr(false);
                      setJoinErr('');
                      setCreateErr('');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                    placeholder={t('online.code.placeholder')}
                    className="w-full ks-card px-3 py-2.5 rounded-sm ks-cream bg-transparent border ks-border-sub outline-none ks-mono tracking-widest"
                  />
                </div>

                <div>
                  <button onClick={() => setUseName((v) => !v)} className="flex items-center gap-2 ks-press">
                    <div
                      className={`w-4 h-4 rounded-sm border flex items-center justify-center transition-colors ${
                        useName ? 'ks-gold-bg border-transparent' : 'ks-border-sub border'
                      }`}
                    >
                      {useName && <Check size={11} className="text-black" />}
                    </div>
                    <User size={13} className="ks-muted" />
                    <span className="ks-muted text-xs">{t('online.name.toggle')}</span>
                  </button>
                  <p className="ks-muted text-xs mt-1 ml-6 leading-relaxed opacity-70">
                    {t('online.name.hint')}
                  </p>
                  <p className="ks-muted text-xs mt-3 leading-relaxed opacity-80 flex gap-1.5">
                    <Shield size={12} className="shrink-0 mt-0.5" />
                    <span>{t('online.privacyNote')}</span>
                  </p>

                  {useName && (
                    <div className="mt-3 ml-6">
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value.slice(0, 20))}
                        placeholder={t('online.name.placeholder')}
                        autoFocus
                        className="w-full ks-card px-3 py-2.5 rounded-sm ks-cream bg-transparent border ks-border-sub outline-none text-sm"
                      />
                    </div>
                  )}
                </div>

                {joinErr && <p className="text-red-400 text-xs">{joinErr}</p>}

                <button
                  onClick={handleJoin}
                  disabled={busy || !joinCode.trim()}
                  className="ks-gold-bg w-full py-2.5 rounded-sm ks-mono font-bold ks-press disabled:opacity-50 text-sm"
                >
                  {busy ? t('online.joining') : t('online.join')}
                </button>
              </div>
            </div>

            <div className="ks-card border ks-border-sub rounded-sm overflow-hidden">
              <div className="px-4 py-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Info size={16} className="ks-muted" />
                  <h3 className="ks-cream font-semibold">{t('online.create.title')}</h3>
                </div>
                <p className="ks-muted text-xs leading-relaxed">
                  {t('online.create.desc')}
                </p>
                {createErr && <p className="text-red-400 text-xs">{createErr}</p>}
                <button
                  onClick={handleCreate}
                  disabled={busy}
                  className="border ks-border-sub w-full py-2.5 rounded-sm ks-mono font-bold ks-press disabled:opacity-50 text-sm ks-gold"
                >
                  {busy ? t('online.creating') : t('online.create')}
                </button>
              </div>
            </div>
          </>
        )}

        {roomId && (
          <>
            <div className="ks-card border ks-border-sub rounded-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 border-b ks-border-sub">
                <div className="flex items-center gap-2 ks-muted text-xs ks-mono">
                  <Wifi size={13} />
                  {t('online.activeRoom')}
                </div>
                <div className={`flex items-center gap-1.5 text-xs ks-mono ${status === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${status === 'error' ? 'bg-red-400' : 'bg-green-400'}`} />
                  {status === 'error' ? t('online.errorCaps') : t('online.onlineCaps')}
                </div>
              </div>

              <div className="px-4 py-6 text-center">
                <div className="ks-gold ks-mono text-5xl font-bold tracking-widest mb-2">{roomId}</div>
                <div className="ks-muted text-xs mb-4">{t('online.share')}</div>
                <QrCode text={roomLink(roomId)} label={t('online.qr.aria', { code: roomId })} />
                <div className="ks-muted text-xs mt-2">{t('online.qr.hint')}</div>
                {useName && name.trim() && (
                  <div className="mt-3 flex items-center justify-center gap-1.5 ks-muted text-xs">
                    <User size={12} />
                    <span>{t('online.thisDevice')}<span className="ks-cream font-semibold">{name.trim()}</span></span>
                  </div>
                )}
              </div>

              <div className="border-t ks-border-sub">
                <button
                  onClick={copyCode}
                  className="w-full flex items-center justify-center gap-2 py-3 ks-press ks-muted text-sm border-b ks-border-sub"
                >
                  {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                  {copied ? t('online.copied') : t('online.copy')}
                </button>
                <button
                  onClick={handleDisconnect}
                  className="w-full flex items-center justify-center gap-2 py-2.5 ks-press ks-muted text-xs"
                >
                  <LogOut size={14} />
                  {t('online.logout')}
                </button>
                <button
                  onClick={handleDeleteRoom}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 ks-press text-xs rounded-sm border ${deleteArmed ? 'border-red-700/70 bg-red-950/40 ks-text-accent' : 'border-transparent ks-muted'}`}
                >
                  <Trash2 size={14} />
                  {deleteArmed ? t('online.delete.armed') : t('online.delete')}
                </button>
                {deleteErr && <div className="text-xs ks-text-accent text-center">{deleteErr}</div>}
              </div>
            </div>

            <ActivePlayersPanel roomState={roomState} myUid={myUid} />

            {showChat
              ? <ChatPanel
                  roomId={roomId}
                  myUid={myUid}
                  roomState={roomState}
                  deviceName={useName && name.trim() ? name.trim() : 'hráč'}
                  onClose={() => setShowChat(false)}
                />
              : (
                <button
                  onClick={() => setShowChat(true)}
                  className="ks-card border ks-border-sub rounded-sm px-4 py-3 flex items-center gap-3 w-full ks-press"
                >
                  <MessageCircle size={18} className="ks-gold" />
                  <div className="flex-1 text-left">
                    <div className="ks-cream text-sm font-semibold">{t('online.chat.title')}</div>
                    <div className="ks-muted text-xs">{t('online.chat.sub')}</div>
                  </div>
                  {(() => {
                    const msgs = (() => { try { return JSON.parse(roomState?.chatMessages || '[]'); } catch { return []; } })();
                    return msgs.length > 0 && <span className="ks-mono ks-muted text-xs">{msgs.length}</span>;
                  })()}
                </button>
              )
            }
          </>
        )}

        <div className="mt-auto ks-card border ks-border-sub rounded-sm px-4 py-4 flex gap-3">
          <Info size={18} className="ks-muted flex-shrink-0 mt-0.5" />
          <p className="ks-muted text-sm leading-relaxed">
            {t('online.footer')}
          </p>
        </div>
      </div>
    </div>
  );
}
