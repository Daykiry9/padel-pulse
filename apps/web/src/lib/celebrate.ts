import { animate } from 'animejs';

import { success } from '@/lib/haptics';

const COLORS = ['var(--crown)', 'var(--crown)', 'var(--foreground)', 'var(--success)'];

/**
 * Explosion de confeti (y pelotas de padel) desde un punto, con anime.js.
 * Se dispara al inscribirse: el momento de mas emocion del flujo merecia
 * algo mas que un refresh. Respeta prefers-reduced-motion.
 */
export function celebrate(origin?: { x: number; y: number }) {
  void success();
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const layer = document.createElement('div');
  layer.setAttribute('aria-hidden', 'true');
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:100;overflow:hidden';
  document.body.appendChild(layer);

  const count = window.innerWidth < 640 ? 46 : 70;
  const pieces: HTMLElement[] = [];
  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    const ball = i % 9 === 0;
    const size = ball ? 12 : 6 + Math.random() * 6;
    el.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${
      ball ? size : size * 0.45
    }px;border-radius:${ball ? '999px' : '2px'};background:${
      ball ? 'oklch(0.9 0.2 120)' : COLORS[i % COLORS.length]
    };will-change:transform,opacity`;
    layer.appendChild(el);
    pieces.push(el);
  }

  animate(pieces, {
    translateX: () => (Math.random() - 0.5) * window.innerWidth * 0.9,
    translateY: () => [0, -(120 + Math.random() * window.innerHeight * 0.45), window.innerHeight * 0.6],
    rotate: () => (Math.random() - 0.5) * 1080,
    opacity: [1, 1, 0],
    duration: () => 1400 + Math.random() * 900,
    ease: 'out(3)',
    onComplete: () => layer.remove(),
  });
}
