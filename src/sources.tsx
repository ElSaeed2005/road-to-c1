import React from 'react';
import { Callout, Caption, Group, NumberedList, Paragraph, TextLink } from '@instinct/files';
import { SKILL_AR, SKILL_ORDER, SOURCES, Source, ar } from './lib';
import { Ar, BackToday } from './ui';

function SourceRow({ source }: { source: Source }) {
    return <li className="enpl-src">
        <div className="enpl-src-head">
            <span className="enpl-src-name">{source.name}</span>
            <span className="enpl-lv">{source.lv}</span>
        </div>
        <p className="enpl-src-note"><Ar text={source.note} /></p>
        <TextLink href={source.url}>افتح الموقع</TextLink>
    </li>;
}

export function SourcesView() {
    return <>
        <BackToday />
        <Group label="المصادر" heading={`${ar(SOURCES.length)} مصدر مجاني، مرتبين على المهارة`}>
            <Paragraph>كل مصدر هنا مجاني، ومفيش ولا واحد فيهم محتاج اشتراك. المهارة اللي جنب كل مصدر هي اللي بتذاكرها منه، والمستوى بيقولك تبدأ من فين. كل يوم في الخطة مكتوب تحته اللينكات اللي هتفتحها بالظبط، فمش محتاج تختار بنفسك.</Paragraph>
            <Callout title="مفيش حاجة بفلوس" tone="note">شلت كل حاجة مدفوعة أو بتطلب اشتراك. البدائل المجانية بنفس الوظيفة: BBC Learning English وELLLO وVOA للاستماع، News in Levels وBreaking News English وReadTheory للقراءة، Perfect English Grammar وEnglishPage للقواعد، Free4Talk وSpeechling للكلام.</Callout>
            <Callout title="قاعدة واحدة" tone="note">مصدر واحد لكل مهارة في اليوم. لو حسيت إنك بتتنقل بين مواقع كتير ومش بتخلص حاجة، ده مش مذاكرة، ده تصفح.</Callout>
        </Group>

        {SKILL_ORDER.map((skill) => {
            const list = SOURCES.filter((s) => s.skill === skill);
            if (!list.length) return null;
            return <Group key={skill} label={`${ar(list.length)} مصدر`} heading={SKILL_AR[skill] || skill}>
                <ul className="enpl-srcs">
                    {list.map((s) => <SourceRow key={s.id} source={s} />)}
                </ul>
            </Group>;
        })}

        <Group label="إزاي تستخدمهم" heading="٤ حاجات ثابتة طول الـ٢٣٢ يوم">
            <NumberedList items={[
                'Anki كل يوم من غير استثناء. أي كلمة جديدة بتتكتب كارت بصوت من Forvo.',
                'مصدر الاستماع بيتغير كل يوم، ومصدر القواعد بيفضل نفسه أسبوع كامل عشان القاعدة تثبت.',
                'أي حاجة بتكتبها بتتصحح. كتابة من غير تصحيح بتثبت الغلط.',
                'الكلام بصوت عالي مش اختياري. لو مش بتسجل نفسك، مش هتعرف تتطور فين.',
            ]} />
            <Caption>اللينكات كلها اتفتحت واتأكدت يوم ١٢ ديسمبر ٢٠٢٦.</Caption>
        </Group>
    </>;
}
