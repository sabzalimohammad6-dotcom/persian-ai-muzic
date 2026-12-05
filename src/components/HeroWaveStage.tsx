import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HeroWaveStageProps {
  isPlaying: boolean;
  isEn: boolean;
}

export function HeroWaveStage({ isPlaying, isEn }: HeroWaveStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer | null = null;
    let animId = 0;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }

    const w = container.clientWidth || 560;
    const h = 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(0, 0.4, 7.2);
    camera.lookAt(0, 0, 0);

    const waveConfigs = [
      { color: 0x3cddc7, y: 0.25, z: 0.4, amp: 0.72, freq: 1.15, speed: 1.45, opacity: 0.92 },
      { color: 0xf8bc63, y: 0.0, z: 0.0, amp: 0.95, freq: 0.9, speed: 1.15, opacity: 0.85 },
      { color: 0xfd5835, y: -0.25, z: -0.4, amp: 0.65, freq: 1.35, speed: 1.65, opacity: 0.78 },
      { color: 0x3cddc7, y: 0.12, z: -0.8, amp: 0.48, freq: 1.6, speed: 1.9, opacity: 0.45 },
      { color: 0xf8bc63, y: -0.15, z: -1.1, amp: 0.52, freq: 0.75, speed: 0.95, opacity: 0.4 },
    ];

    const pts = 120;
    const waves = waveConfigs.map((cfg) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts * 3), 3));
      const mat = new THREE.LineBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const line = new THREE.Line(geo, mat);
      line.position.set(0, cfg.y, cfg.z);
      scene.add(line);
      return { geo, cfg };
    });

    const ringGeo = new THREE.TorusGeometry(1.55, 0.014, 16, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf8bc63,
      transparent: true,
      opacity: 0.28,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = 1.15;
    scene.add(ring);

    let mx = 0;
    let my = 0;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      my = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    const handleResize = () => {
      if (!renderer || !container) return;
      const nextW = container.clientWidth || 560;
      camera.aspect = nextW / h;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, h);
    };

    container.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    const renderWaveFrame = (t: number) => {
      const boost = isPlayingRef.current ? 1.35 : 1.0;

      waves.forEach(({ geo, cfg }, idx) => {
        const attr = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pts; i++) {
          const norm = i / (pts - 1);
          const x = (norm - 0.5) * 9.5;
          const envelope = Math.sin(norm * Math.PI);
          const y =
            Math.sin(x * cfg.freq + t * cfg.speed + idx * 0.6) * cfg.amp * envelope * boost;
          const z = Math.cos(x * 0.7 - t * 0.8 + idx) * 0.38 * envelope;
          attr.setXYZ(i, x, y, z);
        }
        attr.needsUpdate = true;
      });

      ring.rotation.z = t * 0.22;
      ring.rotation.y = Math.sin(t * 0.3) * 0.25;

      camera.position.x += (mx * 0.5 - camera.position.x) * 0.05;
      camera.position.y += (0.4 - my * 0.3 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer?.render(scene, camera);
    };

    if (prefersReduced) {
      renderWaveFrame(0.4);
    } else {
      const animate = () => {
        animId = requestAnimationFrame(animate);
        renderWaveFrame(clock.getElapsedTime());
      };
      animate();
    }

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer?.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="hero-wave-stage"
      className="glass-box rounded-xl overflow-hidden relative p-gutter-md flex flex-col justify-between min-h-[420px]"
    >
      <div className="flex items-center justify-between z-10">
        <span className="px-3 py-1 rounded-full bg-surface/80 border border-cyan-accent/40 text-cyan-accent font-label text-label-sm">
          {isEn ? '3D Audio Wave' : 'موج صوتی سه‌بعدی'}
        </span>
        <span className="font-mono text-mono-sm text-on-surface-variant">
          AI SPATIAL WAVE · 48kHz
        </span>
      </div>
      <canvas ref={canvasRef} id="hero-wave-canvas" className="w-full h-[320px] block" aria-hidden="true" />
      <div className="flex items-center justify-between z-10 pt-gutter-xs border-t border-outline-variant">
        <span className="font-label text-label-sm text-on-surface-variant">
          {isEn ? 'Live Harmonic Processing' : 'پردازش هارمونیک زنده'}
        </span>
        <span className="font-mono text-mono-sm text-soft-violet">STUDIO MASTER</span>
      </div>
    </div>
  );
}
