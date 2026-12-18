import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface Ambient3DOrbProps {
  mode?: 'hero' | 'breathe';
  breathProgress?: number; // 0..1 expansion factor for breathe mode
  breathActive?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function buildGeodesicSphere(rings = 14, segments = 22): { vertices: Vec3[]; edges: [number, number][] } {
  const vertices: Vec3[] = [];
  const edges: [number, number][] = [];

  for (let r = 0; r <= rings; r++) {
    const phi = (Math.PI * r) / rings;
    for (let s = 0; s < segments; s++) {
      const theta = (2 * Math.PI * s) / segments;
      vertices.push({
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.cos(phi),
        z: Math.sin(phi) * Math.sin(theta),
      });
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segments; s++) {
      const curr = r * segments + s;
      const nextSeg = r * segments + ((s + 1) % segments);
      const below = (r + 1) * segments + s;
      const belowDiag = (r + 1) * segments + ((s + 1) % segments);
      edges.push([curr, nextSeg]);
      edges.push([curr, below]);
      if (r % 2 === 0) edges.push([curr, belowDiag]);
    }
  }

  return { vertices, edges };
}

export function Ambient3DOrb({
  mode = 'hero',
  breathProgress = 0.5,
  breathActive = false,
  className = '',
  style,
}: Ambient3DOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useApp();
  const breathRef = useRef(breathProgress);
  const activeRef = useRef(breathActive);

  breathRef.current = breathProgress;
  activeRef.current = breathActive;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const { vertices, edges } = buildGeodesicSphere(mode === 'hero' ? 12 : 10, mode === 'hero' ? 20 : 18);

    // 3D ambient floating particles around the orb
    const particles = Array.from({ length: mode === 'hero' ? 42 : 24 }, (_, i) => {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 1.28 + (i % 5) * 0.14;
      const y = ((i % 7) - 3) * 0.34;
      return {
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        size: 1.5 + (i % 3) * 0.9,
        speed: 0.25 + (i % 4) * 0.08,
        phase: i * 0.7,
      };
    });

    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.7;
      targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.7;
    };

    if (!reducedMotion && mode === 'hero') {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    let animId = 0;
    let startTime = performance.now();
    let smoothScale = 1;

    const renderFrame = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth || 320;
      const height = canvas.clientHeight || 320;
      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const t = reducedMotion ? 0 : (now - startTime) * 0.001;
      pointerX += (targetX - pointerX) * 0.05;
      pointerY += (targetY - pointerY) * 0.05;

      const isDark = theme === 'dark';
      const primaryRgb = isDark ? '99, 170, 149' : '59, 122, 104';
      const warmRgb = isDark ? '228, 159, 115' : '212, 137, 90';

      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * (mode === 'hero' ? 0.29 : 0.31);

      const desiredScale =
        mode === 'breathe'
          ? activeRef.current
            ? 0.76 + breathRef.current * 0.42
            : 0.9
          : 1 + Math.sin(t * 0.9) * 0.045;
      smoothScale += (desiredScale - smoothScale) * 0.08;

      // Soft inner core glow
      const glow = ctx.createRadialGradient(cx, cy, baseRadius * 0.1, cx, cy, baseRadius * 1.65 * smoothScale);
      glow.addColorStop(0, `rgba(${warmRgb}, ${isDark ? 0.24 : 0.28})`);
      glow.addColorStop(0.5, `rgba(${primaryRgb}, ${isDark ? 0.16 : 0.18})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, baseRadius * 1.65 * smoothScale, 0, Math.PI * 2);
      ctx.fill();

      const rotY = t * (mode === 'hero' ? 0.24 : 0.32) + pointerX;
      const rotX = Math.sin(t * 0.35) * 0.24 + 0.32 + pointerY;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const project = (v: Vec3, scaleMult = 1): { x: number; y: number; z: number } => {
        // Gentle organic vertex ripple
        const ripple =
          mode === 'hero'
            ? 1 + 0.06 * Math.sin(v.y * 4 + t * 1.4) * Math.cos(v.x * 3 - t * 1.1)
            : 1 + 0.03 * Math.sin(v.y * 3 + t * 1.2);

        const vx = v.x * ripple * scaleMult;
        const vy = v.y * ripple * scaleMult;
        const vz = v.z * ripple * scaleMult;

        // Rotate Y then X
        const x1 = vx * cosY - vz * sinY;
        const z1 = vx * sinY + vz * cosY;
        const y2 = vy * cosX - z1 * sinX;
        const z2 = vy * sinX + z1 * cosX;

        const fov = 3.2;
        const persp = fov / (fov - z2);
        return {
          x: cx + x1 * baseRadius * smoothScale * persp,
          y: cy + y2 * baseRadius * smoothScale * persp,
          z: z2,
        };
      };

      const projected = vertices.map((v) => project(v));

      // Translucent 3D liquid/lotus inner core layers
      const coreGrad = ctx.createRadialGradient(
        cx - baseRadius * 0.22 * smoothScale,
        cy - baseRadius * 0.22 * smoothScale,
        baseRadius * 0.08,
        cx,
        cy,
        baseRadius * smoothScale * 1.05
      );
      coreGrad.addColorStop(0, `rgba(${warmRgb}, ${isDark ? 0.34 : 0.4})`);
      coreGrad.addColorStop(0.55, `rgba(${primaryRgb}, ${isDark ? 0.24 : 0.26})`);
      coreGrad.addColorStop(1, `rgba(${primaryRgb}, 0.04)`);
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const ang = (i / 48) * Math.PI * 2;
        const lobe = 1 + 0.065 * Math.sin(ang * 5 + t * 1.3) * Math.cos(ang * 2 - t * 0.8);
        const px = cx + Math.cos(ang) * baseRadius * smoothScale * lobe;
        const py = cy + Math.sin(ang) * baseRadius * smoothScale * lobe;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // Draw 3D wireframe edges sorted subtly by depth opacity
      ctx.lineWidth = mode === 'hero' ? 1.05 : 1.25;
      for (const [a, b] of edges) {
        const pa = projected[a];
        const pb = projected[b];
        const avgZ = (pa.z + pb.z) * 0.5;
        const alpha = Math.max(0.06, Math.min(0.55, (avgZ + 1.1) * 0.24));
        ctx.strokeStyle =
          avgZ > 0.25 ? `rgba(${warmRgb}, ${alpha * 0.85})` : `rgba(${primaryRgb}, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      // Draw depth-sorted 3D floating particles
      const projectedParticles = particles
        .map((p) => {
          const angle = t * p.speed + p.phase;
          const rotated: Vec3 = {
            x: p.x * Math.cos(angle * 0.3) - p.z * Math.sin(angle * 0.3),
            y: p.y + Math.sin(t * 1.1 + p.phase) * 0.12,
            z: p.x * Math.sin(angle * 0.3) + p.z * Math.cos(angle * 0.3),
          };
          const proj = project(rotated, 1.02);
          return { ...proj, size: p.size, isWarm: p.phase % 2 > 1 };
        })
        .sort((a, b) => a.z - b.z);

      for (const pt of projectedParticles) {
        const alpha = Math.max(0.15, Math.min(0.85, (pt.z + 1.5) * 0.3));
        ctx.fillStyle = pt.isWarm ? `rgba(${warmRgb}, ${alpha})` : `rgba(${primaryRgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * Math.max(0.7, (pt.z + 2.2) * 0.42), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      if (!reducedMotion) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [theme, mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
}
