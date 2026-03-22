import { useState, useCallback, useRef } from 'react';

const BUFFER = 5;

interface UseVirtualScrollOptions {
    itemCount: number;
    itemHeight: number;
    containerHeight: number;
}

interface VirtualScrollResult {
    startIndex: number;
    endIndex: number;
    offsetY: number;
    totalHeight: number;
    onScroll: (e: React.UIEvent<HTMLDivElement>) => void;
}

export function useVirtualScroll({
    itemCount,
    itemHeight,
    containerHeight,
}: UseVirtualScrollOptions): VirtualScrollResult {
    const [scrollTop, setScrollTop] = useState(0);
    const ticking = useRef(false);

    const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        const top = (e.target as HTMLDivElement).scrollTop;
        if (!ticking.current) {
            requestAnimationFrame(() => {
                setScrollTop(top);
                ticking.current = false;
            });
            ticking.current = true;
        }
    }, []);

    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - BUFFER);
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const endIndex = Math.min(itemCount, startIndex + visibleCount + BUFFER * 2);
    const offsetY = startIndex * itemHeight;
    const totalHeight = itemCount * itemHeight;

    return { startIndex, endIndex, offsetY, totalHeight, onScroll };
}
