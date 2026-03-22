import React, { useMemo } from 'react';
import { useTaskStore, applyFilters } from '../../store/useTaskStore';
import { getCurrentMonthBounds, dayOffsetInMonth, getTodayOffset, formatMonthLabel } from '../../utils/dateUtils';
import { PRIORITY_TIMELINE_COLORS } from '../../types';
import type { Task } from '../../types';

const DAY_WIDTH = 40;

function TaskBar({ task, monthStart, totalDays }: { task: Task; monthStart: Date; totalDays: number }) {
    const [hover, setHover] = React.useState(false);
    const color = PRIORITY_TIMELINE_COLORS[task.priority];

    let startOffset = task.startDate ? dayOffsetInMonth(task.startDate, monthStart) : null;
    let endOffset = dayOffsetInMonth(task.dueDate, monthStart);

    if (endOffset === null) return null;
    endOffset = Math.max(0, Math.min(totalDays - 1, endOffset));

    let barLeft: number;
    let barWidth: number;

    if (startOffset === null) {
        barLeft = endOffset * DAY_WIDTH + DAY_WIDTH / 2 - 4;
        barWidth = 8;
    } else {
        startOffset = Math.max(0, Math.min(totalDays - 1, startOffset));
        barLeft = startOffset * DAY_WIDTH;
        barWidth = Math.max(DAY_WIDTH, (endOffset - startOffset + 1) * DAY_WIDTH);
    }

    const isSingleDay = startOffset === null;

    return (
        <div className="relative h-10 flex items-center">
            <div
                style={{
                    position: 'absolute',
                    left: barLeft,
                    width: barWidth,
                    backgroundColor: color,
                    height: isSingleDay ? '8px' : '24px',
                    borderRadius: isSingleDay ? '50%' : '6px',
                    opacity: hover ? 1 : 0.85,
                    cursor: 'pointer',
                    filter: hover ? 'brightness(1.3)' : 'brightness(1)',
                    transition: 'filter 0.15s, opacity 0.15s',
                    minWidth: isSingleDay ? '8px' : '4px',
                }}
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                title={`${task.title} | ${task.priority} | ${task.startDate || 'no start'} → ${task.dueDate}`}
            >
                {barWidth > 80 && !isSingleDay && (
                    <span className="absolute inset-0 flex items-center px-2 text-[11px] text-white font-medium truncate pointer-events-none">
                        {task.title}
                    </span>
                )}
            </div>
            {hover && (
                <div
                    style={{ left: Math.min(barLeft, (totalDays - 6) * DAY_WIDTH) }}
                    className="absolute bottom-full mb-1 z-50 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 shadow-2xl pointer-events-none text-xs whitespace-nowrap"
                >
                    <p className="text-white font-semibold mb-0.5">{task.title}</p>
                    <p className="text-slate-400">{task.priority} · {task.dueDate}</p>
                </div>
            )}
        </div>
    );
}

export const TimelineView: React.FC = () => {
    const allTasks = useTaskStore(s => s.tasks);
    const filters = useTaskStore(s => s.filters);

    // Use useMemo to avoid returning new arrays on every render
    const tasks = useMemo(() => applyFilters(allTasks, filters), [allTasks, filters]);

    const { year, month, startDate, totalDays } = getCurrentMonthBounds();
    const todayOffset = getTodayOffset(startDate);
    const totalWidth = totalDays * DAY_WIDTH;

    const days = useMemo(() => Array.from({ length: totalDays }, (_, i) => {
        const d = new Date(year, month, i + 1);
        const isWeekend = d.getDay() === 0 || d.getDay() === 6;
        const isToday = i === todayOffset;
        return { day: i + 1, isWeekend, isToday, label: d.toLocaleDateString('en-US', { weekday: 'narrow', day: 'numeric' }) };
    }), [year, month, totalDays, todayOffset]);

    return (
        <div className="flex flex-col h-full overflow-hidden">
            <div className="px-4 py-3 flex-shrink-0 border-b border-slate-700/30">
                <h3 className="text-sm font-semibold text-slate-400">
                    {formatMonthLabel(year, month)}
                    <span className="text-slate-600 ml-2 font-normal">{tasks.length} tasks</span>
                </h3>
            </div>

            <div className="flex-1 overflow-auto">
                <div style={{ minWidth: totalWidth + 200, position: 'relative' }}>
                    {/* Sticky day header */}
                    <div className="flex border-b border-slate-700/50 bg-slate-900/60 sticky top-0 z-20">
                        <div className="w-48 flex-shrink-0 px-4 py-2 text-xs text-slate-500 font-medium border-r border-slate-700/40 flex items-center">
                            Task
                        </div>
                        <div className="flex">
                            {days.map(({ day, isWeekend, isToday, label }) => (
                                <div
                                    key={day}
                                    style={{ width: DAY_WIDTH }}
                                    className={`flex-shrink-0 text-center py-2 border-r border-slate-800/40 text-[10px] font-medium relative ${isToday ? 'text-blue-400 bg-blue-500/10' : isWeekend ? 'bg-slate-800/30 text-slate-600' : 'text-slate-500'
                                        }`}
                                >
                                    {label}
                                </div>
                            ))}
                        </div>
                    </div>

                    {tasks.length === 0 ? (
                        <div className="py-24 text-center text-slate-500 text-sm">No tasks to display on timeline</div>
                    ) : (
                        tasks.map(task => (
                            <div key={task.id} className="flex border-b border-slate-800/30 hover:bg-slate-800/20 transition-colors group">
                                <div className="w-48 flex-shrink-0 px-4 flex items-center border-r border-slate-700/30">
                                    <p className="text-xs text-slate-300 truncate group-hover:text-white">{task.title}</p>
                                </div>
                                <div style={{ position: 'relative', width: totalWidth }} className="flex-shrink-0">
                                    {/* Today vertical line */}
                                    <div
                                        style={{
                                            position: 'absolute',
                                            left: todayOffset * DAY_WIDTH + DAY_WIDTH / 2,
                                            top: 0, bottom: 0, width: 2,
                                            backgroundColor: 'rgba(96,165,250,0.3)',
                                            pointerEvents: 'none', zIndex: 1,
                                        }}
                                    />
                                    {days.map(({ day, isWeekend }) => isWeekend && (
                                        <div
                                            key={day}
                                            style={{
                                                position: 'absolute',
                                                left: (day - 1) * DAY_WIDTH,
                                                width: DAY_WIDTH, top: 0, bottom: 0,
                                                backgroundColor: 'rgba(15,23,42,0.3)',
                                                pointerEvents: 'none',
                                            }}
                                        />
                                    ))}
                                    <TaskBar task={task} monthStart={startDate} totalDays={totalDays} />
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="flex items-center gap-3 px-4 py-2 border-t border-slate-700/30 flex-shrink-0 text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-blue-400/60 inline-block" />Today</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-red-500/60 inline-block" />Critical</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-orange-500/60 inline-block" />High</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-yellow-500/60 inline-block" />Medium</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-2 rounded-sm bg-green-500/60 inline-block" />Low</span>
            </div>
        </div>
    );
};
