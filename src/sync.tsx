import { useCallback, useEffect, useRef, useState } from 'react';
import { ProgressRow, fetchProgress, flushQueue, queueRow, readQueue, upsertProgress } from './supabase';

export type SyncStatus = 'loading' | 'synced' | 'saving' | 'offline';

export function clockAr(): string {
    try {
        return new Intl.DateTimeFormat('ar-EG', {
            timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit',
        }).format(new Date());
    } catch (err) {
        return '';
    }
}

function rowKey(r: ProgressRow): string {
    return `${r.user_name}|${r.day}|${r.track}`;
}

function rowSig(r: ProgressRow): string {
    return JSON.stringify([[...(r.tasks_done || [])].sort(), r.tasks_total]);
}

/** Pushes the active profile's rows to Supabase and keeps an offline queue.
    Reads come back as `remote` so the page can merge what the other side marked. */
export function useProgressSync(rows: ProgressRow[], ready: boolean) {
    const [status, setStatus] = useState<SyncStatus>('loading');
    const [at, setAt] = useState('');
    const [queued, setQueued] = useState(0);
    const [remote, setRemote] = useState<ProgressRow[]>([]);
    const pushed = useRef<Record<string, string>>({});
    const busy = useRef(false);

    const pull = useCallback(async () => {
        try {
            await flushQueue();
            const data = await fetchProgress();
            setRemote(data);
            setStatus('synced');
            setAt(clockAr());
        } catch (err) {
            setStatus('offline');
        }
        setQueued(readQueue().length);
    }, []);

    useEffect(() => {
        if (!ready) return;
        void pull();
    }, [ready, pull]);

    useEffect(() => {
        const onOnline = () => { void pull(); };
        window.addEventListener('online', onOnline);
        return () => window.removeEventListener('online', onOnline);
    }, [pull]);

    useEffect(() => {
        if (!ready || busy.current) return;
        const pending = rows.filter((r) => pushed.current[rowKey(r)] !== rowSig(r));
        if (!pending.length) return;
        busy.current = true;
        setStatus('saving');
        const id = window.setTimeout(async () => {
            let ok = true;
            for (const r of pending) {
                try {
                    await upsertProgress(r);
                    pushed.current[rowKey(r)] = rowSig(r);
                } catch (err) {
                    queueRow(r);
                    pushed.current[rowKey(r)] = rowSig(r);
                    ok = false;
                }
            }
            setStatus(ok ? 'synced' : 'offline');
            setAt(clockAr());
            setQueued(readQueue().length);
            busy.current = false;
        }, 600);
        return () => {
            window.clearTimeout(id);
            busy.current = false;
        };
    }, [rows, ready]);

    return { status, at, queued, remote, refresh: pull };
}
