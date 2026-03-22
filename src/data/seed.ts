import type { Task, User, Priority, Status } from '../types';

export const USERS: User[] = [
    { id: 'u1', name: 'Alice Chen', initials: 'AC', color: '#6366f1' },
    { id: 'u2', name: 'Bob Kumar', initials: 'BK', color: '#f59e0b' },
    { id: 'u3', name: 'Carol Smith', initials: 'CS', color: '#ec4899' },
    { id: 'u4', name: 'David Park', initials: 'DP', color: '#14b8a6' },
    { id: 'u5', name: 'Eva Rodriguez', initials: 'ER', color: '#8b5cf6' },
    { id: 'u6', name: 'Frank Lee', initials: 'FL', color: '#f97316' },
];

const TITLES_VERBS = [
    'Implement', 'Build', 'Refactor', 'Design', 'Fix', 'Optimize', 'Add', 'Remove',
    'Update', 'Migrate', 'Test', 'Review', 'Document', 'Deploy', 'Configure', 'Integrate',
    'Debug', 'Analyse', 'Create', 'Improve', 'Enhance', 'Audit', 'Monitor', 'Setup',
];

const TITLES_NOUNS = [
    'authentication flow', 'user dashboard', 'payment gateway', 'API endpoint',
    'database schema', 'cache layer', 'notification system', 'search module',
    'CI/CD pipeline', 'error handling', 'logging service', 'rate limiter',
    'websocket handler', 'file uploader', 'email templates', 'access control',
    'performance metrics', 'onboarding flow', 'data export', 'feature flags',
    'dark mode toggle', 'mobile navigation', 'admin panel', 'analytics widget',
    'form validation', 'tooltip system', 'modal dialog', 'data table', 'chart component',
    'PDF generator', 'webhook handler', 'session management', 'role permissions',
    'data pipeline', 'sync engine', 'batch processor', 'queue worker', 'scheduler job',
    'health check', 'monitoring dashboard', 'alert system', 'backup service', 'recovery flow',
];

const STATUSES: Status[] = ['todo', 'in-progress', 'in-review', 'done'];
const PRIORITIES: Priority[] = ['Critical', 'High', 'Medium', 'Low'];

// Weighted distribution: Critical 10%, High 25%, Medium 40%, Low 25%
const PRIORITY_WEIGHTS = [0.10, 0.25, 0.40, 0.25];
// Status distribution: todo 30%, in-progress 30%, in-review 20%, done 20%
const STATUS_WEIGHTS = [0.30, 0.30, 0.20, 0.20];

function weightedRandom<T>(items: T[], weights: number[]): T {
    const rand = Math.random();
    let cumulative = 0;
    for (let i = 0; i < items.length; i++) {
        cumulative += weights[i];
        if (rand < cumulative) return items[i];
    }
    return items[items.length - 1];
}

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function addDays(date: Date, days: number): Date {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
}

function toDateString(date: Date): string {
    return date.toISOString().slice(0, 10);
}

function seededId(index: number): string {
    return `task-${String(index).padStart(4, '0')}`;
}

export function generateTasks(count: number = 520): Task[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tasks: Task[] = [];

    // Reserve some specific edge-case tasks first
    // Edge case 1: tasks due today
    for (let i = 0; i < 8; i++) {
        const startDate = addDays(today, -randomInt(3, 14));
        tasks.push({
            id: seededId(i),
            title: `${TITLES_VERBS[i % TITLES_VERBS.length]} ${TITLES_NOUNS[i % TITLES_NOUNS.length]}`,
            status: weightedRandom(STATUSES, STATUS_WEIGHTS),
            priority: weightedRandom(PRIORITIES, PRIORITY_WEIGHTS),
            assigneeId: USERS[i % USERS.length].id,
            startDate: toDateString(startDate),
            dueDate: toDateString(today),
            createdAt: toDateString(addDays(today, -randomInt(15, 60))),
        });
    }

    // Edge case 2: overdue by more than 7 days
    for (let i = 8; i < 28; i++) {
        const daysOverdue = randomInt(8, 45);
        const dueDate = addDays(today, -daysOverdue);
        const startDate = addDays(dueDate, -randomInt(5, 20));
        tasks.push({
            id: seededId(i),
            title: `${TITLES_VERBS[i % TITLES_VERBS.length]} ${TITLES_NOUNS[(i + 5) % TITLES_NOUNS.length]}`,
            status: weightedRandom(['todo', 'in-progress', 'in-review'] as Status[], [0.4, 0.4, 0.2]),
            priority: weightedRandom(PRIORITIES, [0.25, 0.35, 0.30, 0.10]),
            assigneeId: USERS[i % USERS.length].id,
            startDate: toDateString(startDate),
            dueDate: toDateString(dueDate),
            createdAt: toDateString(addDays(dueDate, -randomInt(20, 60))),
        });
    }

    // Edge case 3: tasks without start dates
    for (let i = 28; i < 68; i++) {
        const dueFuture = addDays(today, randomInt(1, 60));
        tasks.push({
            id: seededId(i),
            title: `${TITLES_VERBS[(i * 3) % TITLES_VERBS.length]} ${TITLES_NOUNS[(i * 7) % TITLES_NOUNS.length]}`,
            status: weightedRandom(STATUSES, STATUS_WEIGHTS),
            priority: weightedRandom(PRIORITIES, PRIORITY_WEIGHTS),
            assigneeId: USERS[i % USERS.length].id,
            // No startDate — intentional
            dueDate: toDateString(dueFuture),
            createdAt: toDateString(addDays(today, -randomInt(5, 30))),
        });
    }

    // Fill remaining with standard tasks
    for (let i = 68; i < count; i++) {
        const dueOffsetMin = i % 5 === 0 ? -6 : 1;  // Some slightly overdue (0-6 days)
        const dueOffsetMax = 90;
        const dueOffset = randomInt(dueOffsetMin, dueOffsetMax);
        const dueDate = addDays(today, dueOffset);
        const startDaysBack = randomInt(1, 30);
        const startDate = addDays(dueDate, -startDaysBack);

        const verbIdx = (i * 17 + 3) % TITLES_VERBS.length;
        const nounIdx = (i * 13 + 7) % TITLES_NOUNS.length;

        tasks.push({
            id: seededId(i),
            title: `${TITLES_VERBS[verbIdx]} ${TITLES_NOUNS[nounIdx]}`,
            status: weightedRandom(STATUSES, STATUS_WEIGHTS),
            priority: weightedRandom(PRIORITIES, PRIORITY_WEIGHTS),
            assigneeId: USERS[i % USERS.length].id,
            startDate: toDateString(startDate),
            dueDate: toDateString(dueDate),
            createdAt: toDateString(addDays(today, -randomInt(1, 90))),
        });
    }

    return tasks;
}

// Static seed — generated once at module load
export const SEED_TASKS: Task[] = generateTasks(520);
