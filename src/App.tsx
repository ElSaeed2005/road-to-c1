import React, { useEffect, useState } from 'react';
import { Closing, FileCard, Header, Link, Route, Routes, TextLink, useLocalState } from '@instinct/files';
import { DAYS, Day, TOTAL, ar, dayIndex, todayISO } from './lib';
import { BACKEND_NOTION_URL, DRIVE_URL, YALLA_LABEL, YALLA_URL } from './config';
import { TodayView } from './today';
import { PlanView } from './planview';
import { SourcesView } from './sources';
import { NotesView } from './notes';
import { AppsView } from './apps';
import { BackgroundPanel, backgroundUrl } from './backgrounds';
import { BackendCard, BackendView, isBackendDay } from './backend';
import { cairoWeekday } from './supabase';
import { TopBar } from './topbar';

const PROFILES = [
    { id: 'mohamed', name: 'محمد' },
    { id: 'ayman', name: 'أيمن' },
];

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

    const [settings, setSettings, savedSettings] = useLocalState<any>('enpl.settings.v2', { profile: 'mohamed', theme: 'dark' });
    const profile: string = (settings && settings.profile) || 'mohamed';
    const theme: string = (settings && settings.theme) || 'dark';
    const bgBy: Record<string, string> = (settings && settings.bgBy) || {};
    const background: string = bgBy[profile] || '';
    const [bgOpen, setBgOpen] = useState(false);
    const [sessionHours, setSessionHours] = useState(0);
    const setProfile = (id: string) => setSettings({ ...settings, profile: id });
    const setTheme = (t: string) => setSettings({ ...settings, theme: t });
    const setBackground = (id: string) => setSettings({ ...settings, bgBy: { ...bgBy, [profile]: id } });
    const [doneMohamed, setDoneMohamed, savedMohamed] = useLocalState<Record<string, boolean>>('enpl.done.mohamed.v1', {});
    const [doneAyman, setDoneAyman, savedAyman] = useLocalState<Record<string, boolean>>('enpl.done.ayman.v1', {});
    const [backendMohamed, setBackendMohamed, savedBackendMohamed] = useLocalState<Record<string, boolean>>('enpl.backend.mohamed.v1', {});
    const [backendAyman, setBackendAyman, savedBackendAyman] = useLocalState<Record<string, boolean>>('enpl.backend.ayman.v1', {});

    useEffect(() => {
        if (document.getElementById('enpl-fonts')) return;
        const pre = document.createElement('link');
        pre.rel = 'preconnect';
        pre.href = 'https://fonts.gstatic.com';
        pre.crossOrigin = 'anonymous';
        const link = document.createElement('link');
        link.id = 'enpl-fonts';
        link.rel = 'stylesheet';
        link.href = 'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;800;900&family=JetBrains+Mono:wght@500;700&display=swap';
        document.head.appendChild(pre);
        document.head.appendChild(link);
    }, []);

    useEffect(() => {
        const url = backgroundUrl(background);
        const root = document.body;
        if (url) {
            const img = new Image();
            img.src = url;
            root.style.setProperty('--enpl-bg', `url("${url}")`);
            root.classList.add('enpl-has-bg');
        } else {
            root.style.removeProperty('--enpl-bg');
            root.classList.remove('enpl-has-bg');
        }
    }, [background]);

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
        if (!backendSaved.ready) return;
        const next = { ...backendDone };
        if (next[backendToday]) delete next[backendToday];
        else next[backendToday] = true;
        setBackendDone(next);
    };
    const done = isAyman ? doneAyman : doneMohamed;
    const setDone = isAyman ? setDoneAyman : setDoneMohamed;
    const saved = isAyman ? savedAyman : savedMohamed;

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
        ? `يوم ${today} من ${TOTAL} · ${DAYS[today - 1].dayNum} ${DAYS[today - 1].mon}`
        : today > TOTAL ? 'الخطة خلصت' : 'الخطة لسه بادئة';

    return <FileCard lang="ar" dir="rtl">
        <div className="enpl-root">
            <TopBar onSessionMinutes={setSessionHours} />
            <div className="enpl-brand">
                <span className="enpl-brand-mark">A2 → C1</span>
                <span className="enpl-brand-meta">٢٣٢ يوم · ساعتين ونص كل يوم</span>
            </div>
            <Header
                title="خطة الإنجليزي: من A2 لـ C1"
                fact={fact}
                intro="ساعتين ونص في اليوم، ٢٣٢ يوم، لحد ٣١ يوليو ٢٠٢٧. كل المصادر فيها مجانية، مفيش حاجة لازم تدفع فيها."
            />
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
                    <button
                        type="button"
                        className={`enpl-theme${bgOpen ? ' is-open' : ''}`}
                        aria-expanded={bgOpen}
                        onClick={() => setBgOpen((v) => !v)}
                    >خلفيات</button>
                    <button
                        type="button"
                        className="enpl-theme"
                        aria-pressed={theme !== 'light'}
                        onClick={() => { if (savedSettings.ready) setTheme(theme === 'light' ? 'dark' : 'light'); }}
                    >{theme === 'light' ? 'وضع دارك' : 'وضع فاتح'}</button>
                </div>
            </div>
            {bgOpen ? <BackgroundPanel
                value={background}
                onPick={(id) => { if (savedSettings.ready) setBackground(id); }}
                onClose={() => setBgOpen(false)}
            /> : null}
            <Routes>
                <Route path="/" element={<>
                    <TodayView today={today} done={done} saved={saved} toggle={toggle} finishDay={finishDay} />
                    {backendIsToday ? <BackendCard dateIso={backendToday} done={!!backendDone[backendToday]} onToggle={toggleBackend} /> : null}
                </>} />
                <Route path="/plan" element={<PlanView today={today} done={done} />} />
                <Route path="/sources" element={<SourcesView />} />
                <Route path="/tools" element={<AppsView />} />
                <Route path="/notes" element={<NotesView today={today} done={done} />} />
                <Route path="/backend" element={<BackendView doneDays={backendDone} />} />
            </Routes>
            <div className="enpl-foot">
                <Link to="/plan">الخطة كاملة</Link>
                <Link to="/sources">المصادر</Link>
                <Link to="/tools">الأدوات</Link>
                <Link to="/notes">نوشن</Link>
                <Link to="/backend">الباك اند</Link>
                <TextLink href={YALLA_URL}>{YALLA_LABEL}</TextLink>
                {BACKEND_NOTION_URL
                    ? <TextLink href={BACKEND_NOTION_URL}>ملف الباك اند</TextLink>
                    : <span className="enpl-foot-off">ملف الباك اند · خاص</span>}
                {DRIVE_URL
                    ? <TextLink href={DRIVE_URL}>تسجيلاتي على درايف</TextLink>
                    : <span className="enpl-foot-off">تسجيلاتي على درايف · خاص</span>}
            </div>
            <Closing>الخطة واللينكات اتعملت واتأكدت يوم ١٢ ديسمبر ٢٠٢٦. التقدم محفوظ على الجهاز ده لكل بروفايل لوحده.</Closing>
        </div>
    </FileCard>;
}
