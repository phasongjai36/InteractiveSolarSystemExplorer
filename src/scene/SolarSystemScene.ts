/**
 * ห่อการทำงานของ Three.js ไว้ใน class เดียว
 * React จะเรียกใช้ผ่าน useSolarSystem hook เท่านั้น — ไม่ต้องรู้รายละเอียด low-level
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { CSS2DObject, CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { PLANETS, TEXTURE_BASE_URL, type Planet } from '../data/planets';
import { THEMES, type SpaceTheme } from '../data/themes';

interface OrbitingPlanet {
  data: Planet;
  group: THREE.Group;
  mesh: THREE.Mesh;
  angle: number;
}

export type SelectHandler = (planet: Planet) => void;
export type ClearHandler = () => void;

const OVERVIEW_POSITION = new THREE.Vector3(0, 30, 55);

export class SolarSystemScene {
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private labelRenderer: CSS2DRenderer;
  private controls: OrbitControls;
  private composer: EffectComposer;
  private clock = new THREE.Clock();
  private frameId = 0;
  private planets: OrbitingPlanet[] = [];
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private corona: THREE.Mesh | null = null;
  private sun: THREE.Mesh | null = null;
  private shootingStars: THREE.Line[] = [];

  private playing = true;
  private speed = 1;
  private focused: OrbitingPlanet | null = null;
  private cameraAnim: { t: number; from: THREE.Vector3; to: THREE.Vector3; focus: boolean } | null = null;

  constructor(
    private container: HTMLElement,
    private onSelect: SelectHandler,
    private onClear: ClearHandler,
  ) {
    const width = container.clientWidth;
    const height = container.clientHeight;

    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 2000);
    this.camera.position.set(0, 4, 12); // ตำแหน่งเริ่มต้นสำหรับ cinematic intro

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.95;
    container.appendChild(this.renderer.domElement);

    this.labelRenderer = new CSS2DRenderer();
    this.labelRenderer.setSize(width, height);
    this.labelRenderer.domElement.style.position = 'absolute';
    this.labelRenderer.domElement.style.top = '0';
    this.labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(this.labelRenderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 160;

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    // Bloom เบา ๆ เฉพาะดวงอาทิตย์ — ไม่ให้ดาวสว่างจนขาวตอนซูมใกล้
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), 0.32, 0.35, 0.72));

    this.buildSpace(THEMES[0]);
    this.buildSun(THEMES[0]);
    this.buildPlanets();
    this.buildAsteroidBelt();
    this.buildShootingStars();

    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('resize', this.handleResize);
    this.cameraAnim = { t: 0, from: this.camera.position.clone(), to: OVERVIEW_POSITION.clone(), focus: false };
    this.animate();
  }

  /** พื้นหลังอวกาศสีเข้ม + ประกายดาว (canvas texture แบบฟรี ไม่ต้องโหลดรูป) */
  private buildSpace(theme: SpaceTheme) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 1024, 512);
    grad.addColorStop(0, theme.background[0]);
    grad.addColorStop(0.4, theme.background[1]);
    grad.addColorStop(0.7, theme.background[2]);
    grad.addColorStop(1, theme.background[3]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    for (let i = 0; i < 160; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 512;
      const r = Math.random() * 70;
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
      const hue = theme.starHue + Math.random() * 40;
      glow.addColorStop(0, `hsla(${hue}, 80%, 55%, ${0.015 + Math.random() * 0.025})`);
      glow.addColorStop(1, 'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.7})`;
      ctx.fillRect(Math.random() * 1024, Math.random() * 512, 1, 1);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    const old = this.scene.background as THREE.Texture | null;
    this.scene.background = texture;
    old?.dispose();

    // แสงคงที่ — ไม่เพิ่มซ้ำตอนเปลี่ยน theme
    if (!this.scene.children.some((c) => c instanceof THREE.AmbientLight)) {
      this.scene.add(new THREE.AmbientLight(0xffffff, 0.22));
      this.scene.add(new THREE.PointLight(0xfff0d0, 1200, 0, 1.5));
    }
  }

  private buildSun(theme: SpaceTheme) {
    this.sun = new THREE.Mesh(
      new THREE.SphereGeometry(2.4, 64, 64),
      new THREE.MeshBasicMaterial({ color: theme.sun }),
    );
    this.scene.add(this.sun);

    this.corona = new THREE.Mesh(
      new THREE.SphereGeometry(3.1, 48, 48),
      new THREE.MeshBasicMaterial({ color: theme.corona, transparent: true, opacity: 0.22, side: THREE.BackSide }),
    );
    this.scene.add(this.corona);
  }

  /** เปลี่ยนโทนสีทั้งฉากแบบ real-time */
  setTheme(theme: SpaceTheme) {
    this.buildSpace(theme);
    if (this.sun) (this.sun.material as THREE.MeshBasicMaterial).color.setHex(theme.sun);
    if (this.corona) (this.corona.material as THREE.MeshBasicMaterial).color.setHex(theme.corona);
  }

  private buildPlanets() {
    const loader = new THREE.TextureLoader();

    for (const data of PLANETS) {
      const group = new THREE.Group();
      // MeshBasicMaterial = สว่างสม่ำเสมอทุกด้าน เห็นรายละเอียดพื้นผิวชัด
      const material = new THREE.MeshBasicMaterial({ map: loader.load(TEXTURE_BASE_URL + data.texture) });
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(data.radius, 48, 48), material);
      group.add(mesh);

      const label = document.createElement('div');
      label.className = 'planet-label';
      label.textContent = data.name;
      const labelObject = new CSS2DObject(label);
      labelObject.position.set(0, data.radius + 0.45, 0);
      group.add(labelObject);

      if (data.hasRing) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(data.radius * 1.4, data.radius * 2.4, 96),
          new THREE.MeshBasicMaterial({ color: 0xd9c79a, side: THREE.DoubleSide, transparent: true, opacity: 0.75 }),
        );
        ring.rotation.x = Math.PI / 2.7;
        group.add(ring);
      }

      let moon: THREE.Mesh | null = null;
      if (data.hasMoon) {
        moon = new THREE.Mesh(
          new THREE.SphereGeometry(data.radius * 0.27, 24, 24),
          new THREE.MeshStandardMaterial({ color: 0xbbbbbb, roughness: 1 }),
        );
        group.add(moon);
      }

      this.scene.add(group);
      this.planets.push({ data, group, mesh, angle: Math.random() * Math.PI * 2 });
      // เก็บ moon ไว้ใน userData ของ group (ใช้ตอน animate)
      group.userData.moon = moon;

      this.buildOrbitLine(data.orbit);
    }
  }

  private buildOrbitLine(radius: number) {
    const curve = new THREE.EllipseCurve(0, 0, radius, radius, 0, Math.PI * 2, false, 0);
    const points = curve.getPoints(240).map((p) => new THREE.Vector3(p.x, 0, p.y));
    this.scene.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({ color: 0x5b78c8, transparent: true, opacity: 0.28 }),
    ));
  }

  /** แถบดาวเคราะห์น้อยระหว่างดาวอังคารกับพฤหัส */
  private buildAsteroidBelt() {
    const positions: number[] = [];
    for (let i = 0; i < 900; i++) {
      const r = 18 + Math.random() * 3;
      const angle = Math.random() * Math.PI * 2;
      positions.push(Math.cos(angle) * r, (Math.random() - 0.5) * 0.7, Math.sin(angle) * r);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    this.scene.add(new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ color: 0x9a8a76, size: 0.055, transparent: true, opacity: 0.7 }),
    ));
  }

  /** ดาวตก (shooting stars) — เส้นแสงพาดผ่านฉากแล้วหายไป ซ้ำ循環 */
  private buildShootingStars() {
    for (let i = 0; i < 5; i++) {
      const geometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -3 - Math.random() * 4),
      ]);
      const line = new THREE.Line(
        geometry,
        new THREE.LineBasicMaterial({ color: 0xcfe4ff, transparent: true, opacity: 0 }),
      );
      line.userData = {
        delay: Math.random() * 8,
        duration: 1.2 + Math.random(),
        radius: 45 + Math.random() * 60,
        angle: Math.random() * Math.PI * 2,
        height: 10 + Math.random() * 40,
      };
      this.scene.add(line);
      this.shootingStars.push(line);
    }
  }

  private updateShootingStars(time: number) {
    for (const star of this.shootingStars) {
      const d = star.userData;
      const cycle = (time + d.delay) % (d.duration + 6);
      if (cycle > d.duration) {
        (star.material as THREE.LineBasicMaterial).opacity = 0;
        continue;
      }
      const t = cycle / d.duration;
      (star.material as THREE.LineBasicMaterial).opacity = Math.sin(t * Math.PI) * 0.9;
      const a = d.angle + t * 0.5;
      star.position.set(Math.cos(a) * d.radius, d.height - t * 18, Math.sin(a) * d.radius);
      star.rotation.set(0.3, -a, 0.5);
    }
  }

  /** คลิกดาวเพื่อบินเข้าใกล้ / คลิกที่ว่างเพื่อกลับ */
  private handlePointerDown = (event: PointerEvent) => {
    const { clientX: downX, clientY: downY } = event;
    const onUp = (up: PointerEvent) => {
      this.renderer.domElement.removeEventListener('pointerup', onUp);
      if (Math.hypot(up.clientX - downX, up.clientY - downY) > 5) return; // กำลังลากหมุน
      this.pointer.x = (up.clientX / innerWidth) * 2 - 1;
      this.pointer.y = -(up.clientY / innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.planets.map((p) => p.mesh));
      if (hits.length) {
        this.focusOn(this.planets.find((p) => p.mesh === hits[0].object)!);
      } else {
        this.clearFocus();
      }
    };
    this.renderer.domElement.addEventListener('pointerup', onUp);
  };

  /** กล้องบินเข้าใกล้ดาว (ตามดาวที่กำลังโคจรต่อไปเรื่อย ๆ) */
  focusOn(target: OrbitingPlanet) {
    this.focused = target;
    this.onSelect(target.data);
    const distance = Math.max(target.data.radius * 4.5, 3.2);
    const p = target.group.position;
    this.cameraAnim = {
      t: 0,
      from: this.camera.position.clone(),
      to: new THREE.Vector3(p.x, p.y + distance * 0.55, p.z + distance),
      focus: true,
    };
  }

  /** เลือกดาวตามชื่อ (ใช้กับปุ่ม "พาไปดาวต่อไป") */
  focusByName(name: string) {
    const target = this.planets.find((p) => p.data.name === name);
    if (target) this.focusOn(target);
  }

  /** กลับสู่มุมมองทั้งระบบ */
  clearFocus() {
    this.focused = null;
    this.camera.userData.follow = null;
    this.onClear();
    this.cameraAnim = {
      t: 0,
      from: this.camera.position.clone(),
      to: OVERVIEW_POSITION.clone(),
      focus: false,
    };
  }

  reset() {
    this.setPlaying(true);
    this.setSpeed(1);
    this.clearFocus();
  }

  setPlaying(value: boolean) { this.playing = value; }
  setSpeed(value: number) { this.speed = value; }

  private handleResize = () => {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.labelRenderer.setSize(width, height);
    this.composer.setSize(width, height);
  };

  private animate = () => {
    this.frameId = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.05);

    if (this.playing) {
      for (const p of this.planets) {
        p.angle += dt * p.data.speed * 0.11 * this.speed;
        p.group.position.set(Math.cos(p.angle) * p.data.orbit, 0, Math.sin(p.angle) * p.data.orbit);
        p.mesh.rotation.y += dt * 0.25;
        const moon = p.group.userData.moon as THREE.Mesh | null;
        if (moon) {
          const a = p.angle * 6;
          moon.position.set(Math.cos(a) * p.data.radius * 2, Math.sin(a * 0.5) * 0.1, Math.sin(a) * p.data.radius * 2);
        }
      }
      if (this.corona) {
        (this.corona.material as THREE.MeshBasicMaterial).opacity = 0.18 + Math.sin(this.clock.elapsedTime * 2) * 0.04;
      }
      this.updateShootingStars(this.clock.elapsedTime);
    }

    if (this.cameraAnim) {
      this.cameraAnim.t = Math.min(1, this.cameraAnim.t + dt / 3.2);
      const t = 1 - Math.pow(1 - this.cameraAnim.t, 3);
      if (this.cameraAnim.focus && this.focused) {
        const distance = Math.max(this.focused.data.radius * 4.5, 3.2);
        const p = this.focused.group.position;
        this.cameraAnim.to.set(p.x, p.y + distance * 0.55, p.z + distance);
      }
      this.camera.position.lerpVectors(this.cameraAnim.from, this.cameraAnim.to, t);
      const target = this.cameraAnim.focus && this.focused ? this.focused.group.position : new THREE.Vector3();
      this.controls.target.lerp(target, t * 0.25);
      if (this.cameraAnim.t >= 1) {
        if (this.cameraAnim.focus && this.focused) {
          this.camera.userData.follow = this.focused;
        }
        this.cameraAnim = null;
      }
    } else if (this.camera.userData.follow) {
      const p = (this.camera.userData.follow as OrbitingPlanet).group.position;
      const distance = Math.max((this.camera.userData.follow as OrbitingPlanet).data.radius * 4.5, 3.2);
      this.camera.position.lerp(new THREE.Vector3(p.x, p.y + distance * 0.55, p.z + distance), 0.06);
      this.controls.target.lerp(p, 0.12);
    }

    this.controls.update();
    this.composer.render();
    this.labelRenderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.controls.dispose();
    this.composer.dispose();
    this.renderer.dispose();
    this.container.removeChild(this.renderer.domElement);
    this.container.removeChild(this.labelRenderer.domElement);
  }
}
