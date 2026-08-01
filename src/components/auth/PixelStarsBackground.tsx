import React, { useEffect, useRef } from 'react';

interface PixelStarsBackgroundProps {
  starCount?: number;
  speed?: number;
  className?: string;
}

export const PixelStarsBackground: React.FC<PixelStarsBackgroundProps> = ({
  starCount = 180,
  speed = 0.4,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Mouse parallax tracking
    let mouseX = width / 2;
    let mouseY = height / 2;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    // Visibility change handler for performance
    let isTabActive = true;
    const handleVisibilityChange = () => {
      isTabActive = !document.hidden;
      if (isTabActive) {
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 1. Digital Nodes / Network Topology
    interface Node {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      label: string;
      pulse: number;
    }

    const nodeLabels = [
      'KAFKA-BROKER-01', 'DRAIN3-ENGINE', 'ISO-FOREST-ML', 'GEMINI-RAG-02',
      'REDIS-CACHE', 'PROMETHEUS-METRIC', 'VECTOR-DB-01', 'API-GATEWAY'
    ];

    const nodes: Node[] = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.3 * speed,
      vy: (Math.random() - 0.5) * 0.3 * speed,
      size: 2 + Math.random() * 2,
      label: nodeLabels[i % nodeLabels.length],
      pulse: Math.random() * Math.PI * 2,
    }));

    // Packets moving along network edges
    interface Packet {
      fromIndex: number;
      toIndex: number;
      progress: number;
      speed: number;
    }

    const packets: Packet[] = Array.from({ length: 8 }, () => ({
      fromIndex: Math.floor(Math.random() * nodes.length),
      toIndex: Math.floor(Math.random() * nodes.length),
      progress: Math.random(),
      speed: 0.005 + Math.random() * 0.01,
    }));

    // 2. Floating Log Snippets & Binary Strings
    interface FloatingText {
      x: number;
      y: number;
      text: string;
      speed: number;
      opacity: number;
      color: string;
      font: string;
    }

    const logTemplates = [
      '[LOG-9821] Drain3 matched template #14',
      '[ISO-FOREST] Anomaly Score: 0.892 (CRITICAL)',
      '[KAFKA-BUS] Partition 4 ACK lat: 1.2ms',
      '0x7F80A902 0x3E11 0x00FF',
      '[GEMINI-RAG] Cosine sim 0.965 => Incident #42',
      '01000001 01001001 01010011',
      '[TRACE-ID] 9b10a4e-8812-4fbc-92a1',
      '[METRIC] CPU 98.4% | Memory 14.2GB / 16GB',
      '01101100 01101111 01100111 01110011',
      '[SECURITY] JWT Session Token Auth OK'
    ];

    const floatingTexts: FloatingText[] = Array.from({ length: 16 }, () => ({
      x: Math.random() * (width - 250),
      y: Math.random() * height,
      text: logTemplates[Math.floor(Math.random() * logTemplates.length)],
      speed: 0.2 + Math.random() * 0.4,
      opacity: 0.08 + Math.random() * 0.18,
      color: Math.random() > 0.3 ? '#06b6d4' : Math.random() > 0.5 ? '#38bdf8' : '#ef4444',
      font: `${Math.floor(10 + Math.random() * 3)}px monospace`
    }));

    // 3. Matrix Digital Rain Columns
    interface MatrixColumn {
      x: number;
      y: number;
      speed: number;
      chars: string[];
    }

    const matrixChars = '0123456789ABCDEF01';
    const matrixColumns: MatrixColumn[] = Array.from({ length: Math.floor(width / 60) }, (_, i) => ({
      x: i * 60 + Math.random() * 20,
      y: Math.random() * height,
      speed: 1 + Math.random() * 2,
      chars: Array.from({ length: 8 }, () => matrixChars[Math.floor(Math.random() * matrixChars.length)])
    }));

    // 4. Glitch Effect State
    let glitchTimer = 0;
    let isGlitching = false;
    let glitchSliceY = 0;
    let glitchSliceHeight = 0;
    let glitchOffsetX = 0;

    let lastTime = performance.now();

    // Render Function
    const render = (now: number) => {
      if (!isTabActive) return;

      const delta = (now - lastTime) / 1000;
      lastTime = now;

      // Mouse smoothing
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      const parallaxX = (mouseX - width / 2) * 0.02;
      const parallaxY = (mouseY - height / 2) * 0.02;

      // Glitch Controller (triggers every 3-5 seconds)
      glitchTimer += delta;
      if (glitchTimer > 3.5 + Math.random() * 2) {
        glitchTimer = 0;
        isGlitching = true;
        glitchSliceY = Math.random() * (height - 80);
        glitchSliceHeight = 15 + Math.random() * 45;
        glitchOffsetX = (Math.random() - 0.5) * 30;

        setTimeout(() => {
          isGlitching = false;
        }, 120 + Math.random() * 80);
      }

      // Base Black Canvas
      ctx.fillStyle = '#050505';
      ctx.fillRect(0, 0, width, height);

      // Radial SOC Nebulae Glows
      const g1 = ctx.createRadialGradient(
        width * 0.25 - parallaxX * 2,
        height * 0.3 - parallaxY * 2,
        20,
        width * 0.25 - parallaxX * 2,
        height * 0.3 - parallaxY * 2,
        Math.max(width, height) * 0.5
      );
      g1.addColorStop(0, 'rgba(6, 182, 212, 0.14)'); // Cyan glow
      g1.addColorStop(0.5, 'rgba(15, 23, 42, 0.08)');
      g1.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      const g2 = ctx.createRadialGradient(
        width * 0.75 + parallaxX,
        height * 0.7 + parallaxY,
        20,
        width * 0.75 + parallaxX,
        height * 0.7 + parallaxY,
        Math.max(width, height) * 0.5
      );
      g2.addColorStop(0, 'rgba(30, 58, 138, 0.16)'); // Deep Blue glow
      g2.addColorStop(0.6, 'rgba(10, 15, 30, 0.05)');
      g2.addColorStop(1, 'rgba(5, 5, 5, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Render Matrix Columns (Subtle background digital rain)
      ctx.font = '10px monospace';
      matrixColumns.forEach((col) => {
        col.y += col.speed;
        if (col.y > height + 100) {
          col.y = -100;
          col.x = Math.random() * width;
        }

        col.chars.forEach((char, idx) => {
          const charY = col.y + idx * 12;
          if (charY > 0 && charY < height) {
            ctx.fillStyle = idx === 0 ? 'rgba(34, 211, 238, 0.35)' : 'rgba(14, 116, 144, 0.12)';
            ctx.fillText(char, col.x, charY);
          }
        });
      });

      // Render Floating Log Messages & Hex Code
      floatingTexts.forEach((ft) => {
        ft.y -= ft.speed;
        if (ft.y < -20) {
          ft.y = height + 20;
          ft.x = Math.random() * (width - 250);
          ft.text = logTemplates[Math.floor(Math.random() * logTemplates.length)];
        }

        ctx.font = ft.font;
        ctx.fillStyle = ft.color;
        ctx.globalAlpha = ft.opacity;
        ctx.fillText(ft.text, ft.x - parallaxX * 0.5, ft.y - parallaxY * 0.5);
      });
      ctx.globalAlpha = 1;

      // Render Topology Nodes & Connections
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 220) {
            const alpha = (1 - dist / 220) * 0.15;
            ctx.strokeStyle = `rgba(6, 182, 212, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(nodes[i].x - parallaxX, nodes[i].y - parallaxY);
            ctx.lineTo(nodes[j].x - parallaxX, nodes[j].y - parallaxY);
            ctx.stroke();
          }
        }
      }

      // Draw Packets Moving Along Edges
      packets.forEach((p) => {
        p.progress += p.speed;
        if (p.progress >= 1) {
          p.progress = 0;
          p.fromIndex = Math.floor(Math.random() * nodes.length);
          p.toIndex = Math.floor(Math.random() * nodes.length);
        }

        const n1 = nodes[p.fromIndex];
        const n2 = nodes[p.toIndex];
        if (n1 && n2) {
          const px = n1.x + (n2.x - n1.x) * p.progress - parallaxX;
          const py = n1.y + (n2.y - n1.y) * p.progress - parallaxY;

          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw Topology Nodes
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;

        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;

        node.pulse += 0.03;
        const pulseR = node.size + Math.sin(node.pulse) * 1.5;

        const nx = node.x - parallaxX;
        const ny = node.y - parallaxY;

        // Node Glow
        ctx.fillStyle = 'rgba(6, 182, 212, 0.6)';
        ctx.beginPath();
        ctx.arc(nx, ny, pulseR, 0, Math.PI * 2);
        ctx.fill();

        // Node Label
        ctx.font = '9px monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.fillText(node.label, nx + 6, ny + 3);
      });

      // Ambient Tech Grid Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
      ctx.lineWidth = 1;
      const gridSize = 80;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Random VHS Static / Digital Interference Pixels
      ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
      for (let k = 0; k < 25; k++) {
        const rx = Math.random() * width;
        const ry = Math.random() * height;
        ctx.fillRect(Math.floor(rx), Math.floor(ry), 2, 1);
      }

      // Apply Horizontal Glitch Distortion Slice if Triggered
      if (isGlitching && glitchSliceHeight > 0) {
        try {
          const sliceData = ctx.getImageData(0, glitchSliceY, width, glitchSliceHeight);
          ctx.fillStyle = 'rgba(239, 68, 68, 0.15)'; // Red ghost streak
          ctx.fillRect(0, glitchSliceY, width, glitchSliceHeight);
          ctx.putImageData(sliceData, glitchOffsetX, glitchSliceY);

          // Cyan offset line
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.6)';
          ctx.beginPath();
          ctx.moveTo(0, glitchSliceY + glitchSliceHeight / 2);
          ctx.lineTo(width, glitchSliceY + glitchSliceHeight / 2);
          ctx.stroke();
        } catch (e) {
          // Ignore potential canvas context security limits
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      cancelAnimationFrame(animationFrameId);
    };
  }, [starCount, speed]);

  return (
    <div className={`fixed inset-0 pointer-events-none z-0 overflow-hidden ${className}`}>
      {/* Canvas Layer */}
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
      />

      {/* CRT Scanline Overlay Effect */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30 mix-blend-overlay"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.25), rgba(0, 0, 0, 0.25) 1px, transparent 1px, transparent 2px)',
          backgroundSize: '100% 2px',
        }}
      />

      {/* Semi-Transparent Dark Vignette & Backdrop Filter Overlay for Crystal Clear Form Readability */}
      <div
        className="absolute inset-0 pointer-events-none backdrop-blur-[3px]"
        style={{
          background: 'radial-gradient(circle at center, rgba(3, 7, 18, 0.55) 0%, rgba(5, 5, 5, 0.85) 100%)',
        }}
      />
    </div>
  );
};
