<p align="center"><img src="icons/icon128.png" width="86" alt="أذكاري" /></p>
<h1 align="center">أذكاري · Adhkari</h1>
<p align="center">أذكار بمصادر واضحة، وعدّاد هادئ، وتذكير مسموع.</p>
<p align="center"><strong>v0.4.0-rc.1 · نسخة مراجعة موثقة · Documented review edition</strong></p>

## الشفافية في التطوير

**تم بناء هذه الإضافة بالكامل (100%) بواسطة الذكاء الاصطناعي باستخدام ChatGPT Plus.** الفكرة وتحديد المتطلبات وتوجيه الـPrompts واختيار التصميم واختبار الإضافة ونشرها هي مسؤوليتي بصفتي صاحب المشروع. لم أكتب الكود يدويًا؛ كان الهدف بناء أداة بسيطة وعملية من خلال التطوير الموجّه بالأوامر.

هذا التوضيح يتعلق ببناء الإضافة، لا بمصدر الآيات والأحاديث. مراجع المحتوى موثقة بشكل مستقل، وتبقى المراجعة الشرعية النهائية مطلوبة.

## AI-generated development

**This extension was built entirely with AI (100% AI-generated implementation), using ChatGPT Plus.** I supplied the original idea, requirements, prompts, design direction, feedback, hands-on testing, and release management. I did not hand-code the extension. The purpose was to turn a simple idea into a practical tool through prompt-driven development.

This disclosure concerns the software implementation, not the authorship of Quranic verses or hadith. Religious sources are documented separately, and final scholarly content review remains pending.

## ما الجديد؟

افتح «المصدر والفضل» داخل كل بطاقة لرؤية موضع الآية، أو اسم كتاب الحديث ورقمه والصحابي الراوي، والحكم المنسوب إلى صاحبه، والفضل الوارد بحدوده، والعدد والوقت. الروابط تفتح أصل الرواية لمن يريد قراءة الإسناد والمتن كاملين. إذا لم تذكر الرواية ثوابًا خاصًا، يظهر معنى الدعاء دون اختراع ثواب له.

تمت مراجعة باب أذكار الصباح والمساء من **Hisn al-Muslim / حصن المسلم، البنود75–98**. هذه قائمة منتقاة وفق معيار التصحيح الموثق؛ ليست نسخة مطابقة لكل مواد الباب، وليست ادعاء إجماع على أحكام الرواة. راجع [جرد المحتوى والتخريج والقرارات](docs/CONTENT_REVIEW.md).

| القسم | البطاقات المعروضة | العدّ |
|---|---:|---|
| الصباح | 15 | مستقل عن المساء |
| المساء | 14 | مستقل عن الصباح |
| خلال اليوم | 4 | عداد واحد في اليوم لكل بطاقة |

الإجمالي **23 بطاقة مختلفة**؛ بعض البطاقات مشتركة بين الصباح والمساء. تشمل الإضافات التهليل مرة في كل فترة، ودعاء العلم النافع بعد السلام من الفجر، والتهليل مائة خلال اليوم، والاستغفار مائة خلال اليوم. يحتوي تبويب اليوم أيضًا على آية الكرسي كتلاوة عامة والصلاة العامة على النبي ﷺ؛ لا يُفهم هدف القراءة1 فيهما على أنه عدد يومي تعبدي محدد.

## الاستخدام

- اختر الصباح أو المساء أو اليوم. اضغط عنوان الذكر لفتح قائمة الوصول السريع.
- بعد كل قراءة اضغط الرقم؛ تسمع صوت العدّ ثم صوت الإكمال عند بلوغ الهدف. لا ينتقل التطبيق تلقائيًا إلى ذكر آخر.
- افتح «المصدر والفضل» عند الحاجة؛ يظل مفتوحًا أثناء العدّ وتغيير لغة الواجهة.
- شريط التمرير مخفي. استخدم عجلة الماوس أو لوحة اللمس أو اللمس أو مفاتيح PageDown/PageUp؛ ويمكن سحب المساحة الفارغة بزر الماوس الأيسر. تحديد النص وروابط المراجع يظلان متاحين.
- التذكير المسموع يعمل والنافذة مغلقة ما دام المتصفح يعمل والجهاز مستيقظًا. يمكن ضبط الوقت والصوت أو تعطيلهما.

