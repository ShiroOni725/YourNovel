import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, BookOpen, Feather, Star } from 'lucide-react';

const P = '#8b5cf6';
const PD = '#6d28d9';
const PL = '#c4b5fd';

const QUOTES = [
  { text: 'Setiap halaman adalah petualangan baru.', icon: BookOpen },
  { text: 'Kata-kata adalah jendela menuju dunia lain.', icon: Feather },
  { text: 'Kisah terbaik belum ditulis — mungkin olehmu.', icon: Star },
];

const CORNERS = [
  { top: 24, left: 24, t: true, l: true },
  { top: 24, right: 24, t: true, r: true },
  { bottom: 24, left: 24, b: true, l: true },
  { bottom: 24, right: 24, b: true, r: true },
];

// 8 particles only — deterministic positions, no Math.random
const PARTICLES = Array.from({ length: 8 }, (_, i) => ({
  id: i,
  size: 2 + (i % 3),
  x: [8, 22, 38, 55, 70, 82, 15, 65][i],
  y: [20, 75, 40, 85, 15, 60, 55, 35][i],
  delay: i * 0.25,
  dy: -50 - (i % 3) * 25,
}));

export default function LoginAnimation({ user, onComplete }) {
  const [phase, setPhase] = useState('enter');
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    const t = [
      setTimeout(() => setPhase('content'), 800),
      // cycle quotes
      setTimeout(() => { setPhase('quotes'); setQuoteIdx(0); }, 3000),
      setTimeout(() => setQuoteIdx(1), 5500),
      setTimeout(() => setQuoteIdx(2), 7800),
      // exit
      setTimeout(() => setPhase('exit'), 9200),
      setTimeout(() => onComplete(), 10000),
    ];
    return () => t.forEach(clearTimeout);
  }, [onComplete]);

  const letters = (user?.username || '').split('');
  const Quote = QUOTES[quoteIdx];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'exit' ? 0 : 1 }}
      transition={{ duration: phase === 'exit' ? 0.8 : 0.4 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: '#040409',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Orbs — opacity only, NO filter:blur (mobile-safe) */}
      <div style={{
        position: 'absolute', width: 520, height: 520, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(109,40,217,0.22) 0%, transparent 70%)',
        top: '10%', left: '20%', transform: 'translate(-50%,-50%)',
        willChange: 'opacity',
      }} />
      <div style={{
        position: 'absolute', width: 380, height: 380, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)',
        bottom: '5%', right: '10%',
        willChange: 'opacity',
      }} />

      {/* 2 pulse rings — transform+opacity only */}
      {[0, 0.8].map((delay, i) => (
        <motion.div key={i}
          initial={{ scale: 0.2, opacity: 0 }}
          animate={{ scale: [0.2, 2.5], opacity: [0.5, 0] }}
          transition={{ duration: 2.5, delay, repeat: Infinity, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: 140 + i * 60, height: 140 + i * 60,
            borderRadius: '50%',
            border: `1px solid rgba(139,92,246,${0.4 - i * 0.1})`,
            willChange: 'transform, opacity',
          }}
        />
      ))}

      {/* 8 particles — transform+opacity only */}
      {PARTICLES.map((p) => (
        <motion.div key={p.id}
          initial={{ opacity: 0, y: 0 }}
          animate={{ opacity: [0, 0.8, 0], y: p.dy }}
          transition={{ duration: 2.5, delay: p.delay, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: p.size, height: p.size, borderRadius: '50%',
            background: P,
            left: `${p.x}%`, top: `${p.y}%`,
            willChange: 'transform, opacity',
          }}
        />
      ))}

      {/* ── MAIN CARD ── */}
      <div style={{
        position: 'relative', zIndex: 10,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: 20, textAlign: 'center',
        padding: '0 28px', maxWidth: 380, width: '100%',
      }}>

        {/* Logo */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1, type: 'spring', bounce: 0.4 }}
          style={{ position: 'relative' }}
        >
          {/* Rotating border */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            style={{
              position: 'absolute', inset: -3, borderRadius: '2rem',
              background: `conic-gradient(from 0deg, ${P}, ${PL}, transparent 35%, ${PD}, ${P})`,
              willChange: 'transform',
            }}
          />
          <div style={{
            position: 'relative', zIndex: 1,
            width: 84, height: 84, borderRadius: '1.75rem',
            background: `linear-gradient(135deg, ${P}, ${PD})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 0 32px rgba(139,92,246,0.45)`,
          }}>
            <Sparkles size={36} color="white" />
          </div>
          {/* One-time shimmer */}
          <motion.div
            initial={{ x: -100 }}
            animate={{ x: 100 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            style={{
              position: 'absolute', inset: 0, zIndex: 2,
              borderRadius: '1.75rem',
              background: 'linear-gradient(110deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />
        </motion.div>

        {/* Brand */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          style={{ color: P, fontSize: 10, fontWeight: 900, letterSpacing: '0.45em', textTransform: 'uppercase', margin: 0 }}
        >
          NovelKita
        </motion.p>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.7, delay: 0.6 }}
          style={{
            width: 130, height: 1, margin: '-6px 0',
            background: `linear-gradient(90deg, transparent, ${P}, transparent)`,
            transformOrigin: 'center',
          }}
        />

        {/* Welcome + username */}
        <AnimatePresence>
          {(phase === 'content' || phase === 'quotes') && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}
            >
              <motion.p
                initial={{ opacity: 0, letterSpacing: '0.55em' }}
                animate={{ opacity: 0.55, letterSpacing: '0.22em' }}
                transition={{ duration: 0.7 }}
                style={{ color: '#a3a3a3', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', margin: 0 }}
              >
                Selamat Datang
              </motion.p>

              {/* Letters — y+opacity only, no rotateX/blur */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 1 }}>
                {letters.map((ch, i) => (
                  <motion.span key={i}
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: i * 0.065, type: 'spring', bounce: 0.3 }}
                    style={{
                      display: 'inline-block',
                      fontSize: 36, fontWeight: 900, color: 'white',
                      fontFamily: 'Montserrat, sans-serif',
                      letterSpacing: '-0.02em',
                      textShadow: `0 0 24px rgba(139,92,246,0.7)`,
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </motion.span>
                ))}
                <motion.span
                  animate={{ opacity: [1, 0, 1, 0, 1, 0, 0] }}
                  transition={{ duration: 1.1, delay: letters.length * 0.065 + 0.1, times: [0, 0.18, 0.36, 0.55, 0.72, 0.9, 1] }}
                  style={{
                    display: 'inline-block', width: 3, height: 30,
                    background: P, borderRadius: 2, marginLeft: 4, marginBottom: 3,
                    willChange: 'opacity',
                  }}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cycling quote — only shown in 'quotes' phase */}
        <AnimatePresence mode="wait">
          {phase === 'quotes' && (
            <motion.div
              key={quoteIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.55 }}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 8, maxWidth: 260,
              }}
            >
              <Quote.icon size={18} color={PL} strokeWidth={1.5} />
              <p style={{
                color: PL, fontSize: 15, fontStyle: 'italic',
                fontFamily: 'Cormorant Garamond, serif',
                margin: 0, lineHeight: 1.5, opacity: 0.85,
              }}>
                "{Quote.text}"
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress bar — runs full 10s */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.5, delay: 0.85 }}
          style={{
            width: 200, height: 2, borderRadius: 999,
            background: 'rgba(139,92,246,0.15)',
            transformOrigin: 'left', overflow: 'hidden',
          }}
        >
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 9.0, delay: 1.0, ease: 'linear' }}
            style={{
              height: '100%', borderRadius: 999,
              background: `linear-gradient(90deg, ${PD}, ${P}, ${PL})`,
              boxShadow: `0 0 6px ${P}`,
              willChange: 'width',
            }}
          />
        </motion.div>
      </div>

      {/* Corner accents */}
      {CORNERS.map(({ top, right, bottom, left, t, r, b, l }, i) => (
        <motion.div key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          transition={{ duration: 0.5, delay: 0.2 + i * 0.07 }}
          style={{
            position: 'absolute', top, right, bottom, left,
            width: 24, height: 24,
            borderTop: t ? `2px solid ${P}` : 'none',
            borderBottom: b ? `2px solid ${P}` : 'none',
            borderLeft: l ? `2px solid ${P}` : 'none',
            borderRight: r ? `2px solid ${P}` : 'none',
          }}
        />
      ))}

      {/* Edge lines — transform+opacity only */}
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.2, delay: 0.3 }}
        style={{
          position: 'absolute', top: 0, left: 0, right: 0, height: 1,
          background: `linear-gradient(90deg, transparent, ${P}, transparent)`,
          transformOrigin: 'center',
        }}
      />
      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.2, delay: 0.3 }}
        style={{
          position: 'absolute', bottom: 0, left: 0, right: 0, height: 1,
          background: `linear-gradient(90deg, transparent, ${P}, transparent)`,
          transformOrigin: 'center',
        }}
      />
    </motion.div>
  );
}
