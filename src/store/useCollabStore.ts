import { create } from 'zustand';
import type { Collaborator } from '../types';
import { SEED_TASKS } from '../data/seed';

const COLLAB_USERS: Collaborator[] = [
    { id: 'c1', name: 'Jordan Miles', initials: 'JM', color: '#a78bfa', taskId: null },
    { id: 'c2', name: 'Sam Nguyen', initials: 'SN', color: '#34d399', taskId: null },
    { id: 'c3', name: 'Riley Patel', initials: 'RP', color: '#fb923c', taskId: null },
];

function getRandomTaskId(): string {
    // Focus on a subset of tasks to make overlaps possible
    const taskPool = SEED_TASKS.slice(0, 50);
    return taskPool[Math.floor(Math.random() * taskPool.length)].id;
}

interface CollabStore {
    collaborators: Collaborator[];
    totalViewers: number;
    intervalId: ReturnType<typeof setInterval> | null;

    startSimulation: () => void;
    stopSimulation: () => void;
    getTaskCollaborators: (taskId: string) => Collaborator[];
}

export const useCollabStore = create<CollabStore>((set, get) => ({
    collaborators: COLLAB_USERS.map(c => ({ ...c, taskId: getRandomTaskId() })),
    totalViewers: COLLAB_USERS.length,
    intervalId: null,

    startSimulation: () => {
        // Clear existing interval
        const existing = get().intervalId;
        if (existing) clearInterval(existing);

        const id = setInterval(() => {
            set(state => {
                // Randomly pick 1-2 collaborators to move
                const numToMove = Math.random() < 0.4 ? 2 : 1;
                const updated = [...state.collaborators];
                for (let i = 0; i < numToMove; i++) {
                    const idx = Math.floor(Math.random() * updated.length);
                    updated[idx] = { ...updated[idx], taskId: getRandomTaskId() };
                }
                return { collaborators: updated };
            });
        }, 3500);

        set({ intervalId: id });
    },

    stopSimulation: () => {
        const id = get().intervalId;
        if (id) clearInterval(id);
        set({ intervalId: null });
    },

    getTaskCollaborators: (taskId: string) => {
        return get().collaborators.filter(c => c.taskId === taskId);
    },
}));
