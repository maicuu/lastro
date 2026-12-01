import { useCallback, useState } from 'react';

export function useElementSize<T extends HTMLElement>(): [
    (node: T | null) => void,
    { width: number; height: number },
] {
    const [size, setSize] = useState({ width: 0, height: 0 });

    const ref = useCallback((node: T | null) => {
        if (!node) {
            return;
        }

        // mede já ao montar: o primeiro quadro pintado usa a largura real
        setSize({ width: node.clientWidth, height: node.clientHeight });

        const observer = new ResizeObserver(([entry]) => {
            setSize({
                width: entry.contentRect.width,
                height: entry.contentRect.height,
            });
        });
        observer.observe(node);

        return () => observer.disconnect();
    }, []);

    return [ref, size];
}
