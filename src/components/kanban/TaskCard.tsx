import React, { useRef } from 'react';
import type { Task } from '../../types';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from '../ui/Badge';
import { formatDueDate } from '../../utils/dateUtils';
import { useDragDrop, useDragStore } from '../../hooks/useDragDrop';
import { useCollabStore } from '../../store/useCollabStore';

interface TaskCardProps {
    task: Task;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
    const cardRef = useRef<HTMLDivElement>(null);
    const { onPointerDown } = useDragDrop(task, cardRef as React.RefObject<HTMLElement | null>);
    const draggingId = useDragStore(s => s.draggingTaskId);
    const isDragging = draggingId === task.id;

    // Subscribe to stable collaborators array, filter in render to avoid selector returning new array
    const allCollaborators = useCollabStore(s => s.collaborators);
    const collabUsers = allCollaborators.filter(c => c.taskId === task.id);

    const due = formatDueDate(task.dueDate);

    return (
        <div
            ref={cardRef}
            onPointerDown={onPointerDown}
            className={`card p-3 cursor-grab active:cursor-grabbing select-none group transition-all duration-200 hover:border-slate-600/80 hover:bg-slate-700/30 hover:shadow-xl ${isDragging ? 'opacity-0' : 'opacity-100'
                }`}
            style={{ touchAction: 'none' }}
        >
            {/* Title row with collaboration avatars */}
            <div className="flex items-start justify-between gap-2 mb-2.5">
                <p className="text-sm font-medium text-slate-200 leading-snug flex-1 min-w-0 line-clamp-2 group-hover:text-white">
                    {task.title}
                </p>
                {collabUsers.length > 0 && (
                    <div className="flex -space-x-1.5 flex-shrink-0">
                        {collabUsers.slice(0, 2).map(c => (
                            <div
                                key={c.id}
                                className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white ring-1 ring-slate-900 avatar-enter animate-pulse-soft"
                                style={{ backgroundColor: c.color }}
                                title={`${c.name} is viewing`}
                            >
                                {c.initials}
                            </div>
                        ))}
                        {collabUsers.length > 2 && (
                            <div className="w-5 h-5 rounded-full bg-slate-600 flex items-center justify-center text-[9px] font-bold text-white ring-1 ring-slate-900">
                                +{collabUsers.length - 2}
                            </div>
                        )}
                    </div>
                )}
            </div>

            <div className="mb-3">
                <PriorityBadge priority={task.priority} />
            </div>

            <div className="flex items-center justify-between">
                <Avatar userId={task.assigneeId} size="sm" />
                <span
                    className={`text-[11px] font-medium rounded-md px-1.5 py-0.5 ${due.isToday
                            ? 'text-blue-300 bg-blue-500/20'
                            : due.isOverdue
                                ? 'text-red-400 bg-red-500/10'
                                : 'text-slate-500'
                        }`}
                >
                    {due.label}
                </span>
            </div>
        </div>
    );
};
