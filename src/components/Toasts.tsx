import { Check, AlertCircle, X } from 'lucide-react';
import { useStore } from '../store';

export function Toasts() {
  const { toasts, route } = useStore();
  if (!toasts.length) return null;
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind === 'err' ? 'toast-err' : ''}`}>
          {t.kind === 'err' ? <AlertCircle size={17} /> : <Check size={17} />}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const { back } = useStore();
  return (
    <div className="topbar">
      <button className="icon-btn light" onClick={() => back()} aria-label="رجوع">
        <X size={20} style={{ display: 'none' }} />
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </button>
      <div className="topbar-title">
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      <div className="topbar-right">{right}</div>
    </div>
  );
}
