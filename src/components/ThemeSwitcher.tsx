/** ปุ่มกดเทียบโทนสีของอวกาศแบบ real-time */
import { THEMES } from '../data/themes';

interface Props {
  activeId: string;
  onChange: (id: string) => void;
}

export function ThemeSwitcher({ activeId, onChange }: Props) {
  return (
    <div className="theme-switcher" role="group" aria-label="เลือกโทนสีอวกาศ">
      <span className="theme-switcher__label">🎨 โทนสี</span>
      <div className="theme-switcher__buttons">
        {THEMES.map((theme) => (
          <button
            key={theme.id}
            type="button"
            title={theme.name}
            aria-pressed={activeId === theme.id}
            className={`theme-switcher__btn ${activeId === theme.id ? 'is-active' : ''}`}
            onClick={() => onChange(theme.id)}
          >
            <span aria-hidden>{theme.emoji}</span>
            <span className="theme-switcher__name">{theme.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
