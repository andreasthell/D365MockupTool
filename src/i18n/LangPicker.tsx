import { useEffect, useId, useRef, useState } from 'react';
import { LANGS, useI18n, type Lang } from './index';

/** Flaggor som SVG – emoji-flaggor visas som bokstäver i Windows. */
export function Flag({ lang }: { lang: Lang }) {
  const id = useId();
  if (lang === 'sv') {
    return (
      <svg className="flag" viewBox="0 0 16 10" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <rect width="16" height="10" fill="#006aa7" />
        <rect x="5" width="2" height="10" fill="#fecc02" />
        <rect y="4" width="16" height="2" fill="#fecc02" />
      </svg>
    );
  }
  // Storbritannien (Union Jack)
  return (
    <svg className="flag" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <clipPath id={`${id}t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}t)`} stroke="#c8102e" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#c8102e" strokeWidth="6" />
    </svg>
  );
}

/** Språkväljare i verktygsfältet: flagga + språknamn, meny med flaggor. */
export function LangPicker() {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('pointerdown', away, true);
    window.addEventListener('keydown', esc);
    return () => {
      window.removeEventListener('pointerdown', away, true);
      window.removeEventListener('keydown', esc);
    };
  }, [open]);
  return (
    <div className="lang-picker" ref={ref}>
      <button
        type="button"
        data-testid="lang"
        aria-haspopup="menu"
        aria-expanded={open}
        title={t.toolbar.language}
        aria-label={`${t.toolbar.language}: ${t.langName}`}
        onClick={() => setOpen((o) => !o)}
      >
        <Flag lang={lang} />
        <span className="lang-name">{t.langName}</span>
        <svg className="chev" viewBox="0 0 16 16" width="10" height="10" aria-hidden>
          <path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      </button>
      {open && (
        <ul role="menu" className="lang-menu">
          {(Object.keys(LANGS) as Lang[]).map((l) => (
            <li key={l}>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={l === lang}
                data-testid={`lang-${l}`}
                className={l === lang ? 'on' : undefined}
                onClick={() => {
                  setLang(l);
                  setOpen(false);
                }}
              >
                <Flag lang={l} />
                <span>{LANGS[l].langName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
