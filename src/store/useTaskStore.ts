import { create } from 'zustand';
import type { Task, Status, FilterState, SortConfig, SortField, SortDirection, ViewType } from '../types';
import { SEED_TASKS } from '../data/seed';
import { PRIORITY_CONFIG } from '../types';

function comparePriority(a: string, b: string): number {
    const pa = PRIORITY_CONFIG[a as keyof typeof PRIORITY_CONFIG]?.order ?? 99;
    const pb = PRIORITY_CONFIG[b as keyof typeof PRIORITY_CONFIG]?.order ?? 99;
    return pa - pb;
}

export function applyFilters(tasks: Task[], filters: FilterState): Task[] {
    return tasks.filter((t) => {
        if (filters.status.length > 0 && !filters.status.includes(t.status)) return false;
        if (filters.priority.length > 0 && !filters.priority.includes(t.priority)) return false;
        if (filters.assignee.length > 0 && !filters.assignee.includes(t.assigneeId)) return false;
        if (filters.dateFrom && t.dueDate < filters.dateFrom) return false;
        if (filters.dateTo && t.dueDate > filters.dateTo) return false;
        return true;
    });
}

export function applySorting(tasks: Task[], sort: SortConfig): Task[] {
    return [...tasks].sort((a, b) => {
        let cmp = 0;
        if (sort.field === 'title') {
            cmp = a.title.localeCompare(b.title);
        } else if (sort.field === 'priority') {
            cmp = comparePriority(a.priority, b.priority);
        } else if (sort.field === 'dueDate') {
            cmp = a.dueDate.localeCompare(b.dueDate);
        }
        return sort.direction === 'asc' ? cmp : -cmp;
    });
}

const DEFAULT_FILTERS: FilterState = {
    status: [],
    priority: [],
    assignee: [],
    dateFrom: '',
    dateTo: '',
};

interface TaskStore {
    tasks: Task[];
    filters: FilterState;
    activeView: ViewType;
    sortConfig: SortConfig;

    // Actions
    updateTaskStatus: (taskId: string, status: Status) => void;
    updateTask: (taskId: string, updates: Partial<Task>) => void;
    setFilter: (filters: Partial<FilterState>) => void;
    clearFilters: () => void;
    setActiveView: (view: ViewType) => void;
    setSort: (field: SortField, direction?: SortDirection) => void;
    toggleSort: (field: SortField) => void;
    hasActiveFilters: () => boolean;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
    tasks: SEED_TASKS,
    filters: DEFAULT_FILTERS,
    activeView: 'kanban',
    sortConfig: { field: 'dueDate', direction: 'asc' },

    hasActiveFilters: () => {
        const f = get().filters;
        return f.status.length > 0 || f.priority.length > 0 || f.assignee.length > 0 ||
            f.dateFrom !== '' || f.dateTo !== '';
    },

    updateTaskStatus: (taskId, status) =>
        set(state => ({
            tasks: state.tasks.map(t => t.id === taskId ? { ...t, status } : t),
        })),

    updateTask: (taskId, updates) =>
        set(state => ({
            tasks: state.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t),
        })),

    setFilter: (partial) =>
        set(state => ({
            filters: { ...state.filters, ...partial },
        })),

    clearFilters: () => set({ filters: DEFAULT_FILTERS }),

    setActiveView: (view) => set({ activeView: view }),

    setSort: (field, direction) =>
        set(state => ({
            sortConfig: { field, direction: direction ?? state.sortConfig.direction },
        })),

    toggleSort: (field) =>
        set(state => {
            if (state.sortConfig.field === field) {
                return { sortConfig: { field, direction: state.sortConfig.direction === 'asc' ? 'desc' : 'asc' } };
            }
            return { sortConfig: { field, direction: 'asc' } };
        }),
}));
