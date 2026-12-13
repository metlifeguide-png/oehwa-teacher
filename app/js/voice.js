let activeRec = null;

function pickVoice(lang) {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const prefix = lang === 'ja' ? 'ja' : 'en';
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix) && v.localService) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
    null
  );
}

export function speakText(text, lang, rate = 0.85, onError) {
  if (!('speechSynthesis' in window)) {
    if (onError) onError('이 브라우저는 음성 읽기를 지원하지 않아요.');
    return;
  }
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang === 'ja' ? 'ja-JP' : 'en-US';
  utter.rate = rate;
  const voice = pickVoice(lang);
  if (voice) utter.voice = voice;
  utter.onerror = () => {
    if (onError) onError('기기에 음성이 없거나 재생할 수 없어요.');
  };
  window.speechSynthesis.speak(utter);
}

export function isSttSupported() {
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function stopListening() {
  if (activeRec) {
    try { activeRec.abort(); } catch {}
    activeRec = null;
  }
}

export function startListening({ lang, onResult, onEnd, onError }) {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (onError) onError('이 브라우저는 마이크 받아쓰기를 지원하지 않아요. 크롬을 사용해 주세요.');
    return false;
  }
  stopListening();
  const rec = new Rec();
  rec.lang = lang === 'ja' ? 'ja-JP' : 'en-US';
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalTranscript = '';
  rec.onresult = (e) => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const text = e.results[i][0].transcript;
      if (e.results[i].isFinal) finalTranscript += text;
      else interim += text;
    }
    if (onResult) onResult(finalTranscript || interim, Boolean(finalTranscript));
  };
  rec.onerror = (e) => {
    if (e.error !== 'aborted' && onError) {
      onError('마이크 인식에 실패했어요. 권한을 확인하거나 직접 입력해 주세요.');
    }
  };
  rec.onend = () => {
    activeRec = null;
    if (onEnd) onEnd(finalTranscript.trim());
  };
  activeRec = rec;
  rec.start();
  return true;
}
