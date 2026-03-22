// Core domain types
export type Priority = 'Critical' | 'High' | 'Medium' | 'Low';
export type Status = 'todo' | 'in-progress' | 'in-review' | 'done';

export interface User {
    id: string;
    name: string;
    initials: string;
    color: string;
}

export interface Task {
    id: string;
    title: string;
    status: Status;
    priority: Priority;
    assigneeId: string;
    startDate?: string; // ISO date string YYYY-MM-DD (optional)
    dueDate: string;    // ISO date string YYYY-MM-DD
    createdAt: string;
}

export interface FilterState {
    status: Status[];
    priority: Priority[];
    assignee: string[];
    dateFrom: string;
    dateTo: string;
}

export type SortField = 'title' | 'priority' | 'dueDate';
export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
    field: SortField;
    direction: SortDirection;
}

export type ViewType = 'kanban' | 'list' | 'timeline';

// Collaboration
export interface Collaborator {
    id: string;
    name: string;
    initials: string;
    color: string;
    taskId: string | null;
}

// Priority display config
export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bgColor: string; borderColor: string; order: number }> = {
    Critical: { label: 'Critical', color: 'text-red-300', bgColor: 'bg-red-500/20', borderColor: 'border-red-500/40', order: 0 },
    High: { label: 'High', color: 'text-orange-300', bgColor: 'bg-orange-500/20', borderColor: 'border-orange-500/40', order: 1 },
    Medium: { label: 'Medium', color: 'text-yellow-300', bgColor: 'bg-yellow-500/20', borderColor: 'border-yellow-500/40', order: 2 },
    Low: { label: 'Low', color: 'text-green-300', bgColor: 'bg-green-500/20', borderColor: 'border-green-500/40', order: 3 },
};

export const PRIORITY_TIMELINE_COLORS: Record<Priority, string> = {
    Critical: '#ef4444',
    High: '#f97316',
    Medium: '#eab308',
    Low: '#22c55e',
};

export const STATUS_CONFIG: Record<Status, { label: string; color: string; bgColor: string }> = {
    'todo': { label: 'To Do', color: 'text-slate-300', bgColor: 'bg-slate-600/50' },
    'in-progress': { label: 'In Progress', color: 'text-blue-300', bgColor: 'bg-blue-600/50' },
    'in-review': { label: 'In Review', color: 'text-purple-300', bgColor: 'bg-purple-600/50' },
    'done': { label: 'Done', color: 'text-green-300', bgColor: 'bg-green-600/50' },
};

export const KANBAN_COLUMNS: { id: Status; label: string }[] = [
    { id: 'todo', label: 'To Do' },
    { id: 'in-progress', label: 'In Progress' },
    { id: 'in-review', label: 'In Review' },
    { id: 'done', label: 'Done' },
];
