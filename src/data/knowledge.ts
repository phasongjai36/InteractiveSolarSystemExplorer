/**
 * ผู้ช่วย AI แบบ offline — ไม่ต้องใช้ API key หรือเสียเงิน
 * เข้าใจคำถามภาษาไทย/อังกฤษแล้วตอบจากข้อมูลดาวจริง + ความรู้ระบบสุริยะ
 */
import { PLANETS, type Planet } from './planets';

const NAMES_TH: Record<string, string> = {
  'พุธ': 'Mercury', 'ศุกร์': 'Venus', 'โลก': 'Earth', 'อังคาร': 'Mars',
  'พฤหัสบดี': 'Jupiter', 'เสาร์': 'Saturn', 'ยูเรนัส': 'Uranus', 'เนปจูน': 'Neptune',
  'อาทิตย์': 'Sun', 'ดวงอาทิตย์': 'Sun',
};

/ หาดาวจากข้อความ (ชื่อไทยหรืออังกฤษ) */
function findPlanet(text: string): Planet | null {
  const lower = text.toLowerCase();
  for (const [th, en] of Object.entries(NAMES_TH)) {
    if (text.includes(th)) return PLANETS.find((p) => p.name === en) ?? null;
  }
  for (const p of PLANETS) {
    if (lower.includes(p.name.toLowerCase())) return p;
  }
  return null;
}

function describe(planet: Planet): string {
  const f = planet.facts;
  return (
    `🪐 ${planet.name} (${planet.name === 'Earth' ? 'โลก' : planet.name})\n` +
    `• รัศมี ${f.realRadiusKm.toLocaleString()} กม.\n` +
    `• อยู่ห่างอาทิตย์ ${f.distanceMillionKm} ล้านกม.\n` +
    `• โคจร 1 รอบใช้ ${f.orbitalPeriodDays} วัน\n` +
    `• วัน 1 วัน = ${f.dayLength}\n` +
    `• อุณหภูมิ ${f.temperature}\n` +
    `• มีดวงจันทร์ ${f.moons} ดวง\n\n${f.description}`
  );
}

const SUPERLATIVES: Array<{ match: RegExp; answer: string }> = [
  { match: /ใหญ่สุด|ใหญ่ที่สุด|biggest|largest/i, answer: '🏆 ดาวใหญ่ที่สุดคือ Jupiter (พฤหัสบดี) ค่ะ รัศมี 69,911 กม. ใหญ่กว่าโลกถึง 11 เท่า! พายุ Great Red Spot ก็ใหญ่กว่โลกอีกด้วย' },
  { match: /เล็กสุด|เล็กที่สุด|smallest/i, answer: '🔹 ดาวเล็กที่สุดคือ Mercury (พุธ) ค่ะ รัศมี 2,439.7 กม. เล็กกว่าดวงจันทร์ของโลกเสียอีก' },
  { match: /ร้อนสุด|ร้อนที่สุด| hottest|hottest/i, answer: '🔥 ดาวร้อนที่สุดคือ Venus (ศุกร์) ค่ะ อุณหภูมิ 465°C เพราะบรรยากาศ CO₂ หนาแน่นจนเกิดภาวะเรือนกระจก ร้อนกว่าพุธที่อยู่ใกล้อาทิตย์กว่าอีกด้วยซ้ำ' },
  { match: /เย็นสุด|เย็นที่สุด|coldest/i, answer: '❄️ ดาวเย็นที่สุดคือ Neptune (เนปจูน) ค่ะ อุณหภูมิ −214°C (ส่วน Uranus เย็นกว่าเล็กน้อยที่ −224°C ตามข้อมูลเฉลี่ย)' },
  { match: /เร็วสุด|เร็วที่สุด|fastest/i, answer: '⚡ ดาวที่โคจรเร็วสุดคือ Mercury (พุธ) ค่ะ โคจร 1 รอบใน 88 วันเท่านั้น ส่วนหมุนตัวเองเร็วสุดคือ Jupiter (วันเดียว 9.9 ชม.)' },
  { match: /วงแหวน|ring|แหวน/i, answer: '💍 ดาวที่มีวงแหวนสวยที่สุดคือ Saturn (เสาร์) ค่ะ ทำจากน้ำแข็งและหินหลายล้านชิ้น ความหนาเฉลี่ยแค่ 10 เมตร! จริง ๆ แล้ว Jupiter, Uranus, Neptune ก็มีวงแหวนเหมือนกันแต่เล็กและจางกว่า' },
  { match: /ดวงจันทร์|moon|จันทร์/i, answer: '🌙 ดาวที่มีดวงจันทร์มากสุดคือ Saturn (เสาร์) ค่ะ มีถึง 146 ดวง! รองลงมา Jupiter 95 ดวง ส่วนโลกมีแค่ 1 ดวง (ดวงจันทร์ของเราเอง) และพุธ-ศุกร์ไม่มีเลย' },
  { match: /ชีวิต|life|สิ่งมีชีวิต|น้ำ/i, answer: '🌍 เท่าที่รู้มีแค่ โลก ที่มีสิ่งมีชีวิตค่ะ เพราะมีน้ำเหลวอยู่บนผิว 71% ของโลกเป็นมหาสมุทร นักวิทยาศาสตร์กำลังค้นหาน้ำบน Mars และ Europa (ดวงจันทร์ของ Jupiter) ด้วยนะ' },
];

