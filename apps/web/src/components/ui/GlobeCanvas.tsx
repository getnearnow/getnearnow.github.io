import { useEffect, useRef } from 'react';

interface City {
  name: string;
  lat: number;
  lng: number;
  highlight?: boolean;
}

// Factual geographic anchor points — tech / startup hubs across the globe.
const CITIES: City[] = [
  { name: 'Bengaluru', lat: 12.97, lng: 77.59, highlight: true },
  { name: 'Mumbai', lat: 19.07, lng: 72.87 },
  { name: 'Delhi', lat: 28.61, lng: 77.21 },
  { name: 'Hyderabad', lat: 17.38, lng: 78.49 },
  { name: 'Chennai', lat: 13.08, lng: 80.27 },
  { name: 'Pune', lat: 18.52, lng: 73.86 },
  { name: 'Singapore', lat: 1.35, lng: 103.82 },
  { name: 'San Francisco', lat: 37.77, lng: -122.42 },
  { name: 'New York', lat: 40.71, lng: -74.01 },
  { name: 'London', lat: 51.51, lng: -0.13 },
  { name: 'Berlin', lat: 52.52, lng: 13.40 },
  { name: 'Tokyo', lat: 35.68, lng: 139.69 },
  { name: 'Sydney', lat: -33.87, lng: 151.21 },
  { name: 'Dubai', lat: 25.20, lng: 55.27 },
  { name: 'São Paulo', lat: -23.55, lng: -46.63 },
  { name: 'Toronto', lat: 43.65, lng: -79.38 },
  { name: 'Seoul', lat: 37.57, lng: 126.98 },
  { name: 'Tel Aviv', lat: 32.08, lng: 34.78 },
];

type V3 = { x: number; y: number; z: number };

function latLngToXYZ(lat: number, lng: number, r: number): V3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return {
    x: -r * Math.sin(phi) * Math.cos(theta),
    y: r * Math.cos(phi),
    z: r * Math.sin(phi) * Math.sin(theta),
  };
}

function rotateY(p: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}
function rotateX(p: V3, a: number): V3 {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}

const GREEN = '74, 222, 128';
const AXIAL_TILT = (23.5 * Math.PI) / 180;
const REVOLUTION_SECONDS = 60;

export default function GlobeCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const _container = containerRef.current;
    const _canvas = canvasRef.current;
    if (!_container || !_canvas) return;
    const ctx2d = _canvas.getContext('2d');
    if (!ctx2d) return;
    const container: HTMLDivElement = _container;
    const canvas: HTMLCanvasElement = _canvas;
    const ctx: CanvasRenderingContext2D = ctx2d;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let width = 0;
    let height = 0;
    let isVisible = true;
    let isTabVisible = true;

    function resize() {
      const rect = container.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => { isVisible = entry.isIntersecting; },
      { rootMargin: '50px' }
    );
    io.observe(container);

    function onVisibilityChange() { isTabVisible = !document.hidden; }
    document.addEventListener('visibilitychange', onVisibilityChange);

    const startTime = performance.now();
    let raf = 0;

    function project(p: V3, cx: number, cy: number) {
      return { sx: cx + p.x, sy: cy + p.y, z: p.z };
    }

    function drawWireframe(cx: number, cy: number, r: number, rotY: number) {
      const STEP = 6;
      // Longitudes (meridians)
      const longitudes = 18;
      for (let i = 0; i < longitudes; i++) {
        const lng = (i / longitudes) * 360 - 180;
        ctx.beginPath();
        let started = false;
        for (let lat = -90; lat <= 90; lat += STEP) {
          let p = latLngToXYZ(lat, lng, r);
          p = rotateY(p, rotY);
          p = rotateX(p, AXIAL_TILT);
          const { sx, sy, z } = project(p, cx, cy);
          if (z > -r * 0.15) {
            if (!started) { ctx.moveTo(sx, sy); started = true; }
            else ctx.lineTo(sx, sy);
          } else if (started) {
            started = false;
          }
        }
        ctx.strokeStyle = `rgba(${GREEN}, 0.09)`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }

      // Latitudes (parallels) — skip poles (handled by meridians)
      const latitudes = 9;
      for (let i = 1; i < latitudes; i++) {
        const lat = (i / latitudes) * 180 - 90;
        ctx.beginPath();
        let started = false;
        for (let lng = -180; lng <= 180; lng += STEP) {
          let p = latLngToXYZ(lat, lng, r);
          p = rotateY(p, rotY);
          p = rotateX(p, AXIAL_TILT);
          const { sx, sy, z } = project(p, cx, cy);
          if (z > -r * 0.15) {
            if (!started) { ctx.moveTo(sx, sy); started = true; }
            else ctx.lineTo(sx, sy);
          } else if (started) {
            started = false;
          }
        }
        const fade = Math.abs(Math.cos((lat * Math.PI) / 180));
        ctx.strokeStyle = `rgba(${GREEN}, ${0.05 + fade * 0.06})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }

    function drawCities(cx: number, cy: number, r: number, rotY: number, elapsed: number) {
      for (const city of CITIES) {
        let p = latLngToXYZ(city.lat, city.lng, r);
        p = rotateY(p, rotY);
        p = rotateX(p, AXIAL_TILT);
        const { sx, sy, z } = project(p, cx, cy);
        if (z < -r * 0.05) continue;
        const depth = Math.max(0, z) / r;
        const alpha = 0.35 + depth * 0.55;

        if (city.highlight) {
          // Outer pulsing ring
          const pulse = (Math.sin(elapsed * 1.8) + 1) / 2;
          ctx.beginPath();
          ctx.arc(sx, sy, 4 + pulse * 10, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${GREEN}, ${0.4 * (1 - pulse)})`;
          ctx.lineWidth = 1;
          ctx.stroke();

          // Inner solid dot
          ctx.beginPath();
          ctx.arc(sx, sy, 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${GREEN}, ${Math.min(1, alpha + 0.2)})`;
          ctx.fill();

          // Halo around the highlight
          const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 22);
          glow.addColorStop(0, `rgba(${GREEN}, ${0.25 * alpha})`);
          glow.addColorStop(1, `rgba(${GREEN}, 0)`);
          ctx.fillStyle = glow;
          ctx.fillRect(sx - 22, sy - 22, 44, 44);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${GREEN}, ${alpha * 0.7})`;
          ctx.fill();
        }
      }
    }

    function drawArcs(cx: number, cy: number, r: number, rotY: number, elapsed: number) {
      // Cinematic connection arcs — Bengaluru → rotating partner city
      const bengaluru = CITIES.find((c) => c.highlight)!;
      const partners = CITIES.filter((c) => !c.highlight);
      const phase = (elapsed / 4) % partners.length; // a new arc every 4s
      const idx = Math.floor(phase);
      const localT = phase - idx; // 0 to 1 within current arc
      const partner = partners[idx];

      const a3 = latLngToXYZ(bengaluru.lat, bengaluru.lng, r);
      const b3 = latLngToXYZ(partner.lat, partner.lng, r);
      const mid: V3 = {
        x: (a3.x + b3.x) / 2,
        y: (a3.y + b3.y) / 2,
        z: (a3.z + b3.z) / 2,
      };
      const midMag = Math.sqrt(mid.x ** 2 + mid.y ** 2 + mid.z ** 2);
      const lift = r * 1.25 / midMag;
      const ctrl: V3 = { x: mid.x * lift, y: mid.y * lift, z: mid.z * lift };

      const samples = 48;
      let started = false;
      const visibleLen = Math.min(1, localT * 1.6); // draw progress
      const fadeStart = 0.65; // start fading out after this
      const fadeOut = localT > fadeStart ? 1 - (localT - fadeStart) / (1 - fadeStart) : 1;
      const baseAlpha = 0.55 * fadeOut;

      ctx.beginPath();
      for (let i = 0; i <= Math.floor(samples * visibleLen); i++) {
        const t = i / samples;
        const omt = 1 - t;
        // Quadratic bezier curve in 3D, then rotate
        let p: V3 = {
          x: omt * omt * a3.x + 2 * omt * t * ctrl.x + t * t * b3.x,
          y: omt * omt * a3.y + 2 * omt * t * ctrl.y + t * t * b3.y,
          z: omt * omt * a3.z + 2 * omt * t * ctrl.z + t * t * b3.z,
        };
        p = rotateY(p, rotY);
        p = rotateX(p, AXIAL_TILT);
        const { sx, sy, z } = project(p, cx, cy);
        // Don't draw arc when both endpoints are on far side
        if (z < -r * 0.5) { started = false; continue; }
        if (!started) { ctx.moveTo(sx, sy); started = true; }
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = `rgba(${GREEN}, ${baseAlpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function draw(now: number) {
      raf = requestAnimationFrame(draw);
      if (!isVisible || !isTabVisible) return;

      const elapsed = (now - startTime) / 1000;
      const t = prefersReducedMotion ? 0 : elapsed;
      const r = Math.min(width, height) * 0.4;
      const cx = width / 2;
      const cy = height / 2;
      const rotY = (t * Math.PI * 2) / REVOLUTION_SECONDS;

      ctx.clearRect(0, 0, width, height);

      // Outer ambient glow (radial)
      const ambient = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r * 1.7);
      ambient.addColorStop(0, `rgba(${GREEN}, 0.10)`);
      ambient.addColorStop(0.55, `rgba(${GREEN}, 0.03)`);
      ambient.addColorStop(1, `rgba(${GREEN}, 0)`);
      ctx.fillStyle = ambient;
      ctx.fillRect(0, 0, width, height);

      // Inner sphere darkening — faint depth on the disc
      const inner = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      inner.addColorStop(0, 'rgba(10, 10, 11, 0.0)');
      inner.addColorStop(0.85, 'rgba(10, 10, 11, 0.0)');
      inner.addColorStop(1, 'rgba(10, 10, 11, 0.5)');
      ctx.fillStyle = inner;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      drawWireframe(cx, cy, r, rotY);
      drawArcs(cx, cy, r, rotY, elapsed);
      drawCities(cx, cy, r, rotY, elapsed);

      // Silhouette ring
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${GREEN}, 0.14)`;
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  return (
    <div ref={containerRef} className="w-full h-full">
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
