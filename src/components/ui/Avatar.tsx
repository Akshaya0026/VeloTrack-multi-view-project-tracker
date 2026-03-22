import React from 'react';
import { USERS } from '../../data/seed';

interface AvatarProps {
    userId: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const SIZE_CLASSES = {
    sm: 'w-6 h-6 text-[10px]',
    md: 'w-8 h-8 text-xs',
    lg: 'w-10 h-10 text-sm',
};

export const Avatar: React.FC<AvatarProps> = ({ userId, size = 'md', className = '' }) => {
    const user = USERS.find(u => u.id === userId);
    if (!user) return null;

    return (
        <div
            className={`${SIZE_CLASSES[size]} rounded-full flex items-center justify-center font-bold text-white select-none ring-2 ring-slate-800 ${className}`}
            style={{ backgroundColor: user.color }}
            title={user.name}
        >
            {user.initials}
        </div>
    );
};

interface CollabAvatarProps {
    initials: string;
    color: string;
    name: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export const CollabAvatar: React.FC<CollabAvatarProps> = ({ initials, color, name, size = 'sm', className = '' }) => (
    <div
        className={`${SIZE_CLASSES[size]} rounded-full flex items-center justify-center font-bold text-white select-none ring-2 ring-slate-800 avatar-enter ${className}`}
        style={{ backgroundColor: color }}
        title={name}
    >
        {initials}
    </div>
);
