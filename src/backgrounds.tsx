import React from 'react';

export type Background = { id: string; name: string; file: string };

/* Photos: public-domain / CC0 / CC BY nature shots (see README for credits).
   Served from public/bg so they live inside the site, not hotlinked. */
export const BACKGROUNDS: Background[] = [
    { id: 'ocean', name: 'بحر', file: 'bg/ocean.jpg' },
    { id: 'mountain', name: 'جبال', file: 'bg/mountain.jpg' },
    { id: 'forest', name: 'غابة', file: 'bg/forest.jpg' },
    { id: 'desert', name: 'صحرا', file: 'bg/desert.jpg' },
    { id: 'night', name: 'ليل ونجوم', file: 'bg/night.jpg' },
    { id: 'lake', name: 'بحيرة', file: 'bg/lake.jpg' },
    { id: 'clouds', name: 'غيوم', file: 'bg/clouds.jpg' },
    { id: 'valley', name: 'وادي', file: 'bg/valley.jpg' },
];

export function backgroundUrl(id: string): string {
    const found = BACKGROUNDS.find((b) => b.id === id);
    if (!found || typeof document === 'undefined') return '';
    return new URL(found.file, document.baseURI).href;
}

export function BackgroundPanel({ value, onPick, onClose }: {
    value: string;
    onPick: (id: string) => void;
    onClose: () => void;
}) {
    return <div className="enpl-bgpanel">
        <div className="enpl-bgpanel-head">
            <span className="enpl-bgpanel-title">اختار خلفية</span>
            <button type="button" className="enpl-bgpanel-close" onClick={onClose} aria-label="اقفل">×</button>
        </div>
        <div className="enpl-bggrid">
            <button
                type="button"
                className={`enpl-bgopt is-none${value ? '' : ' is-on'}`}
                onClick={() => onPick('')}
                aria-pressed={!value}
            ><span>بدون خلفية</span></button>
            {BACKGROUNDS.map((b) => <button
                key={b.id}
                type="button"
                className={`enpl-bgopt${value === b.id ? ' is-on' : ''}`}
                onClick={() => onPick(b.id)}
                aria-pressed={value === b.id}
            >
                <img src={b.file} alt="" loading="lazy" />
                <span>{b.name}</span>
            </button>)}
        </div>
    </div>;
}
