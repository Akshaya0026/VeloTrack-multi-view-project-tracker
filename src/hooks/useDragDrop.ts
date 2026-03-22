import { useRef, useCallback, useEffect } from 'react';
import { create } from 'zustand';
import type { Task, Status } from '../types';
import { useTaskStore } from '../store/useTaskStore';

interface DragState {
    dragging: Task | null;
    sourceColumnId: Status | null;
    overColumnId: Status | null;
    ghostEl: HTMLElement | null;
    placeholderEl: HTMLElement | null;
    originX: number;
    originY: number;
    offsetX: number;
    offsetY: number;
    startX: number;
    startY: number;
}

// Global drag state via a simple ref-based approach
// We use a module-level store so any component can read it
interface DragStore {
    draggingTaskId: string | null;
    overColumnId: Status | null;
    setDragging: (id: string | null) => void;
    setOverColumn: (id: Status | null) => void;
}

export const useDragStore = create<DragStore>((set) => ({
    draggingTaskId: null,
    overColumnId: null,
    setDragging: (id) => set({ draggingTaskId: id }),
    setOverColumn: (id) => set({ overColumnId: id }),
}));

function createGhost(card: HTMLElement): HTMLElement {
    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.style.cssText = `
    position: fixed;
    pointer-events: none;
    z-index: 9999;
    width: ${card.offsetWidth}px;
    opacity: 0.75;
    transform: rotate(2deg) scale(1.02);
    box-shadow: 0 20px 60px rgba(0,0,0,0.5);
    transition: none;
    border-radius: 12px;
    left: -9999px;
    top: -9999px;
    will-change: transform;
  `;
    document.body.appendChild(ghost);
    return ghost;
}

function createPlaceholder(height: number): HTMLElement {
    const ph = document.createElement('div');
    ph.style.cssText = `
    height: ${height}px;
    border: 2px dashed rgba(99,102,241,0.5);
    border-radius: 12px;
    background: rgba(99,102,241,0.05);
    margin: 4px 0;
    pointer-events: none;
    flex-shrink: 0;
  `;
    ph.setAttribute('data-placeholder', 'true');
    return ph;
}

export function useDragDrop(task: Task, cardRef: React.RefObject<HTMLElement | null>) {
    const dragState = useRef<DragState>({
        dragging: null,
        sourceColumnId: null,
        overColumnId: null,
        ghostEl: null,
        placeholderEl: null,
        originX: 0,
        originY: 0,
        offsetX: 0,
        offsetY: 0,
        startX: 0,
        startY: 0,
    });

    const { updateTaskStatus } = useTaskStore();
    const { setDragging, setOverColumn } = useDragStore();

    const moveGhost = useCallback((x: number, y: number) => {
        const s = dragState.current;
        if (s.ghostEl) {
            s.ghostEl.style.left = `${x - s.offsetX}px`;
            s.ghostEl.style.top = `${y - s.offsetY}px`;
        }

        // Detect which column is under cursor
        if (s.ghostEl) s.ghostEl.style.pointerEvents = 'none';
        const el = document.elementFromPoint(x, y);
        if (s.ghostEl) s.ghostEl.style.pointerEvents = 'none';

        const colEl = el?.closest('[data-column-id]') as HTMLElement | null;
        const colId = colEl?.getAttribute('data-column-id') as Status | null;
        if (colId !== s.overColumnId) {
            s.overColumnId = colId;
            setOverColumn(colId);
        }
    }, [setOverColumn]);

    const startDrag = useCallback((clientX: number, clientY: number) => {
        const card = cardRef.current;
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const s = dragState.current;

        s.dragging = task;
        s.sourceColumnId = task.status;
        s.overColumnId = task.status;
        s.startX = clientX;
        s.startY = clientY;
        s.offsetX = clientX - rect.left;
        s.offsetY = clientY - rect.top;
        s.originX = rect.left;
        s.originY = rect.top;

        // Create ghost
        s.ghostEl = createGhost(card);
        s.ghostEl.style.left = `${rect.left}px`;
        s.ghostEl.style.top = `${rect.top}px`;

        // Create placeholder
        s.placeholderEl = createPlaceholder(rect.height);
        card.parentElement?.insertBefore(s.placeholderEl, card);
        card.style.display = 'none';

        setDragging(task.id);
        setOverColumn(task.status);
    }, [task, cardRef, setDragging, setOverColumn]);

    const endDrag = useCallback((clientX: number, clientY: number) => {
        const s = dragState.current;
        if (!s.dragging) return;

        // Get final column
        if (s.ghostEl) s.ghostEl.style.pointerEvents = 'none';
        const el = document.elementFromPoint(clientX, clientY);
        const colEl = el?.closest('[data-column-id]') as HTMLElement | null;
        const targetColId = colEl?.getAttribute('data-column-id') as Status | null;

        const card = cardRef.current;

        if (targetColId && s.sourceColumnId) {
            // Valid drop
            updateTaskStatus(task.id, targetColId);
            s.ghostEl?.remove();
            s.placeholderEl?.remove();
            if (card) card.style.display = '';
        } else {
            // Snap back
            const originX = s.originX;
            const originY = s.originY;
            if (s.ghostEl) {
                s.ghostEl.style.transition = 'left 0.25s ease-out, top 0.25s ease-out, opacity 0.25s';
                s.ghostEl.style.left = `${originX}px`;
                s.ghostEl.style.top = `${originY}px`;
                s.ghostEl.style.opacity = '0';
                setTimeout(() => {
                    s.ghostEl?.remove();
                    s.placeholderEl?.remove();
                    if (card) card.style.display = '';
                }, 260);
            }
        }

        s.dragging = null;
        s.sourceColumnId = null;
        s.overColumnId = null;
        s.ghostEl = null;
        s.placeholderEl = null;

        setDragging(null);
        setOverColumn(null);
    }, [task, cardRef, updateTaskStatus, setDragging, setOverColumn]);

    const onPointerDown = useCallback((e: React.PointerEvent) => {
        if (e.button !== 0 && e.pointerType !== 'touch') return;
        e.preventDefault();

        const card = cardRef.current;
        if (!card) return;

        startDrag(e.clientX, e.clientY);

        const handlePointerMove = (e: PointerEvent) => {
            e.preventDefault();
            moveGhost(e.clientX, e.clientY);
        };

        const handlePointerUp = (e: PointerEvent) => {
            endDrag(e.clientX, e.clientY);
            document.removeEventListener('pointermove', handlePointerMove);
            document.removeEventListener('pointerup', handlePointerUp);
        };

        document.addEventListener('pointermove', handlePointerMove, { passive: false });
        document.addEventListener('pointerup', handlePointerUp);
    }, [startDrag, moveGhost, endDrag, cardRef]);

    return { onPointerDown };
}
