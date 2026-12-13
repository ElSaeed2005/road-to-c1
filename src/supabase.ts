/* Shared progress between the two people, on Supabase (public REST, publishable key). */

/* Shared sync is OFF until the table has real sign-in: the publishable key is public
   in this bundle, so the server now refuses anonymous reads and writes on purpose.
   Checkmarks stay in localStorage on each device meanwhile. */
export const SHARED_SYNC = false;

export const SUPABASE_URL = 'https://aliawebsdkfsripjuvpy.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_PnDka9bZrem437ZRmHRm6Q_vRZAqemV';

export type Track = 'english' | 'backend';

export type ProgressRow = {
    user_name: string;
    day: string;
    track: Track;
    tasks_done: string[];
    tasks_total: number;
    tasks_completed?: number;
    note?: string | null;
    updated_at?: string;
};

const HEADERS: Record<string, string> = {
    apikey: SUPABASE_KEY,
    Authorization: `Bearer ${SUPABASE_KEY}`,
    'Content-Type': 'application/json',
};

/** Cairo calendar date as YYYY-MM-DD (never UTC). */
export function cairoDate(d: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit',
    }).format(d);
}

export function cairoWeekday(d: Date = new Date()): number {
    const name = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', weekday: 'short' }).format(d);
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(name);
}

export async function fetchProgress(): Promise<ProgressRow[]> {
    const url = `${SUPABASE_URL}/rest/v1/progress?select=user_name,day,track,tasks_done,tasks_total,tasks_completed,note,updated_at&order=day.desc&limit=2000`;
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) throw new Error(`supabase read ${res.status}`);
    return (await res.json()) as ProgressRow[];
}

export async function upsertProgress(row: ProgressRow): Promise<void> {
    const url = `${SUPABASE_URL}/rest/v1/progress?on_conflict=user_name,day,track`;
    const res = await fetch(url, {
        method: 'POST',
        headers: { ...HEADERS, Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify([{ ...row, updated_at: new Date().toISOString() }]),
    });
    if (!res.ok) throw new Error(`supabase write ${res.status}`);
}

/* ---- offline queue: never lose a mark ---- */

const QUEUE_KEY = 'enpl.queue.v1';

type Queued = { row: ProgressRow };

export function readQueue(): ProgressRow[] {
    try {
        const raw = localStorage.getItem(QUEUE_KEY);
        return raw ? (JSON.parse(raw) as Queued[]).map((q) => q.row) : [];
    } catch (err) {
        return [];
    }
}

export function writeQueue(rows: ProgressRow[]): void {
    try {
        localStorage.setItem(QUEUE_KEY, JSON.stringify(rows.map((row) => ({ row }))));
    } catch (err) {
        /* storage full or blocked */
    }
}

export function queueRow(row: ProgressRow): void {
    const rows = readQueue().filter((r) => !(r.user_name === row.user_name && r.day === row.day && r.track === row.track));
    rows.push(row);
    writeQueue(rows);
}

export async function flushQueue(): Promise<number> {
    const rows = readQueue();
    if (!rows.length) return 0;
    const left: ProgressRow[] = [];
    for (const row of rows) {
        try {
            await upsertProgress(row);
        } catch (err) {
            left.push(row);
        }
    }
    writeQueue(left);
    return rows.length - left.length;
}