const GREETINGS: Array<{ match: RegExp; answer: string }> = [
  { match: /สวัสดี|ไฮ|hello|hi|hey|ว่างไหม/i, answer: 'สวัสดีค่ะ! 👋 ฉันมินิ AI ผู้ช่วยของคุณนะคะ ถามอะไรเรื่องดาวและอวกาศได้เลย — เช่น "ดาวใหญ่สุดคืออะไร" หรือ "บอกเรื่องโลกให้ฟัง" ✨' },
  { match: /ขอบใจ|ขอบคุณ|thanks|thank you/i, answer: 'ยินดีมากค่ะ 🙏 มีอะไรอยากรู้ต่ออีกไหมคะ?' },
  { match: /ช่วยเหลือ|help|ช่วย|ใช้ยังไง|คำถาม/i, answer: 'ฉันตอบได้เรื่องนี้ครับ/ค่ะ 🌟\n• ข้อมูลดาวแต่ละดวง (พิมพ์ชื่อดาว เช่น "โลก" หรือ "Jupiter")\n• ดาวใหญ่สุด / เล็กสุด / ร้อนสุด / เย็นสุด / เร็วสุด\n• วงแหวน / ดวงจันทร์ / สิ่งมีชีวิต\n• เปรียบเทียบดาว เช่น "โลกกับดาวอังคาร"\nลองพิมพ์คำถามดูเลยนะคะ!' },
  { match: /ชื่ออะไร|คุณคือใคร|who are you|ai/i, answer: 'ฉันคือ มินิ 🤖 AI ผู้ช่วยประจำยานอวกาศของคุณค่ะ ทำงานแบบ offline ไม่ต้องใช้อินเทอร์เน็ตหรือเสียเงิน แค่มีข้อมูลดาวจริงจาก NASA อยู่ใน machine ก็ตอบได้แล้ว ✨' },
];

/ สร้างคำตอบจากคำถามของผู้ใช้ */
export function answerQuestion(question: string, selected: Planet | null): string {
  const q = question.trim();
  if (!q) return 'ลองพิมพ์คำถามดูนะคะ 😊';

  // 1. คำทักทาย / ช่วยเหลือ
  for (const item of GREETINGS) {
    if (item.match.test(q)) return item.answer;
  }

  // 2. เปรียบเทียบ 2 ดาว
  if (/vs|เปรียบเทียบ|กับ|หรือ/i.test(q)) {
    const found = PLANETS.filter((p) => q.toLowerCase().includes(p.name.toLowerCase()));
    if (found.length >= 2) {
      const [a, b] = found;
      return `เปรียบเทียบ ${a.name} กับ ${b.name} ค่ะ 🔭\n\n${a.name}: รัศมี ${a.facts.realRadiusKm.toLocaleString()} กม., อยู่ห่างอาทิตย์ ${a.facts.distanceMillionKm} ล้านกม., โคจร ${a.facts.orbitalPeriodDays} วัน\n${b.name}: รัศมี ${b.facts.realRadiusKm.toLocaleString()} กม., อยู่ห่างอาทิตย์ ${b.facts.distanceMillionKm} ล้านกม., โคจร ${b.facts.orbitalPeriodDays} วัน\n\n${a.facts.realRadiusKm > b.facts.realRadiusKm ? a.name : b.name} ใหญ่กว่านั่นเองค่ะ`;
    }
  }

  // 3. คำถามเกี่ยวกับดาวที่กำลังเลือก ("ดวงนี้", "ที่เลือก", "มัน")
  if (/ดวงนี้|อันนี้|ที่เลือก|มัน|this|it|planet นี้/i.test(q) && selected) {
    return describe(selected);
  }

  // 4. สุดโต่ง
  for (const item of SUPERLATIVES) {
    if (item.match.test(q)) return item.answer;
  }

  // 5. ชื่อดาวที่พิมพ์มา
  const planet = findPlanet(q);
  if (planet) return describe(planet);

  // 6. คำถามทั่วไปเกี่ยวกับระบบสุริยะ
  if (/ระบบสุริยะ|solarsystem|solar system|ดวงอาทิตย์|sun/i.test(q)) {
    return '☀️ ระบบสุริยะของเรามีดวงอาทิตย์เป็นศูนย์กลาง และมีดาวเคราะห์ 8 ดวงโคจรอยู่ค่ะ เรียงจากใกล้ไปไกล: พุธ ศุกร์ โลก อังคาร พฤหัสบดี เสาร์ ยูเรนัส เนปจูน · อายุประมาณ 4,600 ล้านปีค่ะ 🌌';
  }

  // 7. ไม่เข้าใจ — ตอบแบบเป็นมิตร + แนะนำ
  return 'อืมมม คำถามนี้นอกเหนือจากที่ฉันรู้แล้วค่ะ 😅 แต่ฉันตอบเรื่องเหล่านี้ได้นะ:\n• ชื่อดาว (เช่น "โลก", "ดาวเสาร์")\n• "ดาวใหญ่สุดคืออะไร"\n• "ดาวร้อนสุด"\n• "บอกเรื่องดวงจันทร์"\nลองถามใหม่ดูนะคะ ✨';
}

/ คำถามแนะนำให้กดเร็ว ๆ */
export const SUGGESTED_QUESTIONS = [
  'ดาวใหญ่สุดคืออะไร?',
  'บอกเรื่องโลกให้ฟัง',
  'ทำไมดาวเสาร์มีวงแหวน?',
  'ดาวไหนเย็นที่สุด?',
];
