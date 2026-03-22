import React, { useEffect } from 'react';
import { Header } from './Header';
import { FilterBar } from '../filters/FilterBar';
import { KanbanView } from '../kanban/KanbanView';
import { ListView } from '../list/ListView';
import { TimelineView } from '../timeline/TimelineView';
import { useTaskStore } from '../../store/useTaskStore';
import { useCollabStore } from '../../store/useCollabStore';

export const AppShell: React.FC = () => {
    const activeView = useTaskStore(s => s.activeView);
    const startSimulation = useCollabStore(s => s.startSimulation);
    const stopSimulation = useCollabStore(s => s.stopSimulation);

    useEffect(() => {
        startSimulation();
        return () => stopSimulation();
    }, [startSimulation, stopSimulation]);

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-slate-950">
            <Header />
            <FilterBar />
            <main className="flex-1 overflow-hidden">
                {activeView === 'kanban' && (
                    <div className="h-full overflow-hidden">
                        <KanbanView />
                    </div>
                )}
                {activeView === 'list' && (
                    <div className="h-full overflow-hidden">
                        <ListView />
                    </div>
                )}
                {activeView === 'timeline' && (
                    <div className="h-full overflow-hidden">
                        <TimelineView />
                    </div>
                )}
            </main>
        </div>
    );
};