## التثبيت والتحديث

هذه إضافة Chromium Manifest V3، بحد أدنى Chrome120، دون خطوة بناء أو اعتماديات npm للتشغيل. اختر مجلدًا دائمًا يحتوي `manifest.json` في جذره، ثم افتح صفحة إضافات متصفحك وفعل Developer mode واختر Load unpacked. لتحديث نسخة موجودة استبدل الملفات في **نفس المجلد** واضغط Reload في صفحة الإضافات؛ يبقى التخزين مرتبطًا بمعرّف الإضافة. ملف ZIP وحده لا يثبت الإضافة تلقائيًا.

حزمة التحديث المصاحبة تحتوي `install_update.py` لفحص ملفات v0.3.0-rc.1 قبل استبدالها، ونسخ الملفات السابقة احتياطيًا. يحتفظ السكربت بملفاتGit والملفات غير المتعلقة بالتحديث، ومنها دليل التثبيت السابق `docs/install`. عند وجود تعديل محلي غير معروف يتوقف قبل الكتابة ويحدد الملف المختلف.

## المحتوى ومصادره

- مرجع الجرد: [باب الصباح والمساء في موقع مؤلف حصن المسلم](https://binwahaf.com/ar/audio-book-series/897/).
- نص القرآن: [Quran.com](https://quran.com/). تتضمن البطاقات أرقام السور والآيات.
- أصول الأحاديث: [Sunnah.com](https://sunnah.com/) والأصول وتخريج العلماء في [الدرر السنية](https://dorar.net/hadith).
- التطبيق المرجعي الذي حدده المستخدم: [أدعية وأذكار حصن المسلم — RootDev](https://play.google.com/store/apps/details?id=com.hisn.almuslim). لم ننسخ شيفرته أو رسوماته أو ندّع الوصول إلى بياناته الداخلية؛ رُوجع الباب من الكتاب ومصادر الروايات.
- الحكم «صحيح» أو «صحيح لغيره» أو «حسن صحيح» ينسب إلى مصدره. الحسن وحده ليس ضعيفًا، واستبعاده من هذه القائمة ناتج عن معيار الاختيار الصارم، كما يفصل التقرير.

## English

Adhkari is an offline morning/evening remembrance extension with interactive counters and locally packaged audible reminders. Version0.4.0-rc.1 adds per-card Quran locations, actual hadith citations, companion narrators, attributed grading, and bounded benefit/count/timing notes. The Arabic recitation remains Arabic when the interface language changes.

The complete Hisn chapter inventory75–98 was reviewed. The displayed selection has23 unique cards:15 morning appearances,14 evening appearances and4 daily/general cards. Daily tahlil and istighfar targets are counted once across the day. Ayat al-Kursi is presented as general Quran reading, with bedtime protection explicitly tied to bedtime. General salawat uses separate authentic sources rather than the disputed timed-ten report.

This is a documented selection, not a claim that every entry in the book is represented verbatim, that all grading is unanimous, or that software tests authenticate religious texts. See [content review](docs/CONTENT_REVIEW.md), [privacy](PRIVACY.md), [changes](CHANGELOG.md), and [verification](docs/TEST_REPORT.md).

## Development

Run `node --test` with Node20 or newer. Build the installable runtime ZIP using `python scripts/package_release.py`; the output is written to `dist/` with a SHA-256 file. No dependency installation is needed for those commands.

Current interface changes are demonstrated in the accompanying offline `PREVIEW.html`. It runs the actual UI with mock browser APIs, temporary in-memory progress and real bundled count audio; it does not install the extension or schedule OS notifications. Existing images in `docs/screenshots/` document the earlier release and are not evidence of the new citation panels. New native-browser visual acceptance is tracked in [ACCEPTANCE.md](docs/ACCEPTANCE.md).
