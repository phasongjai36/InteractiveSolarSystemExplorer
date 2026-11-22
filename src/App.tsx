import { useState } from 'react';
import { Controls } from './components/Controls';
import { PlanetPanel } from './components/PlanetPanel';
import { TourGuide } from './components/TourGuide';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { PlanetSelector } from './components/PlanetSelector';
import { ChatBot } from './components/ChatBot';
import { useSolarSystem } from './hooks/useSolarSystem';

export default function App() {
  const { containerRef, selected, themeId, setPlaying, setSpeed, reset, selectPlanet, nextPlanet, changeTheme } = useSolarSystem();
  const [playing, setPlayingState] = useState(true);
  const [speed, setSpeedState] = useState(1);

  const guideMessage = selected
    ? `นี่คือ ${selected.name}ค่ะ… ${selected.facts.description}`
    : 'สวัสดีค่ะ! ฉันคือมินิ ไกด์ประจำยาน ลองคลิกดาวเพื่อเริ่มทัวร์กันนะคะ 🚀';

  const togglePlay = () => {
    const next = !playing;
    setPlayingState(next);
    setPlaying(next);
  };

  const changeSpeed = (value: number) => {
    setSpeedState(value);
    setSpeed(value);
  };

  const handleReset = () => {
    setPlayingState(true);
    setSpeedState(1);
    reset();
  };

  return (
    <div className="app">
      <div className="scene" ref={containerRef} aria-label="ระบบสุริยะ 3D" />

      <header className="hud">
        <h1>🌌 Solar System Explorer</h1>
        <p>3D CINEMATIC · DRAG TO ORBIT · SCROLL TO ZOOM</p>
      </header>

      <PlanetPanel planet={selected} />
      <ThemeSwitcher activeId={themeId} onChange={changeTheme} />
      <PlanetSelector selected={selected} onSelect={selectPlanet} />
      <TourGuide message={guideMessage} onNext={nextPlanet} />
      <ChatBot selected={selected} />
      <Controls
        playing={playing}
        speed={speed}
        onTogglePlay={togglePlay}
        onReset={handleReset}
        onSpeedChange={changeSpeed}
      />

      <p className="tip">🖱 ลาก=หมุน · Scroll=ซูม · คลิกดาว=บินเข้าใกล้ · คลิกพื้นที่ว่าง=กลับ</p>
    </div>
  );
}
