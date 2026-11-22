/** ไกด์อวาตาร์ "มินิ" — พูดแบบ typewriter + เสียงพูดฟรีจาก Web Speech API */
import { useEffect, useRef, useState } from 'react';

interface Props {
  /** ข้อความที่ไกด์ควรพูด (เปลี่ยนเมื่อเลือกดาว) */
  message: string;
  onNext: () => void;
}

const GREETING = 'สวัสดีค่ะ! ฉันคือมินิ ไกด์ประจำยาน ลองคลิกดาวเพื่อเริ่มทัวร์กันนะคะ 🚀';

export function TourGuide({ message, onNext }: Props) {
  const [displayed, setDisplayed] = useState(GREETING);
  const [soundOn, setSoundOn] = useState(false);
  const typingRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (typingRef.current) clearInterval(typingRef.current);
    let index = 0;
    setDisplayed('');
    typingRef.current = setInterval(() => {
      setDisplayed(message.slice(0, ++index));
      if (index >= message.length) {
        if (typingRef.current) clearInterval(typingRef.current);
        typingRef.current = null;
      }
    }, 18);
    return () => {
      if (typingRef.current) clearInterval(typingRef.current);
    };
  }, [message]);

  const speak = (text: string) => {
    if (!soundOn || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'th-TH';
    utterance.rate = 1;
    utterance.pitch = 1.1;
    speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    speak(message);
    return () => speechSynthesis?.cancel();
  }, [message, soundOn]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (!next) speechSynthesis?.cancel();
    else speak(displayed);
  };

  return (
    <div className="guide">
      <div className="guide__avatar" aria-hidden>👩‍🚀</div>
      <div className="guide__bubble">
        <div className="guide__name">มินิ · ไกด์ประจำยาน ✦</div>
        <p className="guide__text">{displayed}</p>
        <div className="guide__actions">
          <button type="button" onClick={onNext}>▶ พาไปดาวต่อไป</button>
          <button type="button" onClick={toggleSound}>
            {soundOn ? '🔇 ปิดเสียง' : '🔊 เปิดเสียง'}
          </button>
        </div>
      </div>
    </div>
  );
}
