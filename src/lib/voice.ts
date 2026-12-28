import { Capacitor } from '@capacitor/core';

export interface VoiceHandlers {
  partial: (text: string) => void;
  final: (text: string) => void;
  error: (message: string) => void;
  end: () => void;
}

export interface VoiceHandle {
  stop: () => void;
}

function nativeVoice(handlers: VoiceHandlers, lang: string): Promise<VoiceHandle> {
  return (async () => {
    const { SpeechRecognition } = await import('@capacitor-community/speech-recognition');
    const avail = await SpeechRecognition.available().catch(() => ({ available: false }));
    if (!avail.available) {
      throw new Error('التعرف على الصوت غير متاح على هذا الجهاز');
    }
    const perm = await SpeechRecognition.checkPermissions();
    if (perm.speechRecognition !== 'granted') {
      const req = await SpeechRecognition.requestPermissions();
      if (req.speechRecognition !== 'granted') {
        throw new Error('محتاج إذن الميكروفون عشان تبحث بالصوت');
      }
    }
    let lastText = '';
    let finished = false;
    let started = false;

    const finish = (text?: string) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      SpeechRecognition.removeAllListeners().catch(() => {});
      handlers.end();
      const t = (text ?? lastText).trim();
      if (t) handlers.final(t);
      else handlers.error('لم أسمع شيئًا، جرّب تاني');
    };

    await SpeechRecognition.removeAllListeners().catch(() => {});
    await SpeechRecognition.addListener('partialResults', (data) => {
      const t = data.matches?.[0] || '';
      if (t) {
        lastText = t;
        handlers.partial(t);
      }
    });
    await SpeechRecognition.addListener('listeningState', (data) => {
      if (data.status === 'started') started = true;
      if (data.status === 'stopped' && started) finish();
    });

    const timer = setTimeout(() => finish(), 12000);

    try {
      const res = await SpeechRecognition.start({
        language: lang,
        maxResults: 3,
        partialResults: true,
        popup: false,
        prompt: '',
        partialResultsTimeout: 10000,
      } as never);
      if (res?.matches?.length) {
        lastText = res.matches[0];
        handlers.partial(lastText);
      }
    } catch (e) {
      finish();
      throw e;
    }

    return {
      stop: () => {
        SpeechRecognition.stop().catch(() => {});
        setTimeout(() => finish(), 700);
      },
    };
  })();
}

function webVoice(handlers: VoiceHandlers, lang: string): Promise<VoiceHandle> {
  return new Promise((resolve, reject) => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      reject(new Error('البحث الصوتي مش مدعوم في المتصفح ده'));
      return;
    }
    const rec = new SR();
    rec.lang = lang;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = false;
    let finalText = '';
    let ended = false;

    rec.onresult = (ev: any) => {
      let text = '';
      for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
      if (ev.results[ev.results.length - 1].isFinal) finalText = text;
      handlers.partial(text);
    };
    rec.onerror = (ev: any) => {
      if (ended) return;
      ended = true;
      handlers.end();
      const map: Record<string, string> = {
        'not-allowed': 'محتاج إذن الميكروفون عشان تبحث بالصوت',
        'no-speech': 'لم أسمع شيئًا، جرّب تاني',
        'network': 'التعرف على الصوت محتاج إنترنت',
      };
      handlers.error(map[ev.error] || 'تعذر التعرف على الصوت');
    };
    rec.onend = () => {
      if (ended) return;
      ended = true;
      handlers.end();
      const t = finalText.trim();
      if (t) handlers.final(t);
      else handlers.error('لم أسمع شيئًا، جرّب تاني');
    };
    try {
      rec.start();
    } catch {
      reject(new Error('تعذر بدء الاستماع'));
      return;
    }
    resolve({
      stop: () => {
        try {
          rec.stop();
        } catch {
          /* ignore */
        }
      },
    });
  });
}

export async function beginVoice(lang: string, handlers: VoiceHandlers): Promise<VoiceHandle> {
  if (Capacitor.isNativePlatform()) return nativeVoice(handlers, lang);
  return webVoice(handlers, lang);
}
