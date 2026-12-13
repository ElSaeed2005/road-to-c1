import { useCallback, useEffect, useRef, useState } from 'react';
import { ProgressRow, SHARED_SYNC, fetchProgress, flushQueue, queueRow, readQueue, upsertProgress } from './supabase';

export type SyncStatus = 'loading' | 'synced' | 'saving' | 'offline' | 'local';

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

const STAMP_KEY = 'enpl.sync.stamps.v1';

export function readStamps(): Record<string, number> {
    try {
        const raw = localStorage.getItem(STAMP_KEY);
        return raw ? (JSON.parse(raw) as Record<string, number>) : {};
    } catch (err) {
        return {};
    }
}

function writeStamps(map: Record<string, number>): void {
    try {
        localStorage.setItem(STAMP_KEY, JSON.stringify(map));
    } catch (err) {
        /* storage blocked */
    }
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
    const stamps = useRef<Record<string, number>>(readStamps());
    const [tick, setTick] = useState(0);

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
        if (!SHARED_SYNC) { setStatus('local'); return; }
        if (!ready) return;
        void pull();
    }, [ready, pull]);

    useEffect(() => {
        if (!SHARED_SYNC) return;
        const onOnline = () => { void pull(); };
        window.addEventListener('online', onOnline);
        return () => window.removeEventListener('online', onOnline);
    }, [pull]);

    useEffect(() => {
        if (!SHARED_SYNC) return;
        if (!ready) return;
        const pending = rows.filter((r) => pushed.current[rowKey(r)] !== rowSig(r));
        if (!pending.length) return;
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
                stamps.current[rowKey(r)] = Date.now();
            }
            setStatus(ok ? 'synced' : 'offline');
            setAt(clockAr());
            writeStamps(stamps.current);
            setQueued(readQueue().length);
            setTick((t) => t + 1);
        }, 600);
        return () => window.clearTimeout(id);
    }, [rows, ready, tick]);

    return { status, at, queued, remote, stamps: stamps.current, refresh: pull };
}
