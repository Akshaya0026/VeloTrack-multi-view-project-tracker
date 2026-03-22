import React from 'react';
import { useTaskStore } from '../../store/useTaskStore';
import { useUrlFilterSync } from '../../hooks/useUrlFilterSync';
import { MultiSelect } from '../ui/MultiSelect';
import { USERS } from '../../data/seed';
import type { Status, Priority } from '../../types';

const STATUS_OPTIONS: { value: Status; label: string }[] = [
    { value: 'todo', label: 'To Do' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'in-review', label: 'In Review' },
    { value: 'done', label: 'Done' },
];

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
    { value: 'Critical', label: 'Critical' },
    { value: 'High', label: 'High' },
    { value: 'Medium', label: 'Medium' },
    { value: 'Low', label: 'Low' },
];

const ASSIGNEE_OPTIONS = USERS.map(u => ({ value: u.id, label: u.name }));

export const FilterBar: React.FC = () => {
    const { filters, setFilter, clearFilters } = useUrlFilterSync();

    // Compute hasFilters from current filters state (stable boolean check)
    const hasFilters = filters.status.length > 0 || filters.priority.length > 0 ||
        filters.assignee.length > 0 || filters.dateFrom !== '' || filters.dateTo !== '';

    return (
        <div className="flex items-center gap-2 py-3 px-4 border-b border-slate-700/50 flex-wrap">
            <span className="text-slate-500 text-sm font-medium hidden sm:block mr-1">Filters:</span>

            <MultiSelect<Status>
                label="Status"
                options={STATUS_OPTIONS}
                selected={filters.status}
                onChange={val => setFilter({ status: val })}
            />

            <MultiSelect<Priority>
                label="Priority"
                options={PRIORITY_OPTIONS}
                selected={filters.priority}
                onChange={val => setFilter({ priority: val })}
            />

            <MultiSelect<string>
                label="Assignee"
                options={ASSIGNEE_OPTIONS}
                selected={filters.assignee}
                onChange={val => setFilter({ assignee: val })}
            />

            <div className="flex items-center gap-1.5">
                <input
                    type="date"
                    value={filters.dateFrom}
                    onChange={e => setFilter({ dateFrom: e.target.value })}
                    className="bg-slate-800/60 border border-slate-700/50 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500/50 cursor-pointer"
                />
                <span className="text-slate-600 text-xs">–</span>
                <input
                    type="date"
                    value={filters.dateTo}
                    onChange={e => setFilter({ dateTo: e.target.value })}
                    className="bg-slate-800/60 border border-slate-700/50 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-blue-500/50 cursor-pointer"
                />
            </div>

            {hasFilters && (
                <button
                    onClick={clearFilters}
                    className="ml-auto flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-400/50 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-all duration-200 animate-fade-in"
                >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    Clear All Filters
                </button>
            )}
        </div>
    );
};
