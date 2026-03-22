import React from 'react';
import type { Status } from '../../types';
import { STATUS_CONFIG } from '../../types';
import { useTaskStore } from '../../store/useTaskStore';

interface StatusDropdownProps {
    taskId: string;
    currentStatus: Status;
}

const ALL_STATUSES: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

export const StatusDropdown: React.FC<StatusDropdownProps> = ({ taskId, currentStatus }) => {
    const { updateTaskStatus } = useTaskStore();
    const config = STATUS_CONFIG[currentStatus];

    return (
        <select
            value={currentStatus}
            onChange={e => updateTaskStatus(taskId, e.target.value as Status)}
            onClick={e => e.stopPropagation()}
            className={`text-xs rounded-md px-2 py-1 border-0 outline-none cursor-pointer font-medium ${config.color} ${config.bgColor} appearance-none`}
            style={{ backgroundImage: 'none' }}
        >
            {ALL_STATUSES.map(s => (
                <option key={s} value={s} className="bg-slate-800 text-slate-200">
                    {STATUS_CONFIG[s].label}
                </option>
            ))}
        </select>
    );
};
