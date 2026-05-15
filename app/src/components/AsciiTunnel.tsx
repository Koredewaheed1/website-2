import { useEffect, useRef } from 'react';

interface AsciiTunnelProps {
  isPhishing?: boolean;
}

export default function AsciiTunnel({ isPhishing = false }: AsciiTunnelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const timeRef = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const FOV = 400;
    const GRID_SIZE = 20;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2 + (mouseRef.current.x - w / 2) * 0.3;
      const cy = h / 2 + (mouseRef.current.y - h / 2) * 0.3;

      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, w, h);

      ctx.font = '14px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      timeRef.current += 0.015;
      const time = timeRef.current;

      for (let x = -12; x <= 12; x++) {
        for (let y = -10; y <= 10; y++) {
          const worldX = x * GRID_SIZE;
          const worldY = y * GRID_SIZE;

          const rotX = worldX * Math.cos(time * 0.1) - worldY * Math.sin(time * 0.1);
          const rotY = worldX * Math.sin(time * 0.1) + worldY * Math.cos(time * 0.1);

          const zDepth = FOV + Math.sin(rotX * 0.05 + time) * 50 + Math.cos(rotY * 0.05 + time) * 50;

          if (zDepth <= 0) continue;

          const scale = FOV / zDepth;
          const screenX = cx + rotX * scale;
          const screenY = cy + rotY * scale;

          if (screenX < -20 || screenX > w + 20 || screenY < -20 || screenY > h + 20) continue;

          const alpha = Math.max(0.08, 1 - (zDepth - 100) / FOV);
          const char = isPhishing ? 'X' : '.';

          if (isPhishing) {
            ctx.fillStyle = `rgba(255, 59, 48, ${alpha * 0.8})`;
          } else {
            ctx.fillStyle = `rgba(45, 98, 255, ${alpha * 0.7})`;
          }

          ctx.fillText(char, screenX, screenY);
        }
      }

      rafRef.current = requestAnimationFrame(render);
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, [isPhishing]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
