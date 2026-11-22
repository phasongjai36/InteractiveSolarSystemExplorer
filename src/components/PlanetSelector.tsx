/** แถบปุ่มเลือกดาวทรงกลมด้านล่าง (แบบภาพตัวอย่าง) */
import { PLANETS, type Planet } from '../data/planets';

interface Props {
  selected: Planet | null;
  onSelect: (name: string) => void;
}

/** สีพื้นฐานของแต่ละดาว ใช้เป็น fallback กรณี texture ยังโหลดไม่เสร็จ */
const PLANET_COLORS: Record<string, string> = {
  Mercury: 'radial-gradient(circle at 35% 30%, #c9c9c9, #6b6b6b)',
  Venus: 'radial-gradient(circle at 35% 30%, #f5d9a0, #b07d3a)',
  Earth: 'radial-gradient(circle at 35% 30%, #5fb0ff 20%, #2e6db4 55%, #1b4a7a)',
  Mars: 'radial-gradient(circle at 35% 30%, #f08a5d, #a63d1e)',
  Jupiter: 'radial-gradient(circle at 35% 30%, #e8c9a0, #a9723d)',
  Saturn: 'radial-gradient(circle at 35% 30%, #f0dfa8, #b8995a)',
  Uranus: 'radial-gradient(circle at 35% 30%, #b8f0f0, #4a9a9a)',
  Neptune: 'radial-gradient(circle at 35% 30%, #7aa0ff, #2447b0)',
};

export function PlanetSelector({ selected, onSelect }: Props) {
  return (
    <div className="planet-selector" role="group" aria-label="เลือกดาวเคราะห์">
      {PLANETS.map((planet) => (
        <button
          key={planet.name}
          type="button"
          className={`planet-selector__item ${selected?.name === planet.name ? 'is-active' : ''}`}
          onClick={() => onSelect(planet.name)}
          title={planet.name}
        >
          <span
            className="planet-selector__orb"
            style={{ background: PLANET_COLORS[planet.name] }}
          >
            {planet.hasRing && <span className="planet-selector__ring" />}
          </span>
          <span className="planet-selector__name">{planet.name}</span>
        </button>
      ))}
    </div>
  );
}
