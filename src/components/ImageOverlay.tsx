import { useRef, useState } from 'react';
import { X, Camera, Images, LoaderCircle, ScanBarcode, FileText, AlertTriangle } from 'lucide-react';
import { useStore } from '../store';
import { decodeBarcodeFromImage } from '../lib/scan';
import { recognizeText } from '../lib/ocr';
import { deriveQueryFromText } from '../lib/imageQuery';
import { normalizeBarcode } from '../lib/format';

type Stage = 'pick' | 'barcode' | 'ocr' | 'error';

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result));
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(file);
  });
}

export function ImageOverlay() {
  const { setOverlay, index, findBarcode, replaceRoute, addRecent, toast } = useStore();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [stage, setStage] = useState<Stage>('pick');
  const [preview, setPreview] = useState('');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const busy = useRef(false);

  const onFile = async (file: File | null | undefined) => {
    if (!file || busy.current) return;
    busy.current = true;
    setError('');
    try {
      const url = await readAsDataUrl(file);
      setPreview(url);

      // 1) Try to read a barcode from the photo.
      setStage('barcode');
      const code = await decodeBarcodeFromImage(url);
      if (code) {
        const norm = normalizeBarcode(code) || code.trim();
        const p = findBarcode(norm);
        if (p) {
          addRecent(p.name);
          replaceRoute({ name: 'product', id: p.id });
          toast('تم التعرف على المنتج من الباركود');
          return;
        }
        toast('الباركود غير مسجل — أضف الصنف الآن', 'err');
        replaceRoute({ name: 'edit', barcode: norm });
        return;
      }

      // 2) No barcode: read the label text (Arabic + English) and search with it.
      setStage('ocr');
      setProgress(0);
      const text = await recognizeText(url, (p) => setProgress(p));
      const found = deriveQueryFromText(text, index);
      if (found) {
        addRecent(found.query);
        replaceRoute({ name: 'search', query: found.query });
        toast('تم البحث باسم المنتج المقروء من الصورة');
        return;
      }
      setError('مش قادر أقرأ اسم المنتج من الصورة. جرّب صورة أوضح أو أقرب للمنتج.');
      setStage('error');
    } catch (e) {
      setError('حصلت مشكلة أثناء قراءة الصورة. جرّب تاني.');
      setStage('error');
    } finally {
      busy.current = false;
    }
  };

  const reset = () => {
    setStage('pick');
    setPreview('');
    setError('');
    setProgress(0);
    busy.current = false;
  };

  return (
    <div className="overlay overlay-light">
      <div className="img-top">
        <button className="round-btn dark" onClick={() => setOverlay(null)} aria-label="إغلاق">
          <X size={22} />
        </button>
        <h2>البحث بصورة المنتج</h2>
        <div style={{ width: 44 }} />
      </div>

      <div className="img-body">
        {preview ? (
          <div className="img-preview">
            <img src={preview} alt="صورة المنتج" />
          </div>
        ) : (
          <div className="img-illus">
            <div className="img-illus-circle">
              <Camera size={42} />
            </div>
          </div>
        )}

        {stage === 'pick' && (
          <>
            <p className="img-help">
              صوّر المنتج أو غلافه. التطبيق يقرأ الباركود من الصورة، ولو مفيش باركود يقرأ اسم المنتج من الغلاف ويبحث عنه.
            </p>
            <div className="img-actions">
              <button className="btn btn-green" onClick={() => cameraRef.current?.click()}>
                <Camera size={19} />
                <span>التقط صورة</span>
              </button>
              <button className="btn btn-soft" onClick={() => galleryRef.current?.click()}>
                <Images size={19} />
                <span>اختر من المعرض</span>
              </button>
            </div>
          </>
        )}

        {(stage === 'barcode' || stage === 'ocr') && (
          <div className="img-status">
            <LoaderCircle size={30} className="spin" />
            {stage === 'barcode' ? (
              <>
                <h3>جاري البحث عن باركود في الصورة...</h3>
                <p>لو مفيش باركود، هنقرأ اسم المنتج من الغلاف تلقائيًا.</p>
              </>
            ) : (
              <>
                <h3>جاري قراءة اسم المنتج من الصورة...</h3>
                <p>القراءة تعمل بدون إنترنت وقد تأخذ ثوانٍ قليلة.</p>
                <div className="progress">
                  <i style={{ width: `${Math.max(6, Math.round(progress * 100))}%` }} />
                </div>
              </>
            )}
          </div>
        )}

        {stage === 'error' && (
          <div className="img-status err">
            <AlertTriangle size={30} />
            <h3>تعذر التعرف على المنتج</h3>
            <p>{error}</p>
            <div className="img-actions">
              <button className="btn btn-green" onClick={reset}>
                <Camera size={19} />
                <span>جرّب صورة تانية</span>
              </button>
              <button className="btn btn-soft" onClick={() => setOverlay(null)}>
                <FileText size={19} />
                <span>ابحث بالكتابة</span>
              </button>
            </div>
          </div>
        )}

        <div className="img-tips">
          <div>
            <ScanBarcode size={17} />
            <span>باركود واضح داخل الصورة = نتيجة فورية</span>
          </div>
          <div>
            <FileText size={17} />
            <span>اسم المنتج واضح على الغلاف = بحث تلقائي</span>
          </div>
        </div>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          onFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
