import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, BellRing, Check, Send } from 'lucide-react';
import {
  ALERT_CATEGORIES,
  notificationsSupported,
  requestPermission,
  resetSeen,
  showNotification,
  subscribePush,
  unsubscribePush,
  updateAlerts,
  updatePushCategories,
  useAlertSettings,
} from '../services/notifications.js';

function Switch({ on, onClick, label }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${on ? 'bg-primary shadow-[0_0_16px_-2px_rgb(147_51_234)]' : 'bg-white/10'}`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-6' : 'left-1'}`} />
    </button>
  );
}

/** Navbar bell: turn on alerts for new news, pick categories, send a test. */
export default function AlertsButton() {
  const { enabled, categories, permission, mode } = useAlertSettings();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const box = useRef(null);
  const active = enabled && permission === 'granted';

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = async () => {
    if (busy) return;
    setNote('');
    setBusy(true);
    try {
      if (active) {
        if (mode === 'push') await unsubscribePush();
        updateAlerts({ enabled: false });
        return;
      }
      const result = permission === 'granted' ? 'granted' : await requestPermission();
      if (result === 'denied') {
        setNote('Notifications are blocked for this site. Allow them in your browser’s site settings (the icon left of the address), then try again.');
        return;
      }
      if (result !== 'granted') return;
      // Best: push alerts, which arrive even when the site is closed. Otherwise alerts while a tab is open.
      let nextMode = 'push';
      try {
        await subscribePush(categories);
      } catch {
        nextMode = 'tab';
        resetSeen(); // the in-tab watcher starts from what's in the feed now
      }
      updateAlerts({ enabled: true, mode: nextMode });
      showNotification('News alerts are on', {
        body: nextMode === 'push' ? 'You’ll get new anime news even when OTAKUVERSE is closed.' : 'You’ll get new anime news while OTAKUVERSE is open in a tab.',
        tag: 'welcome',
      });
    } finally {
      setBusy(false);
    }
  };

  const toggleCategory = (c) => {
    const next = categories.includes(c) ? categories.filter((x) => x !== c) : [...categories, c];
    updateAlerts({ categories: next });
    if (mode === 'push') updatePushCategories(next).catch(() => setNote('Couldn’t save your categories. Check your connection and try again.'));
  };

  const Icon = active ? BellRing : permission === 'denied' ? BellOff : Bell;

  return (
    <div className="relative" ref={box}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={`relative rounded-xl border bg-panel/70 p-2 transition hover:text-white ${active ? 'border-primary/50 text-accent-soft' : 'border-line text-muted hover:border-primary/50'}`}
        aria-label={active ? 'News alerts are on' : 'Turn on news alerts'}
        aria-expanded={open}
      >
        <Icon className="h-5 w-5" aria-hidden />
        {active && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgb(52_211_153)]" />}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] animate-fade-up rounded-2xl border border-line bg-night p-5 shadow-[0_30px_80px_-20px_rgb(147_51_234_/_0.5)]" role="dialog" aria-label="News alerts">
          {!notificationsSupported() ? (
            <>
              <p className="font-semibold">News alerts</p>
              <p className="mt-2 text-sm text-muted">This browser can’t show notifications. Try Chrome, Edge or Firefox. On iPhone, add OTAKUVERSE to your Home Screen first (Share → Add to Home Screen).</p>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold">Alert me about new news</p>
                  <p className="mt-1 text-sm text-muted">A notification when new anime stories are published.</p>
                </div>
                <Switch on={active} onClick={toggle} label="News alerts" />
              </div>

              {note && <p className="mt-3 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-200">{note}</p>}
              {permission === 'denied' && !note && (
                <p className="mt-3 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-200">Notifications are blocked for this site. Allow them in your browser’s site settings, then switch this on.</p>
              )}

              {active && (
                <>
                  <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-faint">Only these categories</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {ALERT_CATEGORIES.map((c) => {
                      const on = categories.includes(c);
                      return (
                        <button
                          key={c}
                          onClick={() => toggleCategory(c)}
                          aria-pressed={on}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition ${on ? 'bg-primary text-white' : 'border border-line text-muted hover:border-primary/40 hover:text-white'}`}
                        >
                          {on && <Check className="h-3 w-3" aria-hidden />}
                          {c}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs text-faint">{categories.length ? `Alerts for ${categories.join(', ')}.` : 'None picked: you get alerts for every category.'}</p>

                  <button
                    onClick={() => showNotification('Test alert from OTAKUVERSE', { body: 'This is how new anime news will look.', tag: 'test' })}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium transition hover:bg-white/15"
                  >
                    <Send className="h-4 w-4" aria-hidden /> Send a test alert
                  </button>
                </>
              )}

              <p className="mt-4 border-t border-line/70 pt-3 text-xs leading-relaxed text-faint">
                {active && mode === 'push'
                  ? 'Alerts arrive even when OTAKUVERSE is closed. New stories are checked about every 15 minutes.'
                  : active
                    ? 'This browser can only alert you while OTAKUVERSE is open in a tab (it can be in the background). New stories are checked every 10 minutes.'
                    : 'Alerts arrive even when OTAKUVERSE is closed, in browsers that support it.'}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
