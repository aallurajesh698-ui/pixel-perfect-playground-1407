import { sampleDraft, type Language, type Listing } from './model';
export const languageCodes = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN' };
export const sampleSpeech = {
  en: 'I have 100 bags of Sona Masoori paddy in Kakinada. My expected price is 1650 rupees per bag.',
  te: 'నా దగ్గర కాకినాడలో 100 బస్తాల సోనా మసూరి ధాన్యం ఉంది. బస్తాకు 1650 రూపాయలు ఆశిస్తున్నాను.',
  hi: 'मेरे पास काकीनाडा में 100 बोरी सोना मसूरी धान है। मेरी अपेक्षित कीमत 1650 रुपये प्रति बोरी है।',
};
export function parseSpeech(text: string, current: Listing): Listing {
  const result = { ...current };
  const lower = text.toLowerCase();
  if (/sona|masoori|సోనా|మసూరి|सोना|मसूरी/.test(lower)) { result.crop = 'Sona Masoori Paddy'; result.category = 'Paddy'; }
  else if (/chilli|మిర్చి|मिर्च/.test(lower)) { result.crop = 'Red Chilli'; result.category = 'Chilli'; }
  else if (/turmeric|పసుపు|हल्दी/.test(lower)) { result.crop = 'Turmeric'; result.category = 'Turmeric'; }
  const quantity = lower.match(/(\d+)\s*(?:bags|bag|బస్తా|बोरी)/);
  const price = lower.match(/(\d[\d,]*)\s*(?:rupees|రూపాయ|रुपये)/);
  if (quantity?.[1]) result.quantity = Number(quantity[1]);
  if (price?.[1]) result.price = Number(price[1].replaceAll(',', ''));
  if (/kakinada|కాకినాడ|काकीनाडा/.test(lower)) result.location = 'Kakinada, Andhra Pradesh';
  else if (/guntur|గుంటూరు|गुंटूर/.test(lower)) result.location = 'Guntur, Andhra Pradesh';
  else if (/warangal|వరంగల్|वारंगल/.test(lower)) result.location = 'Warangal, Telangana';
  return result;
}
export function simulatedDraft(current: Listing): Listing {
  return { ...sampleDraft(), farmer: current.farmer, contact: current.contact, consent: current.consent };
}
export function speak(text: string, language: Language, notify: (message: string) => void) {
  if (!('speechSynthesis' in window)) { notify('Read aloud is unavailable in this browser. All details are shown on screen.'); return; }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = languageCodes[language];
  utterance.rate = 0.9;
  utterance.onerror = () => notify('Audio could not play. Please check your browser audio settings.');
  window.speechSynthesis.speak(utterance);
}
export interface Recognition {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null; onend: (() => void) | null; start(): void; stop(): void;
}
export function recognitionConstructor(): (new () => Recognition) | undefined {
  const browser = window as Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
}
