import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function PointCloudBackground() {
  const canvasRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 50 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { clientX, clientY, innerWidth, innerHeight } = window;
      const x = (clientX / innerWidth - 0.5) * 2;
      const y = (clientY / innerHeight - 0.5) * 2;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    // Generate random points in a loose sphere/brain shape
    const points = [];
    const numPoints = 200;
    for (let i = 0; i < numPoints; i++) {
      // Random position within a central radius
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * (Math.min(width, height) * 0.4);
      points.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: Math.random() * 2 + 0.5, // Depth factor
        baseAlpha: Math.random() * 0.3 + 0.1
      });
    }

    let animationFrameId;

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      
      const mx = smoothX.get() * 50; // Max movement in pixels
      const my = smoothY.get() * 50;

      const centerX = width / 2;
      const centerY = height / 2;

      ctx.fillStyle = '#242424'; // Obsidian dot color

      points.forEach(p => {
        // Parallax effect based on z-depth
        const px = centerX + p.x + (mx * p.z);
        const py = centerY + p.y + (my * p.z);
        
        ctx.globalAlpha = p.baseAlpha;
        ctx.beginPath();
        ctx.arc(px, py, p.z * 1.5, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    window.addEventListener('resize', handleResize);
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [smoothX, smoothY]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.5
      }}
    />
  );
}
