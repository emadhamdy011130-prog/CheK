import { createWorker, type Worker } from 'tesseract.js';

let workerPromise: Promise<Worker> | null = null;

function tessBase(): string {
  return new URL('tessdata/', document.baseURI).href;
}

async function getWorker(onProgress?: (p: number) => void): Promise<Worker> {
  if (!workerPromise) {
    const base = tessBase();
    workerPromise = createWorker(['ara', 'eng'], 1, {
      workerPath: `${base}worker.min.js`,
      corePath: base,
      langPath: base,
      workerBlobURL: false,
      gzip: true,
      cacheMethod: 'none',
      logger: (m) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          onProgress?.(m.progress);
        }
      },
    }).catch((e) => {
      workerPromise = null;
      throw e;
    });
  }
  return workerPromise;
}

/** Read text (Arabic + English) from an image data URL, fully offline. */
export async function recognizeText(dataUrl: string, onProgress?: (p: number) => void): Promise<string> {
  const worker = await getWorker(onProgress);
  const { data } = await worker.recognize(dataUrl);
  return (data.text || '').trim();
}
