/** โทนสีต่าง ๆ ของฉาก — ให้ผู้ใช้กดเทียบได้แบบ real-time */

export interface SpaceTheme {
  id: string;
  name: string;
  emoji: string;
  /** สีพื้นหลัง 4 จุดของ gradient */
  background: [string, string, string, string];
  /** โทนสีของแสงดาว (hue) */
  starHue: number;
  /** สีดวงอาทิตย์ */
  sun: number;
  /** สี corona/rim รอบดวงอาทิตย์ */
  corona: number;
  /** สีเน้นของปุ่ม */
  accent: string;
}

export const THEMES: SpaceTheme[] = [
  {
    // โทนหลักตามภาพที่ชอบ: ม่วง-น้ำเงินเข้ม + อาทิตย์ส้มทอง + แสง corona ส้ม
    id: 'cosmic', name: 'Cosmic Dream', emoji: '🌌',
    background: ['#0a0524', '#120a38', '#0a1030', '#02030f'],
    starHue: 230, sun: 0xffb84d, corona: 0xff6a00, accent: '#9db8ff',
  },
  {
    id: 'midnight', name: 'Midnight Fire', emoji: '🔥',
    background: ['#000000', '#050200', '#0a0300', '#000000'],
    starHue: 25, sun: 0xff6b35, corona: 0xff3300, accent: '#ff9b6b',
  },
  {
    id: 'nebula', name: 'Nebula Dream', emoji: '💜',
    background: ['#0a0018', '#12002a', '#0a0520', '#000000'],
    starHue: 285, sun: 0xd0a0ff, corona: 0x9d4edd, accent: '#c77dff',
  },
  {
    id: 'ice', name: 'Ice Giant', emoji: '❄️',
    background: ['#00080f', '#001520', '#000a18', '#000000'],
    starHue: 190, sun: 0x9df5ff, corona: 0x4dd0e1, accent: '#7ee8fa',
  },
  {
    id: 'solar', name: 'Solar Flare', emoji: '☀️',
    background: ['#0a0500', '#150a00', '#080300', '#000000'],
    starHue: 45, sun: 0xfff5cc, corona: 0xffb300, accent: '#ffd866',
  },
  {
    id: 'matrix', name: 'Deep Green', emoji: '🌿',
    background: ['#000500', '#001208', '#000a04', '#000000'],
    starHue: 145, sun: 0xb8ffb0, corona: 0x52d273, accent: '#7dffb0',
  },
];
