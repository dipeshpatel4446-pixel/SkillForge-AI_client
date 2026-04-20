import { motion } from 'framer-motion';
import { ScoreRing } from '../ui/Card';

// ─── Validation Score ─────────────────────────────────────────────────────────
export function ValidationScore({ scores = {} }) {
  const metrics = [
    { key: 'demand',           label: 'Demand',      color: '#6c63ff' },
    { key: 'profitability',    label: 'Profit',       color: '#43e8b0' },
    { key: 'scalability',      label: 'Scale',        color: '#ffd166' },
    { key: 'successPrediction',label: 'Success',      color: '#ff6584' },
  ];

  const overall = metrics.reduce((sum, m) => sum + (scores[m.key] || 0), 0) / metrics.length;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <h3 className="font-display font-bold text-lg">Validation Score</h3>
        <div className="px-3 py-1 rounded-lg text-sm font-bold"
          style={{ background: 'rgba(108,99,255,0.15)', color: '#a89cff' }}>
          {Math.round(overall)}/100
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 items-center">
        {/* Central ring */}
        <div className="flex-shrink-0">
          <ScoreRing
            score={Math.round(overall)}
            size={120}
            stroke={8}
            color="#6c63ff"
            label="Overall"
          />
        </div>

        {/* Individual scores */}
        <div className="flex-1 grid grid-cols-2 gap-3 w-full">
          {metrics.map(({ key, label, color }) => {
            const val = scores[key] || 0;
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-surface rounded-xl p-3"
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-muted font-medium">{label}</span>
                  <span className="text-sm font-bold" style={{ color }}>{val}</span>
                </div>
                <div className="h-1.5 bg-surface2 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${val}%` }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="h-full rounded-full"
                    style={{ background: color }}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Risk indicator */}
      {scores.riskLevel !== undefined && (
        <div className="mt-4 flex items-center gap-3 glass rounded-xl p-3">
          <span className="text-xl">⚠️</span>
          <div className="flex-1">
            <div className="text-sm font-medium mb-1">Risk Level</div>
            <div className="h-2 bg-surface2 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${scores.riskLevel}%`,
                  background: scores.riskLevel < 30
                    ? '#43e8b0'
                    : scores.riskLevel < 60
                    ? '#ffd166'
                    : '#ff6584',
                }}
              />
            </div>
          </div>
          <span className="text-sm font-bold text-muted">{scores.riskLevel}/100</span>
        </div>
      )}
    </div>
  );
}

// ─── Market Intelligence Chart (pure CSS) ────────────────────────────────────
export function MarketChart({ market = {} }) {
  const bars = [
    { label: 'Demand',      value: market.demandScore || 0,    color: '#6c63ff' },
    { label: 'Growth',      value: Math.min(100, (market.growthScore || 60)), color: '#43e8b0' },
    { label: 'Competition', value: market.competitionScore || 40, color: '#ff6584' },
  ];

  const compLabel = { Low: '🟢 Low', Medium: '🟡 Medium', High: '🔴 High' };

  return (
    <div>
      <h3 className="font-display font-bold text-lg mb-4">Market Intelligence</h3>

      {/* Key stats */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-surface rounded-xl p-3 text-center">
          <div className="font-display font-bold text-xl text-accent3">{market.size || '—'}</div>
          <div className="text-xs text-muted mt-1 uppercase tracking-wide">Market Size</div>
        </div>
        <div className="bg-surface rounded-xl p-3 text-center">
          <div className="font-display font-bold text-xl text-brand-300">
            {compLabel[market.competitionLevel] || '—'}
          </div>
          <div className="text-xs text-muted mt-1 uppercase tracking-wide">Competition</div>
        </div>
      </div>

      {/* Bar chart */}
      <div className="space-y-3">
        {bars.map(({ label, value, color }) => (
          <div key={label}>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-muted font-medium">{label}</span>
              <span className="font-bold" style={{ color }}>{value}/100</span>
            </div>
            <div className="h-2.5 bg-surface rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${value}%` }}
                transition={{ duration: 1.2, delay: 0.1 }}
                className="h-full rounded-full"
                style={{ background: color }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Trend */}
      {market.growthTrend && (
        <div className="mt-4 flex items-center gap-2 text-sm">
          <span className="text-accent3 font-bold text-lg">
            {market.growthTrend.includes('Rising') ? '📈' : market.growthTrend.includes('Emerging') ? '🚀' : '📊'}
          </span>
          <span className="text-muted">{market.growthTrend}</span>
        </div>
      )}

      {/* Target audience */}
      {market.targetAudience && (
        <div className="mt-3 p-3 bg-surface rounded-xl text-sm text-muted">
          <span className="font-medium text-white">Target: </span>
          {market.targetAudience}
        </div>
      )}
    </div>
  );
}