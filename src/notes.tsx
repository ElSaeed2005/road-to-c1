import React from 'react';
import { ButtonLink, Callout, Caption, Group, NumberedList, Paragraph } from '@instinct/files';
import { NOTION_TITLE, NOTION_URL } from './config';
import { DAYS, TOTAL, ar, doneCount, isDayDone, streakOf } from './lib';
import { BackToday, Stats } from './ui';

export function NotesView({ today, done }: { today: number; done: Record<string, boolean> }) {
    const finished = DAYS.filter((d) => isDayDone(done, d)).length;
    const streak = streakOf(done, Math.min(Math.max(today, 1), TOTAL));
    return <>
        <BackToday />
        <Group label="نوشن" heading="صفحة الملاحظات">
            <Paragraph>الصفحة اتعملت واتربطت بحسابك: «{NOTION_TITLE}». كل حاجة هتتدون أو تتكتب بتتكتب فيها، والزرار تحت بيفتحها.</Paragraph>
            {NOTION_URL
                ? <ButtonLink href={NOTION_URL}>افتح صفحة نوشن</ButtonLink>
                : <span className="enpl-off">الرابط خاص بحسابك ومش بيتعرض في النسخة العامة</span>}
        </Group>

        <Group label="سجلك" heading="فين إنت دلوقتي">
            <Stats items={[
                { label: 'أيام خلصتها', value: `${ar(finished)} من ${ar(TOTAL)}` },
                { label: 'الستريك الحالي', value: streak === 0 ? 'لسه مفيش' : `${ar(streak)} يوم` },
                { label: 'أيام عليها علامات', value: `${ar(doneCount(done))}` },
            ]} />
            <Caption>العلامات محفوظة على الجهاز ده. لو فتحت من موبايل تاني، الستريك بيبدأ من الأول.</Caption>
        </Group>

        <Group label="إيه اللي تكتبه" heading="٣ حاجات بس، كل يوم">
            <NumberedList items={[
                'يوميات: ٣ سطور عن اليوم. إيه اللي عملته، إيه اللي كان صعب، وإيه اللي هتعمله بكرة.',
                'كلمات جديدة: الكلمة، معناها، وجملة من عندك. الكلمة من غير جملة بتتنسى.',
                'أخطاء متكررة: أي غلطة بتعملها أكتر من مرة، واكتب جنبها الجملة الصح. راجعها كل جمعة.',
            ]} />
            <Caption>نتيجة كل محطة بتتكتب في نفس يومها، عشان تشوف الفرق بين المحطة واللي بعدها.</Caption>
        </Group>

        <Group label="التذكير" heading="التذكير اليومي">
            <Callout title="تذكير واحد في اليوم" tone="note">
                <Paragraph>هيوصلك تذكير يومي على واتساب بمذاكرة الإنجليزي، فيه رقم اليوم والمهمة الأساسية. لو عايز تغيّر وقته، قول في المحادثة.</Paragraph>
            </Callout>
        </Group>
    </>;
}
