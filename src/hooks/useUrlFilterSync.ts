import { useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTaskStore } from '../store/useTaskStore';
import type { FilterState, Priority, Status } from '../types';

function parseMulti<T extends string>(params: URLSearchParams, key: string): T[] {
    const raw = params.getAll(key);
    return raw as T[];
}

export function useUrlFilterSync() {
    const [searchParams, setSearchParams] = useSearchParams();
    const { filters, setFilter, clearFilters } = useTaskStore();

    // On mount: read URL → set store
    useEffect(() => {
        const urlFilters: FilterState = {
            status: parseMulti<Status>(searchParams, 'status'),
            priority: parseMulti<Priority>(searchParams, 'priority'),
            assignee: parseMulti<string>(searchParams, 'assignee'),
            dateFrom: searchParams.get('dateFrom') ?? '',
            dateTo: searchParams.get('dateTo') ?? '',
        };
        const hasAny = urlFilters.status.length > 0 || urlFilters.priority.length > 0 ||
            urlFilters.assignee.length > 0 || urlFilters.dateFrom || urlFilters.dateTo;
        if (hasAny) {
            setFilter(urlFilters);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run only on mount

    // When filters change → update URL (without navigation)
    useEffect(() => {
        const params = new URLSearchParams();
        filters.status.forEach(s => params.append('status', s));
        filters.priority.forEach(p => params.append('priority', p));
        filters.assignee.forEach(a => params.append('assignee', a));
        if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
        if (filters.dateTo) params.set('dateTo', filters.dateTo);
        setSearchParams(params, { replace: true });
    }, [filters, setSearchParams]);

    return { filters, setFilter, clearFilters };
}
