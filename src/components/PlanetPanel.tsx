/** การ์ดแสดงข้อมูลดาวที่เลือก */
import type { Planet } from '../data/planets';

interface Props {
  planet: Planet | null;
}

export function PlanetPanel({ planet }: Props) {
  const facts = planet?.facts;
  return (
    <aside className={`panel ${planet ? 'panel--visible' : ''}`} aria-hidden={!planet}>
      <div className="panel__badge">Planet</div>
      <h2 className="panel__name">{planet?.name}</h2>
      <p className="panel__desc">{facts?.description}</p>
      <dl className="panel__facts">
        <Fact label="รัศมี" value={facts ? `${facts.realRadiusKm.toLocaleString()} km` : ''} />
        <Fact label="ระยะจากดวงอาทิตย์" value={facts ? `${facts.distanceMillionKm} ล้าน km` : ''} />
        <Fact label="รอบโคจร 1 รอบ" value={facts ? `${facts.orbitalPeriodDays} วัน` : ''} />
        <Fact label="วัน 1 วัน" value={facts?.dayLength ?? ''} />
        <Fact label="อุณหภูมิ" value={facts?.temperature ?? ''} />
        <Fact label="จำนวนดวงจันทร์" value={facts ? `${facts.moons} ดวง` : ''} />
      </dl>
    </aside>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="fact-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
