'use client';

import React, { useEffect, useRef } from 'react';

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Edge {
  a: number;
  b: number;
}

interface Pulse {
  from: number;
  to: number;
  progress: number;
  speed: number;
  color: 'primary' | 'secondary';
  hopsLeft: number;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  speedZ: number;
  size: number;
  color: 'primary' | 'secondary' | 'neutral';
  phase: number;
}

interface Hero3DBackgroundProps {
  /** Subtle intensity preset: 'hero' for landing page, 'projector' for lecture hall */
  variant?: 'hero' | 'projector';
  className?: string;
}

const COLORS = {
  primary: '34, 245, 122', // #22F57A
  secondary: '243, 239, 247', // #F3EFF7 ice-white
  neutral: '172, 170, 177', // #ACAAB1
  edge: '95, 93, 100', // #5F5D64
};

/**
 * Builds an icosahedron + inner dual-ring 3D graph so BFS pulses can traverse
 * both outer geodesic edges and inner core connections.
 */
function createAlgorithmicGraph(): { nodes: Vec3[]; edges: Edge[]; adj: number[][] } {
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawOuter: Vec3[] = [
    { x: -1, y: phi, z: 0 },
    { x: 1, y: phi, z: 0 },
    { x: -1, y: -phi, z: 0 },
    { x: 1, y: -phi, z: 0 },
    { x: 0, y: -1, z: phi },
    { x: 0, y: 1, z: phi },
    { x: 0, y: -1, z: -phi },
    { x: 0, y: 1, z: -phi },
    { x: phi, y: 0, z: -1 },
    { x: phi, y: 0, z: 1 },
    { x: -phi, y: 0, z: -1 },
    { x: -phi, y: 0, z: 1 },
  ];

  const normalize = (v: Vec3, radius: number): Vec3 => {
    const len = Math.hypot(v.x, v.y, v.z) || 1;
    return {
      x: (v.x / len) * radius,
      y: (v.y / len) * radius,
      z: (v.z / len) * radius,
    };
  };

  const outerNodes = rawOuter.map((v) => normalize(v, 1));
  const innerNodes = rawOuter.slice(0, 6).map((v) => normalize(v, 0.52));
  const nodes = [...outerNodes, ...innerNodes];

  const edges: Edge[] = [];
  const edgeSet = new Set<string>();
  const addEdge = (a: number, b: number) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (!edgeSet.has(key)) {
      edgeSet.add(key);
      edges.push({ a, b });
    }
  };

  // Connect icosahedron outer neighbors (distance ~ 1.051 on unit sphere)
  for (let i = 0; i < outerNodes.length; i++) {
    for (let j = i + 1; j < outerNodes.length; j++) {
      const d = Math.hypot(
        outerNodes[i].x - outerNodes[j].x,
        outerNodes[i].y - outerNodes[j].y,
        outerNodes[i].z - outerNodes[j].z,
      );
      if (d < 1.15) {
        addEdge(i, j);
      }
    }
  }

  // Connect inner core nodes to each other and to nearest outer nodes
  for (let i = 0; i < innerNodes.length; i++) {
    const innerIdx = outerNodes.length + i;
    addEdge(innerIdx, i);
    const nextInner = outerNodes.length + ((i + 1) % innerNodes.length);
    addEdge(innerIdx, nextInner);
  }

  const adj: number[][] = Array.from({ length: nodes.length }, () => []);
  for (const e of edges) {
    adj[e.a].push(e.b);
    adj[e.b].push(e.a);
  }

  return { nodes, edges, adj };
}

