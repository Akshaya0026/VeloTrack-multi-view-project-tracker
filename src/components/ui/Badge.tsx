import React from 'react';
import type { Priority } from '../../types';
import { PRIORITY_CONFIG } from '../../types';

interface BadgeProps {
    priority: Priority;
    className?: string;
}

export const PriorityBadge: React.FC<BadgeProps> = ({ priority, className = '' }) => {
    const config = PRIORITY_CONFIG[priority];
    return (
        <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${config.color} ${config.bgColor} ${config.borderColor} ${className}`}
        >
            <span className="w-1.5 h-1.5 rounded-full bg-current opacity-80" />
            {config.label}
        </span>
    );
};
