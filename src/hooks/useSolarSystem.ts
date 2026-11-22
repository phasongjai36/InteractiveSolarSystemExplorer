/** เชื่อม React เข้ากับ SolarSystemScene โดยไม่ให้ UI ต้องรู้รายละเอียด Three.js */
import { useCallback, useEffect, useRef, useState } from 'react';
import { SolarSystemScene } from '../scene/SolarSystemScene';
import { PLANETS, type Planet } from '../data/planets';
import { THEMES } from '../data/themes';

export function useSolarSystem() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SolarSystemScene | null>(null);
  const [selected, setSelected] = useState<Planet | null>(null);
  const [themeId, setThemeId] = useState(THEMES[0].id);

  useEffect(() => {
    if (!containerRef.current) return;
    const scene = new SolarSystemScene(containerRef.current, setSelected, () => setSelected(null));
    sceneRef.current = scene;
    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  const setPlaying = useCallback((value: boolean) => sceneRef.current?.setPlaying(value), []);
  const setSpeed = useCallback((value: number) => sceneRef.current?.setSpeed(value), []);
  const reset = useCallback(() => {
    sceneRef.current?.reset();
    setSelected(null);
  }, []);
  const selectPlanet = useCallback((name: string) => sceneRef.current?.focusByName(name), []);
  const nextPlanet = useCallback(() => {
    const current = PLANETS.findIndex((p) => p.name === selected?.name);
    sceneRef.current?.focusByName(PLANETS[(current + 1) % PLANETS.length].name);
  }, [selected]);

  const changeTheme = useCallback((id: string) => {
    const theme = THEMES.find((t) => t.id === id);
    if (theme) {
      sceneRef.current?.setTheme(theme);
      setThemeId(id);
    }
  }, []);

  return { containerRef, selected, themeId, setPlaying, setSpeed, reset, selectPlanet, nextPlanet, changeTheme };
}
