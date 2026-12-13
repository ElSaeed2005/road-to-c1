import React from 'react';
import { Link } from '@instinct/files';

const LATIN = /([A-Za-z][A-Za-z0-9&'’./+\-%#]*(?:[ \u00A0]+[A-Za-z0-9/+\-%#&][A-Za-z0-9&'’./+\-%#]*)*)/g;

/**
 * Renders mixed Arabic/English text so the Latin runs keep their order:
 * every Latin run becomes an isolated <bdi>, and the space that joins it to the
 * Arabic before it moves inside that isolation, where it stays visible.
 */
export function Ar({ text }: { text: string }) {
    const parts = String(text).split(LATIN);
    const out: React.ReactNode[] = [];
    for (let i = 0; i < parts.length; i += 1) {
        if (i % 2 === 1) {
            const prev = out.length ? out[out.length - 1] : null;
            if (typeof prev === 'string' && prev.endsWith(' ')) {
                out[out.length - 1] = `${prev.slice(0, -1)}\u00A0`;
            }
            out.push(<bdi key={i}>{parts[i]}</bdi>);
        } else if (parts[i]) {
            out.push(parts[i]);
        }
    }
    out.push('\u200F');
    return <>{out}</>;
}

/** Shown at the top of every sub-page: a route like #/sources must never look
    like the home page with its day card missing. */
export function BackToday() {
    return <div className="enpl-back">
        <Link to="/" className="enpl-back-btn">→ مهام النهاردة</Link>
    </div>;
}

export function Stats({ items }: { items: { label: string; value: string }[] }) {
    return <dl className="enpl-stats">
        {items.map((item) => <div className="enpl-stat" key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
        </div>)}
    </dl>;
}
