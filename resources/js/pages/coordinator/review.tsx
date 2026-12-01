import { Head, router } from '@inertiajs/react';
import { useEffect } from 'react';
import { ProofViewer } from '@/components/proof-viewer';
import { ReviewRail, type ReviewProps } from '@/components/review-rail';
import { show } from '@/routes/coordinator/review';

export default function Review(props: ReviewProps) {
    const { activity, queue } = props;

    useEffect(() => {
        if (queue.nextId !== null) {
            router.prefetch(
                show.url(queue.nextId),
                { method: 'get' },
                { cacheFor: '1m' },
            );
        }
    }, [queue.nextId]);

    return (
        <>
            <Head title={`Revisão · ${activity.title}`} />
            <div className="grid lg:mx-[calc(50%-50vw)] lg:h-[calc(100svh-58px)] lg:grid-cols-[minmax(0,1fr)_400px] lg:grid-rows-[minmax(0,1fr)]">
                <section
                    aria-label="Comprovante"
                    className="h-[60svh] bg-muted lg:h-full"
                >
                    <ProofViewer proof={activity.proof} />
                </section>
                <ReviewRail key={activity.id} {...props} />
            </div>
        </>
    );
}
