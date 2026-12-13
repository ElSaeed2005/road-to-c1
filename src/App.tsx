import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Closing, FileCard, Header, Link, Route, Routes, TextLink, useLocalState } from '@instinct/files';
import { DAYS, Day, END, TOTAL, ar, arIsoDate, dayIndex, todayISO } from './lib';
import { BACKEND_NOTION_URL, DRIVE_URL, NOTION_URL, YALLA_LABEL, YALLA_URL } from './config';
import { TodayView } from './today';
import { PlanView } from './planview';
import { SourcesView } from './sources';
import { NotesView } from './notes';
import { AppsView } from './apps';
import { BackgroundPanel, backgroundUrl } from './backgrounds';
import { BackendView, isBackendDay } from './backend';
import { SHARED_SYNC, cairoWeekday, type ProgressRow } from './supabase';
import { readStamps, useProgressSync } from './sync';
import { PeerSection } from './peer';
import { TopBar } from './topbar';
import { AmbienceOverlay, ExperiencePanel, useAmbience, type Ambience } from './experience';

const PROFILES = [
    { id: 'mohamed', name: 'محمد' },
    { id: 'ayman', name: 'أيمن' },
];

/* user_name in Supabase is english: the table has a check constraint on these two values. */
const PROFILE_NAME: Record<string, string> = { mohamed: 'mohamed', ayman: 'ayman' };

const BUILD_ID: string = typeof window !== 'undefined' ? ((window as any).__ENPL_BUILD__ || '') : '';

