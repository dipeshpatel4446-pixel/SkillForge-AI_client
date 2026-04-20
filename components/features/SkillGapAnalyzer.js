import { motion } from 'framer-motion';

const PRIORITY_META = {
  critical:     { color: '#ff6584', bg: 'rgba(255,101,132,0.12)', label: 'Critical' },
  high:         { color: '#ffd166', bg: 'rgba(255,209,102,0.12)', label: 'High' },
  medium:       { color: '#6c63ff', bg: 'rgba(108,99,255,0.12)',  label: 'Medium' },
  low:          { color: '#43e8b0', bg: 'rgba(67,232,176,0.12)',  label: 'Low' },
};

const GAP_WIDTH = { small: '33%', medium: '66%', large: '100%' };

export default function SkillGapAnalyzer({ skillGaps = [], strengthAreas = [] }) {
  if (!skillGaps.length && !strengthAreas.length) return null;

  return (
    <div>
      <h3 className="font-display font-bold text-lg mb-5">Skill Gap Analysis</h3>

      {/* Strengths */}
      {strengthAreas.length > 0 && (
        <div className="mb-6">
          <div className="text-sm font-semibold text-accent3 mb-3 flex items-center gap-2">
            <span>✅</span> Your Strengths
          </div>
          <div className="flex flex-wrap gap-2">
            {strengthAreas.map((s) => (
              <span
                key={s}
                className="text-xs px-3 py-1.5 rounded-lg font-medium"
                style={{ background: 'rgba(67,232,176,0.12)', color: '#43e8b0', border: '1px solid rgba(67,232,176,0.25)' }}
              >
                ✓ {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Gaps */}
      {skillGaps.length > 0 && (
        <div>
          <div className="text-sm font-semibold text-accent4 mb-3 flex items-center gap-2">
            <span>⚠️</span> Skills to Develop
          </div>
          <div className="space-y-3">
            {skillGaps.map((gap, i) => {
              const meta = PRIORITY_META[gap.priority] || PRIORITY_META.medium;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="glass rounded-xl p-4"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="font-semibold text-sm">{gap.skill}</div>
                      <div className="text-xs text-muted mt-0.5">
                        {gap.currentLevel} → {gap.targetLevel} · {gap.estimatedTimeToLearn}
                      </div>
                    </div>
                    <span
                      className="text-[10px] font-bold uppercase tracking-wide px-2.5 py-1 rounded-lg shrink-0"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      {meta.label}
                    </span>
                  </div>

                  {/* Gap size bar */}
                  <div className="h-1.5 bg-surface rounded-full overflow-hidden mb-3">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: GAP_WIDTH[gap.gapSize] || '50%' }}
                      transition={{ duration: 0.8, delay: i * 0.06 }}
                      className="h-full rounded-full"
                      style={{ background: meta.color }}
                    />
                  </div>

                  {/* Courses moved to global Courses tab */}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
