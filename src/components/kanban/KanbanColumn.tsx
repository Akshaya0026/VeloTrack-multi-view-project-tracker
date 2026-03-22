import React from 'react';
import type { Status, Task } from '../../types';
import { STATUS_CONFIG } from '../../types';
import { TaskCard } from './TaskCard';
import { EmptyState } from '../ui/EmptyState';

interface KanbanColumnProps {
    columnId: Status;
    label: string;
    tasks: Task[];
    isDropTarget: boolean;
}

const COLUMN_COLORS: Record<Status, string> = {
    'todo': 'from-slate-500/20',
    'in-progress': 'from-blue-500/20',
    'in-review': 'from-purple-500/20',
    'done': 'from-green-500/20',
};

const COLUMN_BADGE_COLORS: Record<Status, string> = {
    'todo': 'bg-slate-600/60 text-slate-300',
    'in-progress': 'bg-blue-600/40 text-blue-300',
    'in-review': 'bg-purple-600/40 text-purple-300',
    'done': 'bg-green-600/40 text-green-300',
};

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
    columnId, label, tasks, isDropTarget,
}) => {
    return (
        <div
            data-column-id={columnId}
            className={`flex flex-col flex-shrink-0 w-72 rounded-2xl border transition-all duration-200 ${isDropTarget
                    ? 'border-blue-500/60 bg-blue-500/5 shadow-lg shadow-blue-500/10'
                    : 'border-slate-700/50 bg-slate-800/30'
                }`}
        >
            {/* Column header */}
            <div className={`flex items-center justify-between px-4 py-3 border-b border-slate-700/40 bg-gradient-to-b ${COLUMN_COLORS[columnId]} to-transparent rounded-t-2xl`}>
                <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-200 text-sm">{label}</span>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${COLUMN_BADGE_COLORS[columnId]}`}>
                    {tasks.length}
                </span>
            </div>

            {/* Cards container — scrolls independently */}
            <div
                data-column-id={columnId}
                className="flex-1 overflow-y-auto p-3 flex flex-col gap-2 min-h-[200px]"
                style={{ maxHeight: 'calc(100vh - 200px)' }}
            >
                {tasks.length === 0 ? (
                    <EmptyState
                        title="No tasks here"
                        description="Drag cards here or adjust filters"
                    />
                ) : (
                    tasks.map(task => (
                        <TaskCard key={task.id} task={task} />
                    ))
                )}

                {/* Extra drop zone padding at bottom */}
                {isDropTarget && (
                    <div className="h-16 border-2 border-dashed border-blue-500/30 rounded-xl flex items-center justify-center text-blue-400/60 text-xs">
                        Drop here
                    </div>
                )}
            </div>
        </div>
    );
};
