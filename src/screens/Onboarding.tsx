import { useState } from 'react';
import { ChevronLeft, ScanBarcode, Mic, Image as ImageIcon, Scale, Plus } from 'lucide-react';
import { useStore } from '../store';

const SLIDES = [
  {
    title: ['اعرف', 'السعر', 'قبل ما تشتري'],
    accent: 1,
    text: 'قاعدة بيانات منتجات السوبر ماركت المصري في جيبك: أسماء، باركود، وأسعار استرشادية قابلة للتعديل.',
    features: [
      { icon: ScanBarcode, label: 'باركود' },
      { icon: Mic, label: 'صوت' },
      { icon: ImageIcon, label: 'صورة' },
    ],
    cards: { front: '🛒', back: '🥛', mid: '🧀', pill: '⚡' },
  },
  {
    title: ['ابحث', 'بأربع', 'طرق'],
    accent: 1,
    text: 'امسح الباركود بالكاميرا، أو اتكلم، أو صوّر المنتج، أو اكتب اسمه. وأي صنف مش موجود أضفه في ثواني.',
    features: [
      { icon: ScanBarcode, label: 'كاميرا' },
      { icon: Mic, label: 'صوت' },
      { icon: ImageIcon, label: 'صورة' },
      { icon: Plus, label: 'إضافة' },
    ],
    cards: { front: '📷', back: '☕', mid: '🍫', pill: '🔍' },
  },
  {
    title: ['سلة', 'و', 'حاسبة ميزان'],
    accent: 2,
    text: 'احسب سعر أي كمية بسهولة: من الفلوس للوزن أو من الوزن للفلوس، وجمّع مشترياتك واحسب الإجمالي.',
    features: [
      { icon: Scale, label: 'ميزان' },
      { icon: Plus, label: 'سلة' },
    ],
    cards: { front: '⚖️', back: '🍅', mid: '🥩', pill: '🧮' },
  },
];

export function Onboarding() {
  const { setOnboarded } = useStore();
  const [i, setI] = useState(0);
  const s = SLIDES[i];
  const last = i === SLIDES.length - 1;

  return (
    <div className="onboard">
      <span className="onboard-shape s1" />
      <span className="onboard-shape s2" />
      <div className="onboard-top">
        <div className="brand-chip">
          <img src="brand/logo.jpg" alt="CheK" />
          <span>CheK</span>
        </div>
        {!last ? (
          <button className="skip-btn" onClick={setOnboarded}>
            تخطي
          </button>
        ) : null}
      </div>

      <div className="onboard-art" key={i}>
        <div className="art-card back">{s.cards.back}</div>
        <div className="art-card mid">{s.cards.mid}</div>
        <div className="art-card front">{s.cards.front}</div>
        <div className="art-pill">{s.cards.pill}</div>
      </div>

      <div className="onboard-content">
        <div className="onboard-dots">
          {SLIDES.map((_, idx) => (
            <button key={idx} className={idx === i ? 'on' : ''} onClick={() => setI(idx)} aria-label={`الشريحة ${idx + 1}`} />
          ))}
        </div>
        <h1>
          {s.title.map((t, idx) => (
            <span key={idx} className={idx === s.accent ? 'accent' : ''}>
              {t}
              {idx < s.title.length - 1 ? ' ' : ''}
            </span>
          ))}
        </h1>
        <p>{s.text}</p>
        <div className="onboard-features">
          {s.features.map((f) => (
            <span key={f.label}>
              <f.icon size={15} />
              {f.label}
            </span>
          ))}
        </div>
        <div className="onboard-cta">
          <button
            className="btn pill"
            onClick={() => (last ? setOnboarded() : setI(i + 1))}
          >
            <span>{last ? 'ابدأ الاستخدام' : 'التالي'}</span>
            <ChevronLeft size={19} />
          </button>
        </div>
      </div>
    </div>
  );
}
