import React from 'react';
import { useTaskStore } from '../../store/useTaskStore';
import type { ViewType } from '../../types';
import { CollaborationBar } from '../collaboration/CollaborationBar';

const VIEWS: { id: ViewType; label: string; icon: React.ReactNode }[] = [
    {
        id: 'kanban',
        label: 'Kanban',
        icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
            </svg>
        ),
    },
    {
        id: 'list',
        label: 'List',
        icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
        ),
    },
    {
        id: 'timeline',
        label: 'Timeline',
        icon: (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        ),
    },
];

export const Header: React.FC = () => {
    const activeView = useTaskStore(s => s.activeView);
    const setActiveView = useTaskStore(s => s.setActiveView);

    return (
        <header className="glass-dark border-b border-slate-700/40 sticky top-0 z-40">
            <div className="flex items-center justify-between px-4 sm:px-6 h-14">
                {/* Logo */}
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg">
                        <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                                d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <span className="font-bold text-white tracking-tight text-lg hidden sm:block">VeloTrack</span>
                </div>

                {/* View switcher — center */}
                <div className="flex items-center gap-1 bg-slate-800/60 rounded-xl p-1 border border-slate-700/40">
                    {VIEWS.map(v => (
                        <button
                            key={v.id}
                            onClick={() => setActiveView(v.id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeView === v.id
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40'
                                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/40'
                                }`}
                        >
                            {v.icon}
                            <span className="hidden sm:block">{v.label}</span>
                        </button>
                    ))}
                </div>

                {/* Collab bar */}
                <CollaborationBar />
            </div>
        </header>
    );
};
