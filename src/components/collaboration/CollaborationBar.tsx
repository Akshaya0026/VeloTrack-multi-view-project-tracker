import React from 'react';
import { useCollabStore } from '../../store/useCollabStore';

export const CollaborationBar: React.FC = () => {
    const collaborators = useCollabStore(s => s.collaborators);
    const count = collaborators.filter(c => c.taskId !== null).length;

    return (
        <div className="flex items-center gap-2">
            <div className="flex items-center">
                {collaborators.map((c, i) => (
                    <div
                        key={c.id}
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white ring-2 ring-slate-900 avatar-enter"
                        style={{
                            backgroundColor: c.color,
                            marginLeft: i > 0 ? '-6px' : '0',
                            zIndex: collaborators.length - i,
                        }}
                        title={`${c.name} — viewing a task`}
                    >
                        {c.initials}
                    </div>
                ))}
            </div>
            <span className="text-slate-400 text-xs hidden sm:block">
                <span className="text-emerald-400 font-semibold">{count}</span> people viewing this board
            </span>
            <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-soft" />
            </span>
        </div>
    );
};
