import { motion } from 'framer-motion';
import Link from 'next/link';
import { IdeaTypeBadge, DifficultyBadge, ProgressBar } from '../ui/Card';

export default function IdeaCard({ idea, index = 0, isSaved = false, onSave, showSave = true, showUpvote = false, isUpvoted = false, upvoteCount = 0, onUpvote }) {
  if (!idea) return null;

  const scores = idea.scores || {};
  const financials = idea.financials || idea.businessDetails || {};
  const market = idea.market || idea.marketIntelligence || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      className="glass rounded-2xl p-6 flex flex-col gap-4 group relative overflow-hidden"
      style={{ cursor: 'default' }}
    >
      {/* Hover gradient overlay */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-2xl"
        style={{ background: 'linear-gradient(135deg, rgba(108,99,255,0.04), rgba(255,101,132,0.04))' }}
      />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 relative z-10">
        <div className="flex flex-col gap-2">
          <IdeaTypeBadge type={idea.type} />
          <h3 className="font-display font-bold text-lg leading-tight group-hover:text-white transition-colors">
            {idea.title}
          </h3>
        </div>
        {showSave && (
          <button
            onClick={(e) => { e.stopPropagation(); onSave?.(idea); }}
            className="shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all border border-glass2 hover:border-amber-500/40 hover:bg-amber-500/10"
            title={isSaved ? 'Remove from saved' : 'Save idea'}
          >
            <span className={`text-base transition-all ${isSaved ? 'text-amber-400' : 'text-muted group-hover:text-amber-400'}`}>
              {isSaved ? '★' : '☆'}
            </span>
          </button>
        )}
        {showUpvote && (
          <button
            onClick={(e) => { e.stopPropagation(); onUpvote?.(idea); }}
            className={`shrink-0 h-9 px-3 rounded-xl flex items-center gap-2 justify-center transition-all border ${isUpvoted ? 'border-brand-400 bg-brand-500/10 text-brand-300' : 'border-glass2 hover:border-brand-400/40 hover:bg-brand-500/10 text-muted'}`}
            title="Upvote"
          >
            <span>▲</span>
            <span className="text-sm font-bold">{upvoteCount}</span>
          </button>
        )}
      </div>

      {/* Tagline */}
      <p className="text-sm text-muted leading-relaxed line-clamp-2 relative z-10">
        {idea.tagline || idea.description}
      </p>

      {/* Metrics row */}
      <div className="grid grid-cols-3 gap-2 relative z-10">
        <div className="bg-surface rounded-xl p-2.5 text-center">
          <div className="text-sm font-display font-bold text-accent3 leading-tight">
            {financials.earningPotential?.split('/')[0] || '—'}
          </div>
          <div className="text-[10px] text-muted mt-0.5 uppercase tracking-wide">Earning</div>
        </div>
        <div className="bg-surface rounded-xl p-2.5 text-center">
          <div className="text-sm font-display font-bold text-brand-300 leading-tight">
            {scores.demand ?? market.demandScore ?? '—'}
            <span className="text-[10px] text-muted">/100</span>
          </div>
          <div className="text-[10px] text-muted mt-0.5 uppercase tracking-wide">Demand</div>
          <ProgressBar
            value={scores.demand ?? market.demandScore ?? 0}
            color="linear-gradient(135deg,#43e8b0,#6c63ff)"
            height={3}
            className="mt-1"
          />
        </div>
        <div className="bg-surface rounded-xl p-2.5 text-center">
          <div className="text-sm font-display font-bold text-accent4 leading-tight">
            {scores.successPrediction ?? '—'}%
          </div>
          <div className="text-[10px] text-muted mt-0.5 uppercase tracking-wide">Success</div>
          <ProgressBar
            value={scores.successPrediction ?? 0}
            color="linear-gradient(135deg,#ffd166,#ff6584)"
            height={3}
            className="mt-1"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between relative z-10 pt-1 border-t border-glass">
        <div className="flex items-center gap-2">
          <DifficultyBadge level={idea.difficulty} />
          <span className="text-xs text-muted">⏱ {financials.timeToFirstRevenue || financials.timeToFirstDollar || '—'}</span>
        </div>
        <Link
          href={`/idea/${idea.dbId || idea.id || idea._id}`}
          className="text-xs font-semibold text-accent hover:text-brand-300 transition-colors flex items-center gap-1"
        >
          View Details →
        </Link>
      </div>
    </motion.div>
  );
}