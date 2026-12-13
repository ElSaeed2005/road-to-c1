import React from 'react';
import { Callout, Caption, Group, Paragraph, TextLink } from '@instinct/files';
import { APPS, SKILL_AR } from './lib';
import { Ar, BackToday } from './ui';

const GROUPS: { label: string; heading: string; note: string; ids: string[] }[] = [
    {
        label: 'كل يوم',
        heading: 'الأدوات اللي بتفتحها كل يوم',
        note: 'دي الجزء الثابت في الخطة. من غيرها المذاكرة بتبقى قراءة من غير تثبيت.',
        ids: ['anki', 'forvo', 'youglish', 'speechling', 'cambridge_dict', 'writeimprove'],
    },
    {
        label: 'مرة في الأسبوع',
        heading: 'أدوات بتفتحها في المراجعة',
        note: 'يوم الجمعة هو يوم المراجعة، ودي الأدوات اللي بتقيس اللي اتعلمته.',
        ids: ['free4talk', 'quizlet', 'readtheory', 'newsinlevels', 'languagereactor', 'hellotalk'],
    },
    {
        label: 'اختيارية',
        heading: 'أدوات إضافية أو مدفوعة',
        note: 'مش شرط للخطة. لو استخدمتها، خليها بديل لمهمة مش إضافة ليها.',
        ids: ['elsaspeak', 'lingq', 'duolingo', 'memrise', 'beelinguapp', 'bbcapp'],
    },
];

function AppCard({ app }: { app: any }) {
    return <div className="enpl-app">
        <div className="enpl-app-head">
            <span className="enpl-app-name">{app.name}</span>
            <span className="enpl-skill" data-skill={app.skill}>{SKILL_AR[app.skill] || app.skill}</span>
        </div>
        <p className="enpl-app-when"><span className="enpl-app-lab">امتى:</span> <Ar text={app.when} /></p>
        <p className="enpl-app-note"><Ar text={app.note} /></p>
        <div className="enpl-app-foot">
            <TextLink href={app.url}>افتح الأداة</TextLink>
            <span className="enpl-price">{app.price}</span>
        </div>
    </div>;
}

export function AppsView() {
    return <>
        <BackToday />
        <Group label="أدوات" heading="أدوات حديثة بتخدم كل مهارة">
            <Paragraph>مش كل أداة بتعمل نفس الحاجة. تحت كل أداة مكتوب امتى تستخدمها وأنهي مهارة بتخدمها، عشان متروحش تجرب ١٠ تطبيقات ومتخلصش حاجة.</Paragraph>
            <Callout title="مفيش حاجة بفلوس" tone="note">كل أداة هنا ليها نسخة مجانية كفاية. تحت كل أداة مكتوب المجاني فيها إيه والمدفوع إيه، ومش محتاج تدفع في أي حاجة عشان تمشي على الخطة.</Callout>
            <Callout title="قاعدة" tone="note">أداة واحدة إضافية على الأكثر. لو حسيت إنك بتفتح تطبيقات أكتر من إنك بتتكلم وتسمع، اقفل التطبيقات.</Callout>
        </Group>
        {GROUPS.map((group) => {
            const items = APPS.filter((a) => group.ids.includes(a.id));
            if (!items.length) return null;
            return <Group key={group.label} label={group.label} heading={group.heading}>
                <Paragraph>{group.note}</Paragraph>
                <div className="enpl-apps">
                    {items.map((a) => <AppCard key={a.id} app={a} />)}
                </div>
            </Group>;
        })}
        <Caption>كل اللينكات اتفتحت واتأكدت يوم ١٢ ديسمبر ٢٠٢٦.</Caption>
    </>;
}
