import React, { useRef, useEffect, useState, useMemo } from 'react';
import { useTaskStore, applyFilters, applySorting } from '../../store/useTaskStore';
import { useVirtualScroll } from '../../hooks/useVirtualScroll';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from '../ui/Badge';
import { StatusDropdown } from '../ui/StatusDropdown';
import { EmptyState } from '../ui/EmptyState';
import { formatDueDate } from '../../utils/dateUtils';
import type { SortField } from '../../types';

const ROW_HEIGHT = 52;

function SortIcon({ active, direction }: { active: boolean; direction: 'asc' | 'desc' }) {
    if (!active) return (
        <svg className="w-3 h-3 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4M17 8v12m0 0l4-4m-4 4l-4-4" />
        </svg>
    );
    return direction === 'asc' ? (
        <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
    ) : (
        <svg className="w-3 h-3 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
    );
}

export const ListView: React.FC = () => {
    const allTasks = useTaskStore(s => s.tasks);
    const filters = useTaskStore(s => s.filters);
    const sortConfig = useTaskStore(s => s.sortConfig);
    const toggleSort = useTaskStore(s => s.toggleSort);
    const clearFilters = useTaskStore(s => s.clearFilters);

    // Compute derived data with useMemo to avoid new arrays on every render
    const tasks = useMemo(() => applySorting(applyFilters(allTasks, filters), sortConfig), [allTasks, filters, sortConfig]);

    const containerRef = useRef<HTMLDivElement>(null);
    const [containerHeight, setContainerHeight] = useState(600);

    useEffect(() => {
        const update = () => {
            if (containerRef.current) {
                setContainerHeight(containerRef.current.clientHeight);
            }
        };
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);

    const { startIndex, endIndex, offsetY, totalHeight, onScroll } = useVirtualScroll({
        itemCount: tasks.length,
        itemHeight: ROW_HEIGHT,
        containerHeight,
    });

    const visibleTasks = tasks.slice(startIndex, endIndex);

    const thClass = (field: SortField) =>
        `flex items-center gap-1 text-xs font-semibold uppercase tracking-wide cursor-pointer select-none transition-colors hover:text-slate-200 ${sortConfig.field === field ? 'text-blue-400' : 'text-slate-500'
        }`;

    return (
        <div className="flex flex-col h-full">
            {/* Table header */}
            <div className="flex items-center px-4 py-2.5 border-b border-slate-700/50 bg-slate-900/50 gap-4 flex-shrink-0">
                <div className="flex-1 min-w-0">
                    <button className={thClass('title')} onClick={() => toggleSort('title')}>
                        Task <SortIcon active={sortConfig.field === 'title'} direction={sortConfig.direction} />
                    </button>
                </div>
                <div className="w-28">
                    <button className={thClass('priority')} onClick={() => toggleSort('priority')}>
                        Priority <SortIcon active={sortConfig.field === 'priority'} direction={sortConfig.direction} />
                    </button>
                </div>
                <div className="w-32">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</span>
                </div>
                <div className="w-20">
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Assignee</span>
                </div>
                <div className="w-24">
                    <button className={thClass('dueDate')} onClick={() => toggleSort('dueDate')}>
                        Due Date <SortIcon active={sortConfig.field === 'dueDate'} direction={sortConfig.direction} />
                    </button>
                </div>
            </div>

            {/* Task count */}
            <div className="px-4 py-1.5 border-b border-slate-800/50 flex-shrink-0">
                <span className="text-xs text-slate-500">
                    Showing <span className="text-slate-300 font-medium">{tasks.length}</span> tasks
                </span>
            </div>

            {tasks.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                    <EmptyState
                        title="No tasks match your filters"
                        description="Try adjusting or clearing your active filters"
                        action={{ label: 'Clear filters', onClick: clearFilters }}
                    />
                </div>
            ) : (
                <div
                    ref={containerRef}
                    className="flex-1 overflow-y-auto virtual-scroll-container"
                    onScroll={onScroll}
                >
                    <div style={{ height: totalHeight, position: 'relative' }}>
                        {visibleTasks.map((task, i) => {
                            const rowIndex = startIndex + i;
                            const due = formatDueDate(task.dueDate);
                            return (
                                <div
                                    key={task.id}
                                    style={{
                                        position: 'absolute',
                                        top: offsetY + i * ROW_HEIGHT,
                                        left: 0,
                                        right: 0,
                                        height: ROW_HEIGHT,
                                    }}
                                    className={`flex items-center px-4 gap-4 border-b border-slate-800/60 transition-colors hover:bg-slate-800/40 ${rowIndex % 2 === 0 ? 'bg-transparent' : 'bg-slate-900/20'
                                        }`}
                                >
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-slate-200 truncate font-medium">{task.title}</p>
                                    </div>
                                    <div className="w-28">
                                        <PriorityBadge priority={task.priority} />
                                    </div>
                                    <div className="w-32">
                                        <StatusDropdown taskId={task.id} currentStatus={task.status} />
                                    </div>
                                    <div className="w-20">
                                        <Avatar userId={task.assigneeId} size="sm" />
                                    </div>
                                    <div className="w-24">
                                        <span className={`text-xs font-medium ${due.isToday ? 'text-blue-400' :
                                                due.isOverdue ? 'text-red-400' : 'text-slate-400'
                                            }`}>
                                            {due.label}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};
