import React, { useMemo } from 'react';
import type { Status } from '../../types';
import { KANBAN_COLUMNS } from '../../types';
import { useTaskStore, applyFilters } from '../../store/useTaskStore';
import { KanbanColumn } from './KanbanColumn';
import { useDragStore } from '../../hooks/useDragDrop';

export const KanbanView: React.FC = () => {
    const overColumnId = useDragStore(s => s.overColumnId);
    const allTasks = useTaskStore(s => s.tasks);
    const filters = useTaskStore(s => s.filters);

    // Compute filtered tasks with useMemo to avoid creating new arrays on every render
    const filteredTasks = useMemo(() => applyFilters(allTasks, filters), [allTasks, filters]);

    return (
        <div className="flex gap-4 h-full p-4 overflow-x-auto">
            {KANBAN_COLUMNS.map(col => {
                const columnTasks = filteredTasks.filter(t => t.status === col.id);
                return (
                    <KanbanColumn
                        key={col.id}
                        columnId={col.id}
                        label={col.label}
                        tasks={columnTasks}
                        isDropTarget={overColumnId === col.id}
                    />
                );
            })}
        </div>
    );
};
