import type { ReactNode } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Award, Mic, TrendingUp } from 'lucide-react';

interface Hero3DStageProps {
  children: ReactNode;
}

/**
 * Interactive CSS 3D perspective stage driven by Framer Motion springs.
 * Renders multi-layered Z-depth around the CBT workbench on desktop while
 * gracefully flattening for reduced-motion users and small screens.
 */
export function Hero3DStage({ children }: Hero3DStageProps) {
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(30);

  const springConfig = { stiffness: 180, damping: 24, mass: 0.6 };
  const smoothX = useSpring(rawX, springConfig);
  const smoothY = useSpring(rawY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [5.5, -5.5]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-5.5, 5.5]);
  const specularBg = useMotionTemplate`radial-gradient(520px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.22), transparent 60%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx);
    rawY.set(ny);
    glareX.set(((e.clientX - rect.left) / rect.width) * 100);
    glareY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    glareX.set(50);
    glareY.set(30);
  };

  return (
    <div
      style={{ perspective: '1400px' }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative py-2 lg:py-4"
    >
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20, rotateX: 6 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{
          transformStyle: 'preserve-3d',
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
        }}
        className="relative will-change-transform"
      >
        {/* Layer 0: Architectural Grounded Backplate */}
        <div
          aria-hidden="true"
          style={{ transform: 'translateZ(-18px) translateY(10px) scale(0.975)' }}
          className="hidden sm:block absolute inset-0 rounded-2xl border border-slate-200/90 bg-slate-100/90 shadow-[0_32px_70px_-20px_rgba(15,23,42,0.18)] pointer-events-none"
        />

        {/* Layer 1: Primary CBT Workbench Console */}
        <div style={{ transform: 'translateZ(24px)' }} className="relative">
          {children}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ background: specularBg }}
              className="pointer-events-none absolute inset-0 rounded-2xl mix-blend-soft-light"
            />
          )}
        </div>

        {/* Layer 2a: Top-Right 3D Floating Target Band Card */}
        <motion.div
          style={{ transform: 'translateZ(58px)' }}
          animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 4.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="hidden xl:flex items-center gap-3 absolute -top-5 -right-5 rounded-xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_20px_40px_-12px_rgba(15,23,42,0.18)] pointer-events-none"
        >
          <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <p className="text-[11px] font-semibold text-slate-900">Band 8.0 Target</p>
            <p className="font-mono text-[10px] font-bold text-emerald-700">+1.0 Score Jump</p>
          </div>
        </motion.div>

        {/* Layer 2b: Bottom-Left 3D Floating Speaking Telemetry Card */}
        <motion.div
          style={{ transform: 'translateZ(68px)' }}
          animate={prefersReducedMotion ? undefined : { y: [0, 5, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
          }
          className="hidden xl:flex items-center gap-3 absolute -bottom-5 -left-5 rounded-xl border border-slate-200/90 bg-white/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_20px_40px_-12px_rgba(15,23,42,0.18)] pointer-events-none"
        >
          <div className="h-8 w-8 rounded-lg bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 shrink-0">
            <Mic className="h-4 w-4" />
          </div>
          <div className="space-y-1 leading-tight">
            <div className="flex items-center gap-2">
              <p className="text-[11px] font-semibold text-slate-900">Speaking Studio</p>
              <span className="inline-flex items-center gap-0.5 font-mono text-[10px] font-bold text-brand-700">
                <Award className="h-3 w-3" /> 8.0
              </span>
            </div>
            <div className="flex items-end gap-0.5 h-2.5" aria-hidden="true">
              {[0.55, 0.95, 0.7, 1, 0.6].map((scale, idx) => (
                <motion.span
                  key={idx}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { scaleY: [scale, Math.max(0.3, 1 - scale * 0.6), scale] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 1.4,
                          repeat: Infinity,
                          delay: idx * 0.14,
                          ease: 'easeInOut',
                        }
                  }
                  style={{ originY: 1, height: '10px', transform: `scaleY(${scale})` }}
                  className="w-1 rounded-full bg-brand-600"
                />
              ))}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