export function App() {
    const [today, setToday] = useState<number>(() => dayIndex(todayISO()));
    useEffect(() => {
        const tick = () => setToday(dayIndex(todayISO()));
        const id = window.setInterval(tick, 30000);
        window.addEventListener('focus', tick);
        return () => {
            window.clearInterval(id);
            window.removeEventListener('focus', tick);
        };
    }, []);

    const [settings, setSettings, savedSettings] = useLocalState<any>('enpl.settings.v2', { profile: 'mohamed', theme: 'light' });
    const profile: string = (settings && settings.profile) || 'mohamed';
    const theme: string = (settings && settings.theme) || 'light';
    const bgBy: Record<string, string> = (settings && settings.bgBy) || {};
    const background: string = bgBy[profile] || '';
    const [bgOpen, setBgOpen] = useState(false);
    const [sessionHours, setSessionHours] = useState(0);
    const [expOpen, setExpOpen] = useState(false);
    const customBgInput = useRef<HTMLInputElement | null>(null);
    const customAudioInput = useRef<HTMLInputElement | null>(null);
    const mode: string = (settings && settings.mode) || 'normal';
    const ambience: Ambience = (settings && settings.ambience) || 'none';
    const volume: number = typeof settings?.volume === 'number' ? settings.volume : 0.5;
    const playing: boolean = !!(settings && settings.playing);
    const customBg: string = (settings && settings.customBg) || '';
    const customAudio: string = (settings && settings.customAudio) || '';
    const customAudioName: string = (settings && settings.customAudioName) || '';
    const setProfile = (id: string) => setSettings({ ...settings, profile: id });
    const setTheme = (t: string) => setSettings({ ...settings, theme: t });
    const setBackground = (id: string) => setSettings({ ...settings, bgBy: { ...bgBy, [profile]: id } });
    const [doneMohamed, setDoneMohamed, savedMohamed] = useLocalState<Record<string, boolean>>('enpl.done.mohamed.v1', {});
    const [doneAyman, setDoneAyman, savedAyman] = useLocalState<Record<string, boolean>>('enpl.done.ayman.v1', {});
    const [backendMohamed, setBackendMohamed, savedBackendMohamed] = useLocalState<Record<string, boolean>>('enpl.backend.mohamed.v1', {});
    const [backendAyman, setBackendAyman, savedBackendAyman] = useLocalState<Record<string, boolean>>('enpl.backend.ayman.v1', {});

    useEffect(() => {
        if (document.getElementById('enpl-favicon')) return;
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
            + '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
            + '<stop offset="0" stop-color="#22c55e"/><stop offset="1" stop-color="#12924f"/>'
            + '</linearGradient></defs>'
            + '<rect width="64" height="64" rx="16" fill="url(#g)"/>'
            + '<text x="32" y="43" font-family="ui-monospace,Menlo,monospace" font-size="26" font-weight="900"'
            + ' fill="#ffffff" text-anchor="middle">\u00a21</text></svg>';
        const link = document.createElement('link');
        link.id = 'enpl-favicon';
        link.rel = 'icon';
        link.type = 'image/svg+xml';
        link.href = 'data:image/svg+xml,' + encodeURIComponent(svg);
        document.head.appendChild(link);
    }, []);

    useEffect(() => {
        if (document.getElementById('enpl-fonts')) return;
        const pre = document.createElement('link');
        pre.rel = 'preconnect';
        pre.href = 'https://fonts.gstatic.com';
        pre.crossOrigin = 'anonymous';
        const link = document.createElement('link');
        link.id = 'enpl-fonts';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@600;700&display=swap';
        document.head.appendChild(pre);
        document.head.appendChild(link);
    }, []);

    useEffect(() => {
        const url = backgroundUrl(background);
        const root = document.body;
        if (url && !customBg) {
            const img = new Image();
            img.src = url;
            root.style.setProperty('--enpl-bg', `url("${url}")`);
            root.classList.add('enpl-has-bg');
        } else if (!customBg) {
            root.style.removeProperty('--enpl-bg');
            root.classList.remove('enpl-has-bg');
        }
    }, [background, customBg]);

    useEffect(() => {
        const b = document.body;
        b.classList.toggle('enpl-focus', mode === 'meditation');
        b.classList.toggle('enpl-comfort', mode === 'comfort');
    }, [mode]);

    useEffect(() => {
        const root = document.body;
        if (customBg) {
            root.style.setProperty('--enpl-bg', `url("${customBg}")`);
            root.classList.add('enpl-has-bg');
        }
    }, [customBg]);

    useAmbience(ambience, playing, volume, customAudio);

    useEffect(() => {
        const light = theme === 'light';
        document.body.classList.toggle('enpl-light', light);
        document.documentElement.classList.toggle('enpl-light', light);
    }, [theme]);

    const isAyman = profile === 'ayman';
    const backendDone = isAyman ? backendAyman : backendMohamed;
    const setBackendDone = isAyman ? setBackendAyman : setBackendMohamed;
    const backendSaved = isAyman ? savedBackendAyman : savedBackendMohamed;
    const backendToday = todayISO();
    const backendIsToday = isBackendDay(cairoWeekday());
    const toggleBackend = () => {
        if (!backendSaved.ready || !backendIsToday) return;
        const next = { ...backendDone };
        if (next[backendToday]) delete next[backendToday];
        else next[backendToday] = true;
        setBackendDone(next);
    };
    const done = isAyman ? doneAyman : doneMohamed;
    const setDone = isAyman ? setDoneAyman : setDoneMohamed;
    const saved = isAyman ? savedAyman : savedMohamed;

    const myName = isAyman ? PROFILE_NAME.ayman : PROFILE_NAME.mohamed;
    const rows = useMemo<ProgressRow[]>(() => {
        const out: ProgressRow[] = [];
        const byDay = new Map<number, string[]>();
        Object.keys(done).forEach((key) => {
            if (!done[key]) return;
            const parts = key.split(':');
            const n = Number(parts[0]);
            if (!n || !DAYS[n - 1]) return;
            if (parts.length === 2) {
                if (!byDay.has(n)) byDay.set(n, []);
                byDay.get(n)!.push(parts[1]);
            } else {
                byDay.set(n, DAYS[n - 1].tasks.map((_, i) => String(i)));
            }
        });
        byDay.forEach((list, n) => {
            const day = DAYS[n - 1];
            out.push({
                user_name: myName,
                day: day.date,
                track: 'english',
                tasks_done: list.slice().sort((a, b) => Number(a) - Number(b)),
                tasks_total: day.tasks.length,
            });
        });
        Object.keys(backendDone).forEach((dateIso) => {
            if (!backendDone[dateIso]) return;
            out.push({ user_name: myName, day: dateIso, track: 'backend', tasks_done: ['0'], tasks_total: 1 });
        });
        /* days we already wrote to the server but have since cleared locally:
           send an empty row so the server does not keep the old marks */
        const present = new Set(out.map((r) => `${r.day}|${r.track}`));
        Object.keys(readStamps()).forEach((key) => {
            const [who, day, track] = key.split('|');
            if (who !== myName || !day || !track) return;
            if (present.has(`${day}|${track}`)) return;
            if (track === 'english') {
                const d = DAYS.find((x) => x.date === day);
                if (!d) return;
                out.push({ user_name: myName, day, track: 'english', tasks_done: [], tasks_total: d.tasks.length });
            } else {
                out.push({ user_name: myName, day, track: 'backend', tasks_done: [], tasks_total: 1 });
            }
        });
        return out;
    }, [done, backendDone, myName]);
    const sync = useProgressSync(rows, saved.ready);

    const mergedSig = useRef('');
    useEffect(() => {
        if (!sync.remote.length || !savedMohamed.ready || !savedAyman.ready) return;
        const sig = JSON.stringify(sync.remote.map((r) => [r.user_name, r.day, r.track, (r.tasks_done || []).slice().sort()]));
        if (sig === mergedSig.current) return;
        mergedSig.current = sig;
        const m: Record<string, boolean> = { ...doneMohamed };
        const a: Record<string, boolean> = { ...doneAyman };
        const bm: Record<string, boolean> = { ...backendMohamed };
        const ba: Record<string, boolean> = { ...backendAyman };
        let mChanged = false, aChanged = false, bmChanged = false, baChanged = false;
        sync.remote.forEach((r) => {
            const mineM = r.user_name === PROFILE_NAME.mohamed;
            const mineA = r.user_name === PROFILE_NAME.ayman;
            if (!mineM && !mineA) return;
            /* an empty row means the day was cleared (on the other device or on the
               server): drop the cached marks here too, otherwise this device pushes
               them straight back up and the clear never sticks. */
            const cleared = !(r.tasks_done || []).length;
            /* a row we just wrote ourselves must not be merged back over a local change */
            const stamp = sync.stamps[`${r.user_name}|${r.day}|${r.track}`];
            const remoteAt = r.updated_at ? Date.parse(r.updated_at) : 0;
            if (!cleared && stamp && remoteAt && remoteAt <= stamp) return;
            if (r.track === 'backend') {
                const target = mineM ? bm : ba;
                if (cleared) {
                    if (target[r.day]) {
                        delete target[r.day];
                        if (mineM) bmChanged = true; else baChanged = true;
                    }
                    return;
                }
                if (!target[r.day]) {
                    target[r.day] = true;
                    if (mineM) bmChanged = true; else baChanged = true;
                }
                return;
            }
            const day = DAYS.find((d) => d.date === r.day);
            if (!day) return;
            const target = mineM ? m : a;
            if (cleared) {
                let hit = false;
                day.tasks.forEach((_, i) => {
                    const key = `${day.n}:${i}`;
                    if (target[key]) { delete target[key]; hit = true; }
                });
                if (target[String(day.n)]) { delete target[String(day.n)]; hit = true; }
                if (hit) { if (mineM) mChanged = true; else aChanged = true; }
                return;
            }
            (r.tasks_done || []).forEach((idx) => {
                const key = `${day.n}:${idx}`;
                if (!target[key]) {
                    target[key] = true;
                    if (mineM) mChanged = true; else aChanged = true;
                }
            });
        });
        if (mChanged) setDoneMohamed(m);
        if (aChanged) setDoneAyman(a);
        if (bmChanged) setBackendMohamed(bm);
        if (baChanged) setBackendAyman(ba);
    }, [sync.remote, doneMohamed, doneAyman, backendMohamed, backendAyman, savedMohamed.ready, savedAyman.ready, setDoneMohamed, setDoneAyman, setBackendMohamed, setBackendAyman]);

    const syncText = sync.status === 'local'
        ? 'محفوظ على الجهاز ده · المزامنة المشتركة متوقفة مؤقتًا'
        : sync.status === 'loading'
        ? 'بيجيب التقدم المشترك…'
        : sync.status === 'saving'
            ? 'بيحفظ على السيرفر…'
            : sync.status === 'offline'
                ? `أوفلاين · ${ar(sync.queued)} في الطابور وهيتزامن لوحده`
                : `متزامن · آخر حفظ ${sync.at}`;

    const toggle = (key: string) => {
        if (!saved.ready) return;
        const next = { ...done };
        if (next[key]) delete next[key];
        else next[key] = true;
        setDone(next);
    };

    const finishDay = (day: Day) => {
        if (!saved.ready) return;
        const next = { ...done };
        next[String(day.n)] = true;
        day.tasks.forEach((_, i) => { next[`${day.n}:${i}`] = true; });
        setDone(next);
    };

    const inRange = today >= 1 && today <= TOTAL;
    const fact = inRange
        ? `يوم ${ar(today)} من ${ar(TOTAL)} · ${ar(DAYS[today - 1].dayNum)} ${DAYS[today - 1].mon}`
        : today > TOTAL ? 'الخطة خلصت' : 'الخطة لسه بادئة';

    const readAsDataUrl = (file: File, limitMb: number, done: (url: string) => void) => {
        if (file.size > limitMb * 1024 * 1024) {
            window.alert(`الملف كبير. أقصى حجم ${limitMb} ميجا.`);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => done(String(reader.result || ''));
        reader.readAsDataURL(file);
    };

    const extraControls = <>
        <button
            type="button"
            className={`enpl-chip${bgOpen ? ' is-on' : ''}`}
            aria-expanded={bgOpen}
            onClick={() => setBgOpen((v) => !v)}
        >خلفية طبيعية</button>
        <button type="button" className="enpl-chip" onClick={() => customBgInput.current && customBgInput.current.click()}>
            {customBg ? 'تغيير الخلفية الخاصة' : 'خلفية خاصة'}
        </button>
        <button type="button" className="enpl-chip" onClick={() => customAudioInput.current && customAudioInput.current.click()}>رفع صوت خاص</button>
        <button
            type="button"
            className={`enpl-chip${expOpen ? ' is-on' : ''}`}
            aria-expanded={expOpen}
            onClick={() => setExpOpen((v) => !v)}
        >لوحة الجو</button>
        <input
            ref={customBgInput}
            type="file"
            accept="image/*"
            className="enpl-hidden-input"
            onChange={(e) => {
                const f = e.target.files && e.target.files[0];
                if (f) readAsDataUrl(f, 3, (url) => setSettings({ ...settings, customBg: url }));
                e.target.value = '';
            }}
        />
        <input
            ref={customAudioInput}
            type="file"
            accept="audio/*"
            className="enpl-hidden-input"
            onChange={(e) => {
                const f = e.target.files && e.target.files[0];
                if (f) readAsDataUrl(f, 4, (url) => setSettings({ ...settings, customAudio: url, customAudioName: f.name, playing: true }));
                e.target.value = '';
            }}
        />
    </>;

    return <FileCard lang="ar" dir="rtl">
        <AmbienceOverlay ambience={ambience} />
        <div className="enpl-root">
            <TopBar onSessionMinutes={setSessionHours} />
            <Header
                title="خطة الإنجليزي: من A2 لـ C1"
                fact={fact}
                intro={`ساعتين ونص في اليوم، ${ar(TOTAL)} يوم، لحد ${arIsoDate(END)}. كل المصادر فيها مجانية، مفيش حاجة لازم تدفع فيها.`}
            />
            <nav className="enpl-nav" aria-label="صفحات الخطة">
                <Link to="/">النهاردة</Link>
                <Link to="/plan">الخطة كاملة</Link>
                <Link to="/sources">المصادر</Link>
                <Link to="/tools">الأدوات</Link>
                <Link to="/notes">نوشن</Link>
                <Link to="/backend">الباك اند</Link>
            </nav>
            <Route path="/" element={<section className="enpl-pinned" aria-label="لينكات مثبتة">
                <div className="enpl-pinned-head">
                    <span className="enpl-pinned-title">لينكات مثبتة</span>
                    <span className="enpl-pinned-note">أهم ٤ حاجات بتفتحها كل يوم</span>
                </div>
                <div className="enpl-pinned-grid">
                    {NOTION_URL ? <a className="enpl-pin is-plan" href={NOTION_URL} target="_blank" rel="noopener noreferrer">
                        <span className="enpl-pin-kicker">نوشن</span>
                        <span className="enpl-pin-label">خطة الإنجليزي كاملة</span>
                        <span className="enpl-pin-sub">٢٣٢ يوم بالتفصيل</span>
                    </a> : null}
                    {BACKEND_NOTION_URL ? <a className="enpl-pin is-backend" href={BACKEND_NOTION_URL} target="_blank" rel="noopener noreferrer">
                        <span className="enpl-pin-kicker">باك اند</span>
                        <span className="enpl-pin-label">ملف الباك اند</span>
                        <span className="enpl-pin-sub">.NET · الأحد والأربع والجمعة</span>
                    </a> : null}
                    {DRIVE_URL ? <a className="enpl-pin is-drive" href={DRIVE_URL} target="_blank" rel="noopener noreferrer">
                        <span className="enpl-pin-kicker">درايف</span>
                        <span className="enpl-pin-label">تسجيلاتي الشهرية</span>
                        <span className="enpl-pin-sub">فولدر لكل شهر</span>
                    </a> : null}
                    <a className="enpl-pin is-yalla" href={YALLA_URL} target="_blank" rel="noopener noreferrer">
                        <span className="enpl-pin-kicker">مجاني</span>
                        <span className="enpl-pin-label">{YALLA_LABEL}</span>
                        <span className="enpl-pin-sub">تسويق وAI</span>
                    </a>
                </div>
            </section>} />
            <div className="enpl-controls">
                <div className="enpl-seg" role="group" aria-label="البروفايل">
                    {PROFILES.map((p) => <button
                        key={p.id}
                        type="button"
                        className={`enpl-seg-btn${profile === p.id ? ' is-on' : ''}`}
                        aria-pressed={profile === p.id}
                        onClick={() => { if (savedSettings.ready) setProfile(p.id); }}
                    >{p.name}</button>)}
                </div>
                <div className="enpl-controls-end">
                    {extraControls}
                    <button
                        type="button"
                        className="enpl-chip enpl-theme"
                        aria-pressed={theme !== 'light'}
                        onClick={() => { if (savedSettings.ready) setTheme(theme === 'light' ? 'dark' : 'light'); }}
                    >{theme === 'light' ? 'وضع دارك' : 'وضع فاتح'}</button>
                </div>
            </div>
            <div className={`enpl-sync is-${sync.status}`} role="status" aria-live="polite">
                <span className="enpl-sync-dot" aria-hidden="true" />
                <span className="enpl-sync-text">{syncText}</span>
                {sync.status === 'offline'
                    ? <button type="button" className="enpl-sync-retry" onClick={() => { void sync.refresh(); }}>جرّب تاني</button>
                    : null}
            </div>
            {expOpen ? <ExperiencePanel
                state={{
                    ambience,
                    volume,
                    playing,
                    customAudioName,
                    onAmbience: (a) => setSettings({ ...settings, ambience: a, playing: a !== 'none' }),
                    onVolume: (v) => setSettings({ ...settings, volume: v }),
                    onPlaying: (v) => setSettings({ ...settings, playing: v }),
                    onCustomAudio: (f) => readAsDataUrl(f, 4, (url) => setSettings({ ...settings, customAudio: url, customAudioName: f.name, playing: true })),
                    onClearAudio: () => setSettings({ ...settings, customAudio: '', customAudioName: '', playing: false }),
                }}
                onClose={() => setExpOpen(false)}
                onNatural={() => { setExpOpen(false); setBgOpen(true); }}
            /> : null}
            {bgOpen ? <BackgroundPanel
                value={background}
                onPick={(id) => { if (savedSettings.ready) setBackground(id); }}
                onClose={() => setBgOpen(false)}
            /> : null}
            <Routes>
                <Route path="/" element={<>
                    <TodayView
                        today={today}
                        done={done}
                        saved={saved}
                        toggle={toggle}
                        finishDay={finishDay}
                        backend={{
                            dateIso: backendToday,
                            done: backendIsToday ? !!backendDone[backendToday] : false,
                            onToggle: toggleBackend,
                            locked: !backendIsToday,
                        }}
                    />
                    <PeerSection rows={sync.remote} profile={profile} />
                </>} />
                <Route path="/plan" element={<PlanView today={today} done={done} />} />
                <Route path="/sources" element={<SourcesView />} />
                <Route path="/tools" element={<AppsView />} />
                <Route path="/notes" element={<NotesView today={today} done={done} />} />
                <Route path="/backend" element={<BackendView doneDays={backendDone} />} />
            </Routes>
            <div className="enpl-foot">
                <Link to="/">النهاردة</Link>
                <Link to="/plan">الخطة كاملة</Link>
                <Link to="/sources">المصادر</Link>
                <Link to="/tools">الأدوات</Link>
                <Link to="/notes">نوشن</Link>
                <Link to="/backend">الباك اند</Link>
                {BUILD_ID ? <span className="enpl-foot-off">نسخة {BUILD_ID}</span> : null}
                <TextLink href={YALLA_URL}>{YALLA_LABEL}</TextLink>
                {BACKEND_NOTION_URL
                    ? <TextLink href={BACKEND_NOTION_URL}>ملف الباك اند</TextLink>
                    : <span className="enpl-foot-off">ملف الباك اند · خاص</span>}
                {DRIVE_URL
                    ? <TextLink href={DRIVE_URL}>تسجيلاتي على درايف</TextLink>
                    : <span className="enpl-foot-off">تسجيلاتي على درايف · خاص</span>}
            </div>
            <Closing>{SHARED_SYNC ? 'الخطة واللينكات اتعملت واتأكدت يوم ١٢ ديسمبر ٢٠٢٦. التقدم محفوظ على الجهاز وبيتزامن بين الجهازين على السيرفر.' : 'الخطة واللينكات اتعملت واتأكدت يوم ١٢ ديسمبر ٢٠٢٦. التقدم محفوظ على الجهاز ده لوحده دلوقتي، والمزامنة المشتركة متوقفة مؤقتًا.'}</Closing>
        </div>
    </FileCard>;
}
