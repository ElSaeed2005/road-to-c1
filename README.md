# road-to-c1

خطة مذاكرة إنجليزي ٢٣٢ يوم: من **A2** لحد **C1** قبل ٣١ يوليو ٢٠٢٧.
ساعتين ونص في اليوم، ٤ محطات قياس، وكل المصادر مجانية.

**الموقع:** https://elsaeed2005.github.io/road-to-c1/

## إيه اللي في الموقع

- صفحة واحدة: مهام النهاردة، وتحت كل مهمة اللينكات اللي هتفتحها
- داشبورد: رقم اليوم، النسبة الكلية، الستريك، الساعات، الأيام الباقية
- الخطة الكاملة ٢٣٢ يوم، المصادر المجانية، والأدوات
- بروفايلين (محمد / أيمن) وكل واحد ليه تقدمه لوحده
- دارك/لايت، وعبارة سعي بتتغير كل يوم
- الصفحة بتقلب لوحدها بعد نص الليل على يوم جديد

التقدم محفوظ في المتصفح (`localStorage`)، يعني على الجهاز اللي بتفتح منه بس.

## التشغيل

```bash
npm install
npm run build     # بيطلع الموقع جاهز في docs/
npm run dev       # للتطوير
```

الموقع بيتبني بـ React + Vite، ومستضاف على GitHub Pages من فولدر `docs/` في برانش `main`.

## المصادر

كل المصادر والأدوات اللي في الخطة مجانية. مفيش حاجة محتاجة اشتراك أو دفع.

## الخلفيات والاعتماد

الصور كلها بترخيص يسمح بالاستخدام العام (Public Domain / CC0 / CC BY)، ومنزّلة جوه الريبو في `public/bg/` مش لينك خارجي.
اختيار الخلفية بيتحفظ على الجهاز مع البروفايل، وفيه اختيار «بدون خلفية» بيرجع للشكل الأصلي.

| الخلفية | الملف | الترخيص | المصدر |
| --- | --- | --- | --- |
| بحر | `ocean.jpg` | CC BY 3.0 — Chi King | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:500px_photo_(188688269).jpeg) |
| جبال | `mountain.jpg` | CC0 — David Marcu | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Alone_in_the_unspoilt_wilderness_(Unsplash).jpg) |
| غابة | `forest.jpg` | CC0 — Zed Can77 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Forest_path_surrounded_by_green_trees.jpg) |
| صحرا | `desert.jpg` | CC0 — Pixel.la Free Stock Photos | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Art-desert-dunes-bw_(23959074279).jpg) |
| ليل ونجوم | `night.jpg` | Public domain — BLMIdaho | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:A_dazzling_night_sky_near_Blackrock_Canyon,_Idaho_Falls_District_(52308724890).jpg) |
| بحيرة | `lake.jpg` | CC BY 2.0 — Edna Winti | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:2016_366_227_Calm_(29075367355).jpg) |
| غيوم | `clouds.jpg` | CC0 — غير معروف | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Atmosphere_Sky_Clouds.jpg) |
| وادي | `valley.jpg` | CC BY 2.0 — Daniel Hartwig | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Green_Valley_State_Park_(51479605422).jpg) |

الصور اتصغّرت لـ1920 بكسل واتضغطت عشان الموقع يفضل خفيف (إجمالي حوالي ٢ ميجا).
