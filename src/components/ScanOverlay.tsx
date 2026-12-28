import { useEffect, useRef, useState } from 'react';
import { X, ScanLine, Keyboard, AlertTriangle } from 'lucide-react';
import { useStore } from '../store';
import { startCameraScanner, type CameraScanner } from '../lib/scan';
import { normalizeBarcode } from '../lib/format';

export function ScanOverlay() {
  const { setOverlay, findBarcode, replaceRoute, toast, addRecent } = useStore();
  const videoRef = useRef<HTMLVideoElement>(null);
  const scannerRef = useRef<CameraScanner | null>(null);
  const handled = useRef(false);
  const [error, setError] = useState('');
  const [manual, setManual] = useState('');
  const [showManual, setShowManual] = useState(false);

  const handleCode = (raw: string) => {
    const code = normalizeBarcode(raw) || raw.trim();
    if (!code || handled.current) return;
    handled.current = true;
    scannerRef.current?.stop();
    try {
      navigator.vibrate?.(60);
    } catch {
      /* ignore */
    }
    const p = findBarcode(code);
    if (p) {
      addRecent(p.name);
      replaceRoute({ name: 'product', id: p.id });
      toast('تم العثور على الصنف');
    } else {
      toast('الباركود غير مسجل — أضف الصنف الآن', 'err');
      replaceRoute({ name: 'edit', barcode: code });
    }
  };

  useEffect(() => {
    let cancelled = false;
    const video = videoRef.current;
    if (!video) return;
    startCameraScanner(
      video,
      (code) => handleCode(code),
      (msg) => {
        if (!cancelled) setError(msg);
      },
    )
      .then((scanner) => {
        if (cancelled) scanner.stop();
        else scannerRef.current = scanner;
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : '';
        if (!msg) setError('تعذر تشغيل الكاميرا');
        setShowManual(true);
      });
    return () => {
      cancelled = true;
      scannerRef.current?.stop();
      scannerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="overlay overlay-dark">
      <div className="scan-top">
        <button className="round-btn" onClick={() => setOverlay(null)} aria-label="إغلاق">
          <X size={22} />
        </button>
        <div className="scan-title">مسح الباركود</div>
        <div style={{ width: 44 }} />
      </div>

      <div className="scan-stage">
        <video ref={videoRef} className="scan-video" muted playsInline />
        <div className="scan-frame">
          <span className="corner tl" />
          <span className="corner tr" />
          <span className="corner bl" />
          <span className="corner br" />
          <span className="scan-laser" />
        </div>
        {!error ? (
          <p className="scan-hint">وجّه الكاميرا ناحية الباركود على المنتج</p>
        ) : (
          <div className="scan-error">
            <AlertTriangle size={20} />
            <span>{error}</span>
          </div>
        )}
      </div>

      <div className="scan-bottom">
        {showManual ? (
          <form
            className="manual-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleCode(manual);
            }}
          >
            <input
              className="manual-input"
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              placeholder="اكتب رقم الباركود يدويًا"
              inputMode="numeric"
              autoFocus
            />
            <button className="btn btn-amber" type="submit" disabled={!manual.trim()}>
              بحث
            </button>
          </form>
        ) : (
          <button className="ghost-pill" onClick={() => setShowManual(true)}>
            <Keyboard size={18} />
            <span>إدخال الباركود يدويًا</span>
          </button>
        )}
        <div className="scan-tip">
          <ScanLine size={15} />
          <span>جرّب البحث بالصورة أو الصوت من الشاشة الرئيسية</span>
        </div>
      </div>
    </div>
  );
}
