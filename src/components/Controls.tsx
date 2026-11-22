/** แถบควบคุม: เล่น/หยุด, รีเซ็ต, ปรับความเร็ว */
interface Props {
  playing: boolean;
  speed: number;
  onTogglePlay: () => void;
  onReset: () => void;
  onSpeedChange: (value: number) => void;
}

export function Controls({ playing, speed, onTogglePlay, onReset, onSpeedChange }: Props) {
  return (
    <div className="controls">
      <button type="button" onClick={onTogglePlay}>
        {playing ? '⏸ Pause' : '▶ Play'}
      </button>
      <button type="button" onClick={onReset}>🔀 Reset</button>
      <label>
        <span>Speed</span>
        <input
          type="range"
          min={0}
          max={3}
          step={0.1}
          value={speed}
          onChange={(event) => onSpeedChange(Number(event.target.value))}
        />
      </label>
      <span className="controls__value">{speed.toFixed(1)}x</span>
    </div>
  );
}
