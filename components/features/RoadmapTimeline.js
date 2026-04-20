import { useState } from 'react';
import { motion } from 'framer-motion';

const PHASE_META = {
  week1:  { label: 'Day 1–7',   title: 'Foundation',     color: '#6c63ff', grad: 'phase-1' },
  month1: { label: 'Day 8–30',  title: 'First Revenue',   color: '#43e8b0', grad: 'phase-2' },
  growth: { label: 'Month 2+',  title: 'Scale & Grow',    color: '#ffd166', grad: 'phase-3' },
};

export default function RoadmapTimeline({ roadmap = [] }) {
  const [done, setDone] = useState({});

  const toggleTask = (phaseIdx, taskIdx) => {
    const key = `${phaseIdx}-${taskIdx}`;
    setDone((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const totalTasks = roadmap.reduce((a, p) => a + (p.tasks?.length || 0), 0);
  const doneCount  = Object.values(done).filter(Boolean).length;
  const progress   = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  return (
    <div>
      {/* Progress header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-bold text-lg">Execution Roadmap</h3>
        <div className="flex items-center gap-3">
          <div className="text-sm text-muted">{doneCount}/{totalTasks} tasks</div>
          <div className="w-24 h-2 bg-surface rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${progress}%`, background: 'linear-gradient(135deg,#6c63ff,#43e8b0)' }}
            />
          </div>
          <div className="text-sm font-bold text-accent3">{progress}%</div>
        </div>
      </div>

      {/* Phase cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {roadmap.map((phase, phaseIdx) => {
          const meta = PHASE_META[phase.phase] || {
            label: phase.duration || `Phase ${phaseIdx + 1}`,
            title: phase.title,
            color: ['#6c63ff','#43e8b0','#ffd166'][phaseIdx] || '#6c63ff',
            grad: `phase-${phaseIdx + 1}`,
          };

          const phaseTasks   = phase.tasks || [];
          const phaseTotal   = phaseTasks.length;
          const phaseDone    = phaseTasks.filter((_, ti) => done[`${phaseIdx}-${ti}`]).length;
          const phaseProgress = phaseTotal > 0 ? Math.round((phaseDone / phaseTotal) * 100) : 0;

          return (
            <motion.div
              key={phaseIdx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: phaseIdx * 0.1 }}
              className={`phase-card ${meta.grad}`}
            >
              <div className="mb-4">
                <div className="text-xs font-bold uppercase tracking-widest text-muted mb-1">
                  {meta.label}
                </div>
                <div className="font-display font-bold text-base mb-2">{meta.title || phase.title}</div>
                <div className="flex items-center gap-2 text-xs text-muted">
                  <div className="flex-1 h-1.5 bg-surface rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${phaseProgress}%`, background: meta.color }}
                    />
                  </div>
                  <span>{phaseProgress}%</span>
                </div>
              </div>

              <ul className="space-y-2.5">
                {phaseTasks.map((task, taskIdx) => {
                  const key = `${phaseIdx}-${taskIdx}`;
                  const isDone = !!done[key];
                  return (
                    <li
                      key={taskIdx}
                      className="flex items-start gap-2.5 cursor-pointer group/task"
                      onClick={() => toggleTask(phaseIdx, taskIdx)}
                    >
                      <div
                        className="w-4 h-4 rounded flex-shrink-0 mt-0.5 flex items-center justify-center border transition-all"
                        style={{
                          borderColor: isDone ? meta.color : 'rgba(255,255,255,0.2)',
                          background:  isDone ? meta.color : 'transparent',
                        }}
                      >
                        {isDone && (
                          <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                            <path d="M1 3l2 2 4-4" stroke="#050810" strokeWidth="1.5" strokeLinecap="round"/>
                          </svg>
                        )}
                      </div>
                      <span className={`text-xs leading-relaxed transition-colors ${isDone ? 'line-through text-muted' : 'text-dark-50 group-hover/task:text-white'}`}>
                        {task}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}