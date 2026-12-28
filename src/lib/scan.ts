import {
  BarcodeFormat,
  BrowserMultiFormatReader,
  DecodeHintType,
} from '@zxing/library';

const FORMATS = [
  BarcodeFormat.EAN_13,
  BarcodeFormat.EAN_8,
  BarcodeFormat.UPC_A,
  BarcodeFormat.UPC_E,
  BarcodeFormat.CODE_128,
  BarcodeFormat.CODE_39,
  BarcodeFormat.ITF,
  BarcodeFormat.QR_CODE,
  BarcodeFormat.CODABAR,
];

function makeHints(): Map<DecodeHintType, unknown> {
  const hints = new Map<DecodeHintType, unknown>();
  hints.set(DecodeHintType.POSSIBLE_FORMATS, FORMATS);
  hints.set(DecodeHintType.TRY_HARDER, true);
  return hints;
}

/** Decode a barcode from an image URL / data URL. Returns null if none is found. */
export async function decodeBarcodeFromImage(url: string): Promise<string | null> {
  const reader = new BrowserMultiFormatReader(makeHints() as never, 300);
  try {
    const result = await reader.decodeFromImageUrl(url);
    const text = result?.getText?.() || '';
    return text || null;
  } catch {
    return null;
  } finally {
    try {
      reader.reset();
    } catch {
      /* ignore */
    }
  }
}

export interface CameraScanner {
  stop: () => void;
}

/** Start live camera barcode scanning into a <video> element. */
export async function startCameraScanner(
  video: HTMLVideoElement,
  onCode: (code: string) => void,
  onError: (message: string) => void,
): Promise<CameraScanner> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('الكاميرا غير متاحة على هذا الجهاز');
  }
  const reader = new BrowserMultiFormatReader(makeHints() as never, 200);
  let stopped = false;
  let lastCode = '';
  let lastAt = 0;

  await reader.decodeFromConstraints(
    {
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    },
    video,
    (result) => {
      if (!result || stopped) return;
      const code = (result.getText() || '').trim();
      if (!code) return;
      const now = Date.now();
      if (code === lastCode && now - lastAt < 1500) return;
      lastCode = code;
      lastAt = now;
      onCode(code);
    },
  ).catch((e: unknown) => {
    const msg = e instanceof Error ? e.message : String(e);
    if (/NotAllowed|Permission/i.test(msg)) {
      onError('محتاج إذن الكاميرا عشان تمسح الباركود');
    } else if (/NotFound|Requested device/i.test(msg)) {
      onError('مش لاقي كاميرا متاحة');
    } else {
      onError('تعذر تشغيل الكاميرا');
    }
    throw e;
  });

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      try {
        reader.reset();
      } catch {
        /* ignore */
      }
      const stream = video.srcObject as MediaStream | null;
      stream?.getTracks().forEach((t) => t.stop());
      if (video) {
        try {
          video.pause();
        } catch {
          /* ignore */
        }
        video.srcObject = null;
      }
    },
  };
}