function rotatePoint(p: Vec3, rx: number, ry: number): Vec3 {
  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function Hero3DBackground({
  variant = 'hero',
  className = '',
}: Hero3DBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const { nodes, edges, adj } = createAlgorithmicGraph();
    const nodeGlow = new Float32Array(nodes.length);

    // Deterministic-feel ambient 3D particles
    const particleCount = variant === 'projector' ? 38 : 48;
    const particles: Particle[] = Array.from(
      { length: particleCount },
      (_, i) => ({
        x: ((i * 73) % 200) / 100 - 1,
        y: ((i * 137) % 200) / 100 - 1,
        z: ((i * 53) % 100) / 100,
        speedZ: 0.0008 + ((i * 17) % 10) * 0.00012,
        size: 1 + (i % 3) * 0.55,
        color:
          i % 5 === 0 ? 'primary' : i % 5 === 2 ? 'secondary' : 'neutral',
        phase: i * 0.7,
      }),
    );

    const pulses: Pulse[] = [];
    const spawnPulse = (startNode?: number, color?: 'primary' | 'secondary', hops = 3) => {
      if (pulses.length > 14) return;
      const from =
        startNode ?? Math.floor(Math.random() * nodes.length);
      const neighbors = adj[from];
      if (!neighbors || neighbors.length === 0) return;
      const to = neighbors[Math.floor(Math.random() * neighbors.length)];
      pulses.push({
        from,
        to,
        progress: 0,
        speed: 0.016 + Math.random() * 0.012,
        color: color ?? (Math.random() > 0.42 ? 'primary' : 'secondary'),
        hopsLeft: hops,
      });
      nodeGlow[from] = Math.max(nodeGlow[from], 0.9);
    };

    // Seed initial pulses
    spawnPulse(0, 'primary', 3);
    spawnPulse(5, 'secondary', 3);

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerX = nx;
      pointerY = ny;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let isVisible = true;
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(canvas);

    let rafId = 0;
    let angleY = 0.45;
    let angleX = 0.28;
    let frameCount = 0;

    const drawPerspectiveFloor = (t: number) => {
      const horizonY = height * 0.62;
      const floorBottom = height;
      const centerX = width * 0.5 + smoothPointerX * 28;
      const numLines = 14;

      ctx.save();
      ctx.lineWidth = 1;

      // Vertical receding lines
      for (let i = -numLines; i <= numLines; i++) {
        const ratio = i / numLines;
        const topX = centerX + ratio * width * 0.16;
        const bottomX = centerX + ratio * width * 1.15;
        const alpha = Math.max(0, 0.12 - Math.abs(ratio) * 0.09);

        const grad = ctx.createLinearGradient(topX, horizonY, bottomX, floorBottom);
        grad.addColorStop(0, `rgba(${COLORS.edge}, 0)`);
        grad.addColorStop(0.35, `rgba(${COLORS.edge}, ${alpha})`);
        grad.addColorStop(1, `rgba(${COLORS.secondary}, ${alpha * 0.55})`);

        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(topX, horizonY);
        ctx.lineTo(bottomX, floorBottom);
        ctx.stroke();
      }

      // Horizontal scrolling depth lines
      const rows = 7;
      const scroll = (t * 0.18) % 1;
      for (let r = 0; r < rows; r++) {
        const raw = (r + scroll) / rows;
        const eased = raw * raw; // Perspective foreshortening
        const y = horizonY + eased * (floorBottom - horizonY);
        const alpha = Math.sin(raw * Math.PI) * 0.11;
        if (alpha <= 0.005) continue;

        const grad = ctx.createLinearGradient(0, y, width, y);
        grad.addColorStop(0, 'rgba(34, 245, 122, 0)');
        grad.addColorStop(0.5, `rgba(${COLORS.primary}, ${alpha})`);
        grad.addColorStop(1, 'rgba(139, 92, 246, 0)');

        ctx.strokeStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const renderFrame = (timeMs: number) => {
      const t = timeMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      if (width === 0 || height === 0) return;

      smoothPointerX += (pointerX - smoothPointerX) * 0.04;
      smoothPointerY += (pointerY - smoothPointerY) * 0.04;

      if (!reducedMotion) {
        angleY += 0.0024 + smoothPointerX * 0.0018;
        angleX = 0.26 + Math.sin(t * 0.35) * 0.12 + smoothPointerY * 0.14;
      }

      // 1. Subtle 3D perspective floor grid
      drawPerspectiveFloor(reducedMotion ? 0 : t);

      // 2. Ambient 3D depth particles
      const fov = Math.min(width, height) * 0.9;
      for (const p of particles) {
        if (!reducedMotion) {
          p.z -= p.speedZ;
          if (p.z <= 0.05) p.z = 1;
        }
        const scale = 0.35 / (p.z + 0.18);
        const px =
          width * 0.5 +
          (p.x * width * 0.45 - smoothPointerX * 35) * scale;
        const py =
          height * 0.48 +
          (p.y * height * 0.4 - smoothPointerY * 25) * scale;

        if (px < -10 || px > width + 10 || py < -10 || py > height + 10) {
          continue;
        }

        const twinkle = reducedMotion
          ? 0.75
          : 0.55 + 0.45 * Math.sin(t * 1.8 + p.phase);
        const alpha = Math.min(0.45, (1 - p.z) * 0.4 * twinkle);
        const radius = Math.max(0.6, p.size * scale * 0.85);

        ctx.fillStyle = `rgba(${COLORS[p.color]}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. 3D Algorithmic Graph (positioned gracefully on the right on desktop, centered on mobile/projector)
      const isDesktop = width >= 1024;
      const graphCenterX =
        variant === 'projector'
          ? width * 0.5
          : isDesktop
            ? width * 0.72
            : width * 0.5;
      const graphCenterY =
        variant === 'projector' ? height * 0.5 : height * 0.48;
      const graphScale = Math.min(width, height) * (isDesktop ? 0.29 : 0.31);

      const projected = nodes.map((n) => {
        const r = rotatePoint(n, angleX, angleY);
        const dist = 3.2 - r.z;
        const perspective = fov / (dist * 240);
        return {
          x: graphCenterX + r.x * graphScale * perspective,
          y: graphCenterY + r.y * graphScale * perspective,
          z: r.z,
          perspective,
        };
      });

      const baseOpacity = variant === 'projector' ? 0.75 : 1;

      // Sort edges back-to-front by average Z
      const sortedEdges = edges
        .map((e) => ({
          ...e,
          avgZ: (projected[e.a].z + projected[e.b].z) * 0.5,
        }))
        .sort((u, v) => u.avgZ - v.avgZ);

      for (const e of sortedEdges) {
        const pa = projected[e.a];
        const pb = projected[e.b];
        const depthNorm = Math.max(0, Math.min(1, (e.avgZ + 1) * 0.5));
        const alpha = (0.07 + depthNorm * 0.22) * baseOpacity;
        const isInner = e.a >= 12 || e.b >= 12;

        ctx.strokeStyle = isInner
          ? `rgba(${COLORS.secondary}, ${alpha * 1.15})`
          : `rgba(${COLORS.edge}, ${alpha * 1.35})`;
        ctx.lineWidth = 0.8 + depthNorm * 0.7;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }

      // Update & render BFS pulses along 3D edges
      if (!reducedMotion) {
        frameCount++;
        if (frameCount % 55 === 0) {
          spawnPulse();
        }
      }

      for (let i = pulses.length - 1; i >= 0; i--) {
        const pulse = pulses[i];
        if (!reducedMotion) {
          pulse.progress += pulse.speed;
        }

        const pa = projected[pulse.from];
        const pb = projected[pulse.to];
        const px = pa.x + (pb.x - pa.x) * pulse.progress;
        const py = pa.y + (pb.y - pa.y) * pulse.progress;

        // Glowing trail along the edge
        const trailStart = Math.max(0, pulse.progress - 0.28);
        const tx = pa.x + (pb.x - pa.x) * trailStart;
        const ty = pa.y + (pb.y - pa.y) * trailStart;
        const rgb = COLORS[pulse.color];

        const trailGrad = ctx.createLinearGradient(tx, ty, px, py);
        trailGrad.addColorStop(0, `rgba(${rgb}, 0)`);
        trailGrad.addColorStop(1, `rgba(${rgb}, ${0.8 * baseOpacity})`);

        ctx.strokeStyle = trailGrad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        // Pulse head
        const halo = ctx.createRadialGradient(px, py, 0, px, py, 10);
        halo.addColorStop(0, `rgba(${rgb}, ${0.9 * baseOpacity})`);
        halo.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();

        if (pulse.progress >= 1 && !reducedMotion) {
          nodeGlow[pulse.to] = 1;
          const nextHops = pulse.hopsLeft - 1;
          const arrivedNode = pulse.to;
          const nextColor = pulse.color;
          pulses.splice(i, 1);
          if (nextHops > 0) {
            spawnPulse(arrivedNode, nextColor, nextHops);
          }
        }
      }

      // Sort & render 3D nodes back-to-front
      const sortedNodes = projected
        .map((p, idx) => ({ ...p, idx }))
        .sort((a, b) => a.z - b.z);

      for (const n of sortedNodes) {
        if (!reducedMotion && nodeGlow[n.idx] > 0) {
          nodeGlow[n.idx] = Math.max(0, nodeGlow[n.idx] - 0.025);
        }

        const depthNorm = Math.max(0, Math.min(1, (n.z + 1) * 0.5));
        const glow = nodeGlow[n.idx];
        const isCore = n.idx >= 12;
        const rgb = isCore
          ? COLORS.secondary
          : n.idx % 2 === 0
            ? COLORS.primary
            : COLORS.secondary;

        const r = (1.8 + depthNorm * 2.1 + glow * 2.2) * n.perspective;
        const alpha = (0.22 + depthNorm * 0.5 + glow * 0.35) * baseOpacity;

        if (glow > 0.05 || depthNorm > 0.65) {
          const haloR = r * (3.2 + glow * 2.5);
          const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, haloR);
          grad.addColorStop(0, `rgba(${rgb}, ${alpha * 0.55})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(n.x, n.y, haloR, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${Math.min(0.95, alpha)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, Math.max(1.2, r), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reducedMotion) {
      renderFrame(0);
    } else {
      const loop = (now: number) => {
        if (isVisible && !document.hidden) {
          renderFrame(now);
        }
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
