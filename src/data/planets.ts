/** ข้อมูลดาวเคราะห์ — แยกจาก UI เพื่อให้แก้ข้อมูลได้โดยไม่กระทบโค้ด 3D */

export interface Planet {
  name: string;
  /** ขนาดในฉาก 3D (หน่วยของ Three.js) */
  radius: number;
  /** ระยะวงโคจรจากดวงอาทิตย์ */
  orbit: number;
  /** ความเร็วในการโคจร (เทียบโลก = 1) */
  speed: number;
  /** ชื่อไฟล์ texture จาก NASA (public domain) */
  texture: string;
  /** ข้อมูลจริง */
  facts: PlanetFacts;
  /** มีวงแหวน (ดาวเสาร์) */
  hasRing?: boolean;
  /** มีดวงจันทร์ (โลก) */
  hasMoon?: boolean;
}

export interface PlanetFacts {
  realRadiusKm: number;
  distanceMillionKm: number;
  orbitalPeriodDays: number;
  dayLength: string;
  temperature: string;
  moons: number;
  description: string;
}

/** base URL ของ texture ฟรีจาก threex.planets (NASA public domain) */
export const TEXTURE_BASE_URL =
  'https://cdn.jsdelivr.net/gh/jeromeetienne/threex.planets@master/images/';

export const PLANETS: Planet[] = [
  {
    name: 'Mercury', radius: 0.38, orbit: 7, speed: 4.15, texture: 'mercurymap.jpg',
    facts: {
      realRadiusKm: 2439.7, distanceMillionKm: 57.9, orbitalPeriodDays: 88,
      dayLength: '58.6 วัน', temperature: '−180 ถึง 430°C', moons: 0,
      description: 'ดาวเล็กที่สุดและใกล้ดวงอาทิตย์ที่สุด ผิวเต็มไปด้วยหลุมอุกกาบาต อุณหภูมิเปลี่ยนสุดขั้วที่สุดในระบบสุริยะ',
    },
  },
  {
    name: 'Venus', radius: 0.62, orbit: 10, speed: 1.62, texture: 'venusmap.jpg',
    facts: {
      realRadiusKm: 6051.8, distanceMillionKm: 108.2, orbitalPeriodDays: 225,
      dayLength: '243 วัน (ย้อน)', temperature: '465°C', moons: 0,
      description: 'ดาวร้อนที่สุดเพราะบรรยากาศ CO₂ หนาแน่นจนเกิดภาวะเรือนกระจก หมุนย้อนทิศทางและวันยาวกว่าปี',
    },
  },
  {
    name: 'Earth', radius: 0.68, orbit: 13, speed: 1, texture: 'earthmap1k.jpg', hasMoon: true,
    facts: {
      realRadiusKm: 6371, distanceMillionKm: 149.6, orbitalPeriodDays: 365.25,
      dayLength: '24 ชม.', temperature: '−89 ถึง 57°C', moons: 1,
      description: 'บ้านของเรา — โลกเดียวที่รู้จักว่ามีน้ำเหลวและสิ่งมีชีวิต 71% ของผิวเป็นมหาสมุทร',
    },
  },
  {
    name: 'Mars', radius: 0.52, orbit: 16, speed: 0.53, texture: 'marsmap1k.jpg',
    facts: {
      realRadiusKm: 3389.5, distanceMillionKm: 227.9, orbitalPeriodDays: 687,
      dayLength: '24.6 ชม.', temperature: '−143 ถึง 35°C', moons: 2,
      description: 'ดาวแดง มีภูเขาไฟ Olympus Mons สูง 22 กม. (สูงกว่าเอเวอเรสต์ 2.5 เท่า) และหุบเขา Valles Marineris ยาว 4,000 กม.',
    },
  },
  {
    name: 'Jupiter', radius: 1.55, orbit: 22, speed: 0.084, texture: 'jupitermap.jpg',
    facts: {
      realRadiusKm: 69911, distanceMillionKm: 778.5, orbitalPeriodDays: 4333,
      dayLength: '9.9 ชม.', temperature: '−145°C', moons: 95,
      description: 'ดาวใหญ่ที่สุด มีพายุ Great Red Spot ที่ใหญ่กว่โลกและพัดมาต่อเนื่องกว่า 300 ปี หมุนเร็วที่สุดในระบบสุริยะ',
    },
  },
  {
    name: 'Saturn', radius: 1.3, orbit: 28, speed: 0.034, texture: 'saturnmap.jpg', hasRing: true,
    facts: {
      realRadiusKm: 58232, distanceMillionKm: 1434, orbitalPeriodDays: 10759,
      dayLength: '10.7 ชม.', temperature: '−178°C', moons: 146,
      description: 'วงแหวนทำจากน้ำแข็งและหินหลายล้านชิ้น ความหนาเฉลี่ยเพียง 10 เมตร มีความหนาแน่นต่ำจนลอยน้ำได้!',
    },
  },
  {
    name: 'Uranus', radius: 1.05, orbit: 33, speed: 0.012, texture: 'uranusmap.jpg',
    facts: {
      realRadiusKm: 25362, distanceMillionKm: 2871, orbitalPeriodDays: 30687,
      dayLength: '17.2 ชม.', temperature: '−224°C', moons: 28,
      description: 'ดาวยักษ์น้ำแข็งที่เอียง 98 องศาเหมือนนอนตะแคง ทำให้แต่ละขั้วมีแดดติดต่อกันถึง 42 ปี สีฟ้า-เขียวจากก๊าซมีเทน',
    },
  },
  {
    name: 'Neptune', radius: 1, orbit: 38, speed: 0.006, texture: 'neptunemap.jpg',
    facts: {
      realRadiusKm: 24622, distanceMillionKm: 4495, orbitalPeriodDays: 60190,
      dayLength: '16.1 ชม.', temperature: '−214°C', moons: 16,
      description: 'ลมแรงที่สุดถึง 2,100 กม./ชม. เร็วกว่าสายฟ้า ค้นพบปี 1846 จากการคำนวณทางคณิตศาสตร์ก่อนจะเห็นด้วยกล้องโทรทรรศน์',
    },
  },
];
