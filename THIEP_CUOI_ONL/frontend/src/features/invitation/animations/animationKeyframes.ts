/**
 * Continuous & Advanced CSS Keyframes for Wedding Invitation Templates
 * Chứa toàn bộ hiệu ứng chuyển động liên tục đã được audit thực tế từ CineLove.
 */

export const CONTINUOUS_ANIMATION_CSS = `
/* 1. Xoay tròn đĩa than / Icon âm nhạc liên tục */
@keyframes mrotate {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.mrotate {
  animation: mrotate 6s linear infinite !important;
  will-change: transform;
}

/* 2. Trái tim bay lơ lửng (Heart Float) */
@keyframes heartFloat {
  0% {
    transform: translateY(0) scale(0.85);
    opacity: 0;
  }
  20% {
    opacity: 0.85;
  }
  80% {
    opacity: 0.85;
  }
  100% {
    transform: translateY(-120px) scale(1.15);
    opacity: 0;
  }
}

.heart-float-item {
  animation: heartFloat 3.8s ease-in-out infinite !important;
}

/* 3. Nhịp tim đập (Heart Scale / Pulse) */
@keyframes heartScale {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.16);
  }
}

.heart-scale-item {
  animation: heartScale 1.8s ease-in-out infinite !important;
}

/* 4. Trôi bồng bềnh nhẹ nhàng (Float) */
@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-8px);
  }
}

.floating-item {
  animation: float 3s ease-in-out infinite !important;
}

/* 5. Nghiêng lắc lư nhẹ (Side Sway) */
@keyframes sideSway {
  0%, 100% {
    transform: rotate(0deg);
  }
  25% {
    transform: rotate(-3deg);
  }
  75% {
    transform: rotate(3deg);
  }
}

.side-sway-item {
  animation: sideSway 4.5s ease-in-out infinite !important;
}

/* 6. Cuộn danh sách lời chúc (Blessing Rise) */
@keyframes blessingRise {
  0% {
    transform: translateY(100%);
    opacity: 0;
  }
  15% {
    opacity: 1;
  }
  85% {
    opacity: 1;
  }
  100% {
    transform: translateY(-100%);
    opacity: 0;
  }
}

/* 7. Hỗ trợ Accessibility (Giảm chuyển động) */
@media (prefers-reduced-motion: reduce) {
  .mrotate,
  .heart-float-item,
  .heart-scale-item,
  .floating-item,
  .side-sway-item {
    animation: none !important;
  }
}
`;

/**
 * Tiêm các keyframe stylesheet liên tục vào tài liệu iframe
 */
const SOURCE_CONTINUOUS_CSS = `
@keyframes animation-rotate { 0% { transform: rotate(0deg); } to { transform: rotate(1turn); } }
@keyframes animation-wiggle { 0%, to { transform: rotate(0deg); } 25% { transform: rotate(3deg); } 75% { transform: rotate(-3deg); } }
@keyframes animation-wobble {
  0% { transform: scale(1); }
  10%, 20% { transform: scale(.9) rotate(-3deg); }
  30%, 50%, 70%, 90% { transform: scale(1.1) rotate(3deg); }
  40%, 60%, 80% { transform: scale(1.1) rotate(-3deg); }
  to { transform: scale(1) rotate(0); }
}
@keyframes animation-float { 0%, to { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes animation-pulse { 0%, to { transform: scale(1); opacity: 1; } 50% { transform: scale(1.05); opacity: .8; } }
@keyframes animation-shake { 0%, to { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
@keyframes animation-bounce { 0%, to { transform: translateY(0); } 50% { transform: translateY(-15px); } }
@media (prefers-reduced-motion: reduce) {
  [data-source-continuous] { animation: none !important; }
}
`;

export function injectContinuousKeyframes(doc: Document): void {
  if (!doc || !doc.head) return;
  if (doc.getElementById('cinelove-continuous-keyframes')) return;

  const styleEl = doc.createElement('style');
  styleEl.id = 'cinelove-continuous-keyframes';
  const hasNativeMotion = doc.querySelector('[data-transition-key]') &&
    Array.from(doc.querySelectorAll('style')).some((style) =>
      /@keyframes\s+(?:heartFloat|mrotate|blessingRise)\s*\{/.test(style.textContent || '')
    );
  // Archived templates already define their own paths, timing and layer motion.
  styleEl.textContent = (hasNativeMotion
    ? '@media (prefers-reduced-motion: reduce) { .heart, .mrotate { animation: none !important; } }'
    : CONTINUOUS_ANIMATION_CSS) + SOURCE_CONTINUOUS_CSS;
  doc.head.appendChild(styleEl);
}
