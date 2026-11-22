/** AI ผู้ช่วยแชทแบบ offline — ไม่ต้องใช้ API key หรือเสียเงิน */
import { useEffect, useRef, useState } from 'react';
import { answerQuestion, SUGGESTED_QUESTIONS } from '../data/knowledge';
import type { Planet } from '../data/planets';

interface Message {
  id: number;
  role: 'bot' | 'user';
  text: string;
}

interface Props {
  selected: Planet | null;
}

const WELCOME: Message = {
  id: 0,
  role: 'bot',
  text: 'สวัสดีค่ะ! ฉันมินิ 🤖 AI ผู้ช่วยของคุณนะคะ\nถามเรื่องดาวหรืออวกาศได้เลย — พิมพ์คำถามหรือกดคำถามแนะนำด้านล่างก็ได้ค่ะ ✨',
};

export function ChatBot({ selected }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(1);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => () => {
    if (typingTimer.current) clearTimeout(typingTimer.current);
    speechSynthesis?.cancel();
  }, []);

  const speak = (text: string) => {
    if (!soundOn || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'th-TH';
    utterance.rate = 1;
    speechSynthesis.speak(utterance);
  };

  const send = (text: string) => {
    const question = text.trim();
    if (!question || typing) return;
    setInput('');
    setMessages((prev) => [...prev, { id: nextId.current++, role: 'user', text: question }]);
    setTyping(true);

    const answer = answerQuestion(question, selected);
    typingTimer.current = setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [...prev, { id: nextId.current++, role: 'bot', text: answer }]);
      speak(answer);
    }, 550 + Math.min(answer.length * 12, 900));
  };

  return (
    <>
      <button
        type="button"
        className={`chat-fab ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'ปิดแชท' : 'เปิดแชท AI'}
      >
        {open ? '✕' : '💬'}
      </button>

      {open && (
        <section className="chat" aria-label="แชทกับมินิ AI">
          <header className="chat__header">
            <span className="chat__bot">🤖</span>
            <div>
              <div className="chat__title">มินิ AI</div>
              <div className="chat__status">● ออนไลน์ · ตอบได้ทันที</div>
            </div>
            <button
              type="button"
              className="chat__sound"
              onClick={() => setSoundOn((v) => !v)}
              title={soundOn ? 'ปิดเสียง' : 'เปิดเสียง'}
            >
              {soundOn ? '🔊' : '🔇'}
            </button>
            <button type="button" className="chat__close" onClick={() => setOpen(false)}>✕</button>
          </header>

          <div className="chat__body" ref={bodyRef}>
            {messages.map((message) => (
              <div key={message.id} className={`chat__msg chat__msg--${message.role}`}>
                <div className="chat__bubble">{message.text}</div>
              </div>
            ))}
            {typing && (
              <div className="chat__msg chat__msg--bot">
                <div className="chat__bubble chat__typing"><i /><i /><i /></div>
              </div>
            )}
          </div>

          <div className="chat__suggestions">
            {SUGGESTED_QUESTIONS.map((question) => (
              <button key={question} type="button" onClick={() => send(question)} disabled={typing}>
                {question}
              </button>
            ))}
          </div>

          <form
            className="chat__input"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="พิมพ์คำถาม… เช่น ดาวใหญ่สุดคืออะไร"
              aria-label="พิมพ์คำถามถึง AI"
            />
            <button type="submit" disabled={!input.trim() || typing}>ส่ง</button>
          </form>
        </section>
      )}
    </>
  );
}
