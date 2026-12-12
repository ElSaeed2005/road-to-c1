import React, { useEffect, useRef, useState } from 'react';

/* Ambience (wind / rain / fog / snow) and the side panel that drives it.
   The sound is generated with the Web Audio API, so there are no audio files to
   license and nothing to download. */

export type Ambience = 'none' | 'rain' | 'wind' | 'fog' | 'snow';

export const AMBIENCES: { id: Ambience; name: string }[] = [
    { id: 'rain', name: 'مطر' },
    { id: 'wind', name: 'رياح' },
    { id: 'fog', name: 'ضباب' },
    { id: 'snow', name: 'ثلج' },
];

type Engine = { ctx: AudioContext; gain: GainNode; stop: () => void };

function makeNoise(ctx: AudioContext, seconds = 4): AudioBufferSourceNode {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    return src;
}

function buildEngine(ambience: Ambience): Engine | null {
    const Ctor = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!Ctor) return null;
    const ctx: AudioContext = new Ctor();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(ctx.destination);

    const src = makeNoise(ctx);
    const filter = ctx.createBiquadFilter();
    if (ambience === 'rain') {
        filter.type = 'highpass';
        filter.frequency.value = 900;
    } else if (ambience === 'wind') {
        filter.type = 'lowpass';
        filter.frequency.value = 480;
    } else if (ambience === 'fog') {
        filter.type = 'lowpass';
        filter.frequency.value = 260;
    } else {
        filter.type = 'bandpass';
        filter.frequency.value = 3200;
        filter.Q.value = 0.6;
    }
    src.connect(filter);
    filter.connect(gain);
    src.start();

    let lfo: OscillatorNode | null = null;
    if (ambience === 'wind' || ambience === 'fog') {
        lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = ambience === 'wind' ? 0.09 : 0.05;
        lfoGain.gain.value = ambience === 'wind' ? 180 : 90;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
    }

    return {
        ctx,
        gain,
        stop: () => {
            try {
                src.stop();
                if (lfo) lfo.stop();
                ctx.close();
            } catch (err) { /* already closed */ }
        },
    };
}

/** Plays the generated ambience while `on` is true; volume is 0..1. */
export function useAmbience(ambience: Ambience, on: boolean, volume: number, customSrc: string) {
    const engineRef = useRef<Engine | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        const teardown = () => {
            if (engineRef.current) {
                engineRef.current.stop();
                engineRef.current = null;
            }
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
        teardown();
        if (!on) return teardown;

        if (customSrc) {
            const el = new Audio(customSrc);
            el.loop = true;
            el.volume = Math.max(0, Math.min(1, volume));
            el.play().catch(() => undefined);
            audioRef.current = el;
            return teardown;
        }

        if (ambience === 'none') return teardown;
        const engine = buildEngine(ambience);
        if (!engine) return teardown;
        engineRef.current = engine;
        engine.gain.gain.value = Math.max(0, Math.min(1, volume)) * 0.5;
        engine.ctx.resume().catch(() => undefined);
        return teardown;
    }, [ambience, on, customSrc]);

    useEffect(() => {
        if (audioRef.current) audioRef.current.volume = Math.max(0, Math.min(1, volume));
        if (engineRef.current) engineRef.current.gain.gain.value = Math.max(0, Math.min(1, volume)) * 0.5;
    }, [volume]);
}

export function AmbienceOverlay({ ambience }: { ambience: Ambience }) {
    if (ambience === 'none') return null;
    return <div className={`enpl-amb is-${ambience}`} aria-hidden="true">
        <span className="enpl-amb-layer a" />
        <span className="enpl-amb-layer b" />
    </div>;
}

export function ExperiencePanel({ state, onClose, onNatural }: {
    state: {
        ambience: Ambience;
        volume: number;
        playing: boolean;
        customAudioName: string;
        onAmbience: (a: Ambience) => void;
        onVolume: (v: number) => void;
        onPlaying: (v: boolean) => void;
        onCustomAudio: (file: File) => void;
        onClearAudio: () => void;
    };
    onClose: () => void;
    onNatural: () => void;
}) {
    const fileRef = useRef<HTMLInputElement | null>(null);
    useEffect(() => {
        const el = document.querySelector('.enpl-topbar') as HTMLElement | null;
        const set = () => { if (el) document.documentElement.style.setProperty('--enpl-bar-h', el.offsetHeight + 'px'); };
        set();
        const t = window.setTimeout(set, 400);
        window.addEventListener('resize', set);
        return () => { window.clearTimeout(t); window.removeEventListener('resize', set); };
    }, []);
    return <aside className="enpl-exp">
        <div className="enpl-exp-head">
            <span className="enpl-exp-title">لوحة الجو</span>
            <button type="button" className="enpl-bgpanel-close" onClick={onClose} aria-label="اقفل">×</button>
        </div>

        <div className="enpl-exp-block">
            <span className="enpl-exp-label">الجو</span>
            <div className="enpl-exp-chips">
                {AMBIENCES.map((a) => <button
                    key={a.id}
                    type="button"
                    className={`enpl-chip${state.ambience === a.id ? ' is-on' : ''}`}
                    onClick={() => state.onAmbience(a.id)}
                >{a.name}</button>)}
                <button
                    type="button"
                    className={`enpl-chip${state.ambience === 'none' ? ' is-on' : ''}`}
                    onClick={() => state.onAmbience('none')}
                >بدون</button>
            </div>
        </div>

        <div className="enpl-exp-block">
            <span className="enpl-exp-label">الخلفية الطبيعية</span>
            <button type="button" className="enpl-exp-wide" onClick={onNatural}>اختار من الـ٨ خلفيات</button>
        </div>

        <div className="enpl-exp-block">
            <span className="enpl-exp-label">صوت</span>
            <input
                className="enpl-exp-range"
                type="range"
                min={0}
                max={100}
                value={Math.round(state.volume * 100)}
                onChange={(e) => state.onVolume(Number(e.target.value) / 100)}
                aria-label="مستوى الصوت"
            />
            <div className="enpl-exp-row">
                <button
                    type="button"
                    className={`enpl-topbar-btn is-primary${state.playing ? ' is-running' : ''}`}
                    onClick={() => state.onPlaying(!state.playing)}
                >{state.playing ? 'إيقاف الصوت' : 'تشغيل الصوت'}</button>
                <button type="button" className="enpl-topbar-btn" onClick={() => fileRef.current && fileRef.current.click()}>رفع صوت خاص</button>
            </div>
            {state.customAudioName ? <div className="enpl-exp-file">
                <span>{state.customAudioName}</span>
                <button type="button" className="enpl-exp-clear" onClick={state.onClearAudio}>شيل</button>
            </div> : null}
            <input
                ref={fileRef}
                type="file"
                accept="audio/*"
                className="enpl-hidden-input"
                onChange={(e) => {
                    const f = e.target.files && e.target.files[0];
                    if (f) state.onCustomAudio(f);
                    e.target.value = '';
                }}
            />
        </div>
    </aside>;
}
