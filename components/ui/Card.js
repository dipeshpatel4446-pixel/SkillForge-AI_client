import { motion } from 'framer-motion';
import clsx from 'clsx';

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, className = '', hover = false, onClick }) {
  return (
    <motion.div
      whileHover={hover ? { y: -4, boxShadow: '0 20px 60px rgba(0,0,0,0.4)' } : {}}
      onClick={onClick}
      className={clsx('glass rounded-2xl', hover && 'cursor-pointer glass-hover', className)}
    >
      {children}
    </motion.div>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
const TYPE_BADGE = {
  startup:     'badge-startup',
  freelance:   'badge-freelance',
  'side-hustle': 'badge-side-hustle',
  business:    'badge-business',
};
const TYPE_EMOJI = {
  startup: '🚀', freelance: '💼', 'side-hustle': '⚡', business: '🏢',
};

export function IdeaTypeBadge({ type }) {
  return (
    <span className={clsx('badge', TYPE_BADGE[type] || 'badge-startup')}>
      {TYPE_EMOJI[type] || '💡'} {type?.replace('-', ' ')}
    </span>
  );
}

export function DifficultyBadge({ level }) {
  const colors = {
    Easy:   'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25',
    Medium: 'bg-amber-500/10   text-amber-400   border border-amber-500/25',
    Hard:   'bg-red-500/10     text-red-400     border border-red-500/25',
  };
  return (
    <span className={clsx('badge', colors[level] || colors.Medium)}>
      {level}
    </span>
  );
}

export function ScoreBadge({ score, label, color = 'purple' }) {
  const colorMap = {
    purple: 'text-brand-300',
    teal:   'text-accent3',
    amber:  'text-accent4',
    red:    'text-accent2',
  };
  return (
    <div className="bg-surface rounded-xl p-3 text-center">
      <div className={clsx('font-display font-bold text-xl', colorMap[color] || colorMap.purple)}>
        {score}
      </div>
      <div className="text-xs text-muted mt-0.5 uppercase tracking-wide">{label}</div>
    </div>
  );
}

// ─── Score Ring SVG ───────────────────────────────────────────────────────────
export function ScoreRing({ score = 0, size = 80, stroke = 6, color = '#6c63ff', label }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="score-ring-wrap">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={stroke} />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size/2} ${size/2})`}
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle"
          fill="white" fontSize={size * 0.22} fontWeight="700" fontFamily="Syne, sans-serif">
          {score}
        </text>
      </svg>
      {label && <div className="text-xs text-muted uppercase tracking-wide">{label}</div>}
    </div>
  );
}

// ─── Loading Spinner ──────────────────────────────────────────────────────────
export function LoadingSpinner({ size = 40, className = '' }) {
  return (
    <div className={clsx('flex flex-col items-center gap-4', className)}>
      <div
        className="rounded-full border-4 border-brand-500/20 animate-spin"
        style={{
          width: size,
          height: size,
          borderTopColor: '#6c63ff',
        }}
      />
    </div>
  );
}

export function LoadingDots() {
  return (
    <div className="flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="loading-dot"
          style={{
            background: ['#6c63ff', '#ff6584', '#43e8b0'][i],
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────
export function ProgressBar({ value = 0, color = 'var(--accent)', height = 6, className = '' }) {
  return (
    <div className={clsx('progress-bar', className)} style={{ height }}>
      <div
        className="progress-fill"
        style={{ width: `${Math.min(100, value)}%`, background: color, height }}
      />
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
export function EmptyState({ icon = '💡', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-display text-xl font-bold mb-2">{title}</h3>
      <p className="text-muted text-sm max-w-sm mb-6">{description}</p>
      {action}
    </div>
  );
}

// ─── Metric Card ─────────────────────────────────────────────────────────────
export function MetricCard({ label, value, icon, color = '#6c63ff', sub }) {
  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{icon}</span>
        <span className="text-xs text-muted uppercase tracking-wide font-medium">{label}</span>
      </div>
      <div className="font-display font-bold text-2xl" style={{ color }}>{value}</div>
      {sub && <div className="text-xs text-muted mt-1">{sub}</div>}
    </div>
  );
}