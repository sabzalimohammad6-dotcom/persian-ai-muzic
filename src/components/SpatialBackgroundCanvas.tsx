import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PageId } from '../types';

interface SpatialBackgroundCanvasProps {
  page: PageId;
  isPlaying: boolean;
}

export function SpatialBackgroundCanvas({ page, isPlaying }: SpatialBackgroundCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer | null = null;
    let animId = 0;

    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0f0d0c, page === 'home' ? 0.055 : 0.06);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 10);

    let headphonesGroup: THREE.Group | null = null;
    let particles: THREE.Points | null = null;

    if (page === 'home') {
      const ambient = new THREE.AmbientLight(0xf8bc63, 0.65);
      scene.add(ambient);

      const pLight1 = new THREE.PointLight(0xfd5835, 4.2, 35);
      pLight1.position.set(6, 4, 6);
      scene.add(pLight1);

      const pLight2 = new THREE.PointLight(0x3cddc7, 3.8, 35);
      pLight2.position.set(-6, -2, 6);
      scene.add(pLight2);

      const rimLight = new THREE.DirectionalLight(0xf8bc63, 1.4);
      rimLight.position.set(0, 6, -4);
      scene.add(rimLight);

      headphonesGroup = new THREE.Group();
      const matteDarkMat = new THREE.MeshStandardMaterial({
        color: 0x1f1b19,
        metalness: 0.72,
        roughness: 0.28,
      });
      const titaniumMat = new THREE.MeshStandardMaterial({
        color: 0xceb49a,
        metalness: 0.92,
        roughness: 0.16,
      });
      const cushionMat = new THREE.MeshStandardMaterial({
        color: 0x120f0e,
        metalness: 0.25,
        roughness: 0.65,
      });
      const cyanGlowMat = new THREE.MeshStandardMaterial({
        color: 0x3cddc7,
        emissive: 0x3cddc7,
        emissiveIntensity: 0.85,
        metalness: 0.8,
        roughness: 0.15,
      });
      const violetGlowMat = new THREE.MeshStandardMaterial({
        color: 0xf8bc63,
        emissive: 0xfd5835,
        emissiveIntensity: 0.85,
        metalness: 0.8,
        roughness: 0.15,
      });

      const bandGeo = new THREE.TorusGeometry(1.55, 0.14, 24, 64, Math.PI * 1.06);
      const band = new THREE.Mesh(bandGeo, matteDarkMat);
      band.rotation.z = -Math.PI * 0.03;
      band.position.y = 0.25;
      headphonesGroup.add(band);

      const innerBandGeo = new THREE.TorusGeometry(1.43, 0.075, 16, 56, Math.PI * 0.9);
      const innerBand = new THREE.Mesh(innerBandGeo, cushionMat);
      innerBand.rotation.z = Math.PI * 0.05;
      innerBand.position.y = 0.25;
      headphonesGroup.add(innerBand);

      const createEarSide = (side: -1 | 1) => {
        const sideGroup = new THREE.Group();
        const sliderGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.68, 20);
        const slider = new THREE.Mesh(sliderGeo, titaniumMat);
        slider.position.set(side * 1.56, 0.02, 0);
        slider.rotation.z = side * -0.08;
        sideGroup.add(slider);

        const cupGroup = new THREE.Group();
        cupGroup.position.set(side * 1.52, -0.58, 0);
        cupGroup.rotation.z = side * 0.16;

        const shellGeo = new THREE.CylinderGeometry(0.68, 0.62, 0.34, 48);
        const shell = new THREE.Mesh(shellGeo, matteDarkMat);
        shell.rotation.z = Math.PI / 2;
        cupGroup.add(shell);

        const capGeo = new THREE.CylinderGeometry(0.46, 0.56, 0.14, 48);
        const cap = new THREE.Mesh(capGeo, titaniumMat);
        cap.rotation.z = Math.PI / 2;
        cap.position.x = side * 0.18;
        cupGroup.add(cap);

        const haloGeo = new THREE.TorusGeometry(0.56, 0.032, 16, 64);
        const halo = new THREE.Mesh(haloGeo, side < 0 ? cyanGlowMat : violetGlowMat);
        halo.rotation.y = Math.PI / 2;
        halo.position.x = side * 0.19;
        cupGroup.add(halo);

        const padGeo = new THREE.TorusGeometry(0.56, 0.18, 20, 48);
        const pad = new THREE.Mesh(padGeo, cushionMat);
        pad.rotation.y = Math.PI / 2;
        pad.position.x = -side * 0.18;
        cupGroup.add(pad);

        sideGroup.add(cupGroup);
        return sideGroup;
      };

      headphonesGroup.add(createEarSide(-1));
      headphonesGroup.add(createEarSide(1));
      headphonesGroup.scale.set(0.68, 0.68, 0.68);
      headphonesGroup.position.set(0, 1.85, 1.4);
      headphonesGroup.rotation.set(0.16, -0.45, 0.06);
      scene.add(headphonesGroup);
    }

    const waveConfigs =
      page === 'home'
        ? [
            { color: 0x3cddc7, y: 2.0, z: -1.5, amp: 0.85, freq: 1.25, speed: 1.5, opacity: 0.62 },
            { color: 0x3cddc7, y: 1.85, z: -1.8, amp: 0.78, freq: 1.25, speed: 1.5, opacity: 0.35 },
            { color: 0xfd5835, y: 0.2, z: -3.2, amp: 1.15, freq: 0.95, speed: 1.15, opacity: 0.58 },
            { color: 0xb52603, y: 0.0, z: -3.6, amp: 1.05, freq: 0.95, speed: 1.15, opacity: 0.38 },
            { color: 0xf8bc63, y: -1.8, z: -5.0, amp: 0.8, freq: 1.45, speed: 1.85, opacity: 0.5 },
          ]
        : page === 'player'
          ? [
              { color: 0x3cddc7, y: 1.4, z: -2.0, amp: 0.75, freq: 1.2, speed: 1.4, opacity: 0.52 },
              { color: 0xfd5835, y: 0.0, z: -3.5, amp: 1.0, freq: 0.95, speed: 1.1, opacity: 0.48 },
              { color: 0xf8bc63, y: -1.5, z: -5.0, amp: 0.7, freq: 1.4, speed: 1.6, opacity: 0.42 },
            ]
          : [
              { color: 0x3cddc7, y: 1.6, z: -2.0, amp: 0.7, freq: 1.2, speed: 1.3, opacity: 0.45 },
              { color: 0xfd5835, y: 0.0, z: -3.5, amp: 0.9, freq: 0.95, speed: 1.0, opacity: 0.42 },
              { color: 0xf8bc63, y: -1.6, z: -5.0, amp: 0.65, freq: 1.4, speed: 1.5, opacity: 0.38 },
            ];

    const pts = page === 'home' ? 110 : 100;
    const waves = waveConfigs.map((cfg) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts * 3), 3));
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color: cfg.color, transparent: true, opacity: cfg.opacity })
      );
      line.position.set(0, cfg.y, cfg.z);
      scene.add(line);
      return { geo, cfg };
    });

    if (page === 'home' || page === 'player') {
      const pCount = page === 'home' ? 420 : 260;
      const pGeo = new THREE.BufferGeometry();
      const pArr = new Float32Array(pCount * 3);
      for (let i = 0; i < pCount * 3; i += 3) {
        pArr[i] = (Math.random() - 0.5) * 26;
        pArr[i + 1] = (Math.random() - 0.5) * 18;
        pArr[i + 2] = (Math.random() - 0.5) * 16 - 2;
      }
      pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
      particles = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({ color: 0xf8bc63, size: 0.065, transparent: true, opacity: 0.58 })
      );
      scene.add(particles);
    }

    const handleResize = () => {
      if (!renderer) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(animId);
    };

    window.addEventListener('resize', handleResize);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    const clock = new THREE.Clock();

    const drawFrame = (t: number) => {
      const scrollRatio =
        window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight);
      const speedMult = page === 'player' ? (isPlayingRef.current ? 1 : 0.25) : 1;

      if (page === 'home') {
        camera.position.y = -scrollRatio * 1.4;
      }

      if (headphonesGroup) {
        const targetHeadphoneY = camera.position.y + 1.85 - scrollRatio * 3.7;
        headphonesGroup.position.y += (targetHeadphoneY - headphonesGroup.position.y) * 0.12;
        headphonesGroup.rotation.y = -0.45 + t * 0.42 + scrollRatio * 1.8;
        headphonesGroup.rotation.x = 0.16 + Math.sin(t * 0.65) * 0.08;
        headphonesGroup.rotation.z = Math.cos(t * 0.5) * 0.06;
      }

      waves.forEach(({ geo, cfg }) => {
        const attr = geo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < pts; i++) {
          const x = (i / pts - 0.5) * 22;
          const scrollShift = page === 'home' ? scrollRatio * 4 : 0;
          const y =
            Math.sin(x * cfg.freq + t * cfg.speed * speedMult + scrollShift) *
            cfg.amp *
            Math.cos(x * 0.25);
          const z = Math.cos(x * 0.8 - t * 0.85 * speedMult) * 0.55;
          attr.setXYZ(i, x, y, z);
        }
        attr.needsUpdate = true;
      });

      if (particles) {
        particles.rotation.y = t * 0.015;
      }

      renderer?.render(scene, camera);
    };

    if (prefersReduced) {
      drawFrame(0);
    } else {
      const animate = () => {
        animId = requestAnimationFrame(animate);
        drawFrame(clock.getElapsedTime());
      };
      animate();
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      renderer?.dispose();
    };
  }, [page]);

  return (
    <canvas
      ref={canvasRef}
      id="bg-3d-waveform-canvas"
      className="fixed inset-0 w-full h-full z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
