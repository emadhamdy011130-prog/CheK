import { useEffect, useRef, useState } from 'react';
import { X, Mic, MicOff } from 'lucide-react';
import { useStore } from '../store';
import { beginVoice, type VoiceHandle } from '../lib/voice';

export function VoiceOverlay() {
  const { setOverlay, replaceRoute, addRecent } = useStore();
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const handleRef = useRef<VoiceHandle | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    let timer: ReturnType<typeof setTimeout>;
    beginVoice('ar-EG', {
      partial: (t) => {
        if (mounted.current) setText(t);
      },
      final: (t) => {
        if (!mounted.current) return;
        mounted.current = false;
        clearTimeout(timer);
        addRecent(t);
        replaceRoute({ name: 'search', query: t });
      },
      error: (msg) => {
        if (mounted.current) setError(msg);
      },
      end: () => {},
    })
      .then((h) => {
        if (mounted.current) {
          handleRef.current = h;
          timer = setTimeout(() => h.stop(), 12000);
        } else {
          h.stop();
        }
      })
      .catch((e: unknown) => {
        if (mounted.current) setError(e instanceof Error ? e.message : 'تعذر تشغيل البحث الصوتي');
      });
    return () => {
      mounted.current = false;
      clearTimeout(timer);
      handleRef.current?.stop();
    };
  }, [addRecent, replaceRoute]);

  const close = () => {
    handleRef.current?.stop();
    setOverlay(null);
  };

  return (
    <div className="overlay overlay-voice">
      <div className="voice-top">
        <button className="round-btn dark" onClick={close} aria-label="إغلاق">
          <X size={22} />
        </button>
      </div>
      <div className="voice-body">
        {error ? (
          <>
            <div className="voice-mic off">
              <MicOff size={40} />
            </div>
            <h2>مش قادر أسمعك</h2>
            <p className="voice-err">{error}</p>
            <button className="btn btn-white" onClick={close}>
              اكتب البحث بدلًا من كده
            </button>
          </>
        ) : (
          <>
            <div className="voice-mic">
              <span className="pulse p1" />
              <span className="pulse p2" />
              <span className="pulse p3" />
              <Mic size={40} />
            </div>
            <h2>{text ? 'جاري الاستماع...' : 'اتكلم دلوقتي'}</h2>
            <p className="voice-text">{text || 'مثال: حليب جهينة، عيش بلدي، زيت عباد الشمس'}</p>
          </>
        )}
      </div>
      <div className="voice-foot">
        <p>البحث الصوتي يعمل بالعربية المصرية</p>
      </div>
    </div>
  );
}
