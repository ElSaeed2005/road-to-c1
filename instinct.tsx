import React, { createContext, useContext, useEffect, useState } from 'react';

/* Standalone replacement for the hosted-File component layer.
   Same component names and props the plan source already uses. */

/* 12 Dec 2026: the owner wants the Notion page and the Drive folders live in this
   public copy too, so hrefs are no longer filtered. Only a missing href is refused. */
function isPrivate(href?: string): boolean {
    return !href;
}

/* ---------------- router (hash based, works on GitHub Pages) ---------------- */

const RouterCtx = createContext<{ path: string; go: (to: string) => void }>({
    path: '/',
    go: () => undefined,
});

function readPath(): string {
    const hash = window.location.hash.replace(/^#/, '');
    return hash || '/';
}

export function FileRouter({ children }: any) {
    const [path, setPath] = useState<string>(() => readPath());
    useEffect(() => {
        const onHash = () => {
            setPath(readPath());
            window.scrollTo({ top: 0 });
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);
    const go = (to: string) => {
        if (readPath() === to) return;
        window.location.hash = to;
    };
    return <RouterCtx.Provider value={{ path, go }}>{children}</RouterCtx.Provider>;
}

export function Routes({ children }: any) {
    return <>{children}</>;
}

export function Route({ path, element }: any) {
    const ctx = useContext(RouterCtx);
    return ctx.path === path ? <>{element}</> : null;
}

export function Link({ to, children, className }: any) {
    const ctx = useContext(RouterCtx);
    return <a
        className={className}
        href={`#${to}`}
        aria-current={ctx.path === to ? 'page' : undefined}
        onClick={(e: any) => {
            e.preventDefault();
            ctx.go(to);
        }}
    >{children}</a>;
}

/* ---------------- links ---------------- */

function PrivateNote() {
    return <span className="file-off-note"> · خاص</span>;
}

export function TextLink({ href, children, className }: any) {
    if (isPrivate(href)) {
        return <span className={`file-textlink is-off${className ? ` ${className}` : ''}`}>
            {children}<PrivateNote />
        </span>;
    }
    return <a
        className={className || 'file-textlink'}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
    >{children}</a>;
}

export function ButtonLink({ href, children }: any) {
    if (isPrivate(href)) {
        return <span className="file-button is-off" aria-disabled="true">
            {children}<PrivateNote />
        </span>;
    }
    return <a className="file-button" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

export function FileButton({ children, onClick, disabled, variant }: any) {
    return <button
        type="button"
        className={`file-button${variant === 'primary' ? ' is-primary' : ''}`}
        disabled={!!disabled}
        onClick={onClick}
    >{children}</button>;
}

/* ---------------- storage ---------------- */

export function useLocalState<T>(key: string, initial: T): [T, (next: T) => void, { ready: boolean; message: string }] {
    const [value, setValue] = useState<T>(initial);
    const [ready, setReady] = useState(false);
    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(key);
            if (raw) setValue(JSON.parse(raw) as T);
        } catch (err) {
            /* ignore unreadable storage */
        }
        setReady(true);
    }, [key]);
    const set = (next: T) => {
        setValue(next);
        try {
            window.localStorage.setItem(key, JSON.stringify(next));
        } catch (err) {
            /* ignore full or blocked storage */
        }
    };
    return [value, set, { ready, message: '' }];
}

/* ---------------- layout + prose ---------------- */

export function FileCard({ children, lang, dir }: any) {
    return <div className="file-card" lang={lang} dir={dir}>{children}</div>;
}

export function Header({ title, fact, intro }: any) {
    return <header className="file-header">
        <h1 className="file-title">{title}</h1>
        {fact ? <p className="file-fact">{fact}</p> : null}
        {intro ? <p className="file-intro">{intro}</p> : null}
        <span className="file-rule" aria-hidden="true" />
    </header>;
}

export function Group({ label, heading, children }: any) {
    return <section className="file-group">
        {label ? <span className="file-label">{label}</span> : null}
        {heading ? <h2 className="file-heading">{heading}</h2> : null}
        {children}
    </section>;
}

export function Paragraph({ children }: any) {
    return <p className="file-p">{children}</p>;
}

export function Caption({ children }: any) {
    return <p className="file-caption">{children}</p>;
}

export function Callout({ title, tone, children }: any) {
    return <div className={`file-callout is-${tone || 'note'}`}>
        {title ? <p className="file-callout-title">{title}</p> : null}
        <div className="file-callout-body">{children}</div>
    </div>;
}

export function NumberedList({ items }: any) {
    return <ol className="file-list">
        {(items || []).map((item: any, i: number) => <li key={i}>{item}</li>)}
    </ol>;
}

export function Closing({ children }: any) {
    return <footer className="file-closing">{children}</footer>;
}

export function FileNav({ children }: any) {
    return <nav className="file-nav">{children}</nav>;
}
