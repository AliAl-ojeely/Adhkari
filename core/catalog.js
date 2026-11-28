/**
 * An expanded candidate catalogue from Hisn al-Muslim,
 * Chapter 27. This is NOT the full morning/evening collection. See docs/CONTENT_REVIEW.md for provenance and unresolved publication review.
 */
export const ADHKAR = Object.freeze([
  {
    id: 'morning-opening', section: 'morning', repeats: 1,
    titleAr: 'دعاء الصباح', titleEn: 'Morning supplication',
    text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.',
    reference: 'حصن المسلم 78', source: 'https://sunnah.com/hisn/79'
  },
  {
    id: 'evening-opening', section: 'evening', repeats: 1,
    titleAr: 'دعاء المساء', titleEn: 'Evening supplication',
    text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.',
    reference: 'حصن المسلم 78', source: 'https://sunnah.com/hisn/79'
  },
  {
    id: 'contentment', section: 'both', repeats: 3,
    titleAr: 'الرضا بالله والإسلام', titleEn: 'Contentment in faith',
    text: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ نَبِيًّا.',
    reference: 'حصن المسلم 87', source: 'https://sunnah.com/hisn/88'
  },
  {
    id: 'reliance', section: 'both', repeats: 1,
    titleAr: 'دعاء التوكل والاستعانة', titleEn: 'Seeking divine help',
    text: 'يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
    reference: 'حصن المسلم 88', source: 'https://sunnah.com/hisn/89'
  },
  {
    id: 'tasbih', section: 'both', repeats: 100,
    titleAr: 'التسبيح والتحميد', titleEn: 'Glorification and praise',
    text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ.',
    reference: 'حصن المسلم 91', source: 'https://sunnah.com/hisn/92'
  },
  {"id": "ayat-al-kursi", "section": "both", "repeats": 1, "titleAr": "آية الكرسي", "titleEn": "Ayat al-Kursi", "text": "اللَّهُ لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ وَلَا يَؤُودُهُ حِفْظُهُمَا وَهُوَ الْعَلِيُّ الْعَظِيمُ.", "reference": "حصن المسلم 75", "source": "https://sunnah.com/hisn/76"},
  {"id": "surah-ikhlas", "section": "both", "repeats": 3, "titleAr": "سورة الإخلاص", "titleEn": "Surah Al-Ikhlas", "text": "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ هُوَ اللَّهُ أَحَدٌ. اللَّهُ الصَّمَدُ. لَمْ يَلِدْ وَلَمْ يُولَدْ. وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ.", "reference": "حصن المسلم 76", "source": "https://sunnah.com/hisn/77"},
  {"id": "surah-falaq", "section": "both", "repeats": 3, "titleAr": "سورة الفلق", "titleEn": "Surah Al-Falaq", "text": "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ. مِنْ شَرِّ مَا خَلَقَ. وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ. وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ. وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ.", "reference": "حصن المسلم 76", "source": "https://sunnah.com/hisn/77"},
  {"id": "surah-nas", "section": "both", "repeats": 3, "titleAr": "سورة الناس", "titleEn": "Surah An-Nas", "text": "بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ. قُلْ أَعُوذُ بِرَبِّ النَّاسِ. مَلِكِ النَّاسِ. إِلَهِ النَّاسِ. مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ. الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ. مِنَ الْجِنَّةِ وَالنَّاسِ.", "reference": "حصن المسلم 76", "source": "https://sunnah.com/hisn/77"},
  {"id": "dominion-morning", "section": "morning", "repeats": 1, "titleAr": "دعاء خير اليوم", "titleEn": "Seeking the good of the day", "text": "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.", "reference": "حصن المسلم 77", "source": "https://sunnah.com/hisn/78"},
  {"id": "dominion-evening", "section": "evening", "repeats": 1, "titleAr": "دعاء خير الليلة", "titleEn": "Seeking the good of the night", "text": "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.", "reference": "حصن المسلم 77", "source": "https://sunnah.com/hisn/78"},
  {"id": "sayyid-al-istighfar", "section": "both", "repeats": 1, "titleAr": "سيد الاستغفار", "titleEn": "Master supplication for forgiveness", "text": "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ.", "reference": "حصن المسلم 79", "source": "https://sunnah.com/hisn/80"},
  {"id": "gratitude-morning", "section": "morning", "repeats": 1, "titleAr": "شكر النعم", "titleEn": "Gratitude for blessings", "text": "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ، فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.", "reference": "حصن المسلم 81", "source": "https://sunnah.com/hisn/82"},
  {"id": "gratitude-evening", "section": "evening", "repeats": 1, "titleAr": "شكر النعم", "titleEn": "Gratitude for blessings", "text": "اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ، فَمِنْكَ وَحْدَكَ لَا شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.", "reference": "حصن المسلم 81", "source": "https://sunnah.com/hisn/82"},
  {"id": "bodily-wellbeing", "section": "both", "repeats": 3, "titleAr": "دعاء العافية", "titleEn": "Supplication for wellbeing", "text": "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلَهَ إِلَّا أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلَهَ إِلَّا أَنْتَ.", "reference": "حصن المسلم 82", "source": "https://sunnah.com/hisn/83"},
  {"id": "pardon-wellbeing", "section": "both", "repeats": 1, "titleAr": "العفو والعافية", "titleEn": "Pardon and wellbeing", "text": "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي وَعَنْ يَمِينِي وَعَنْ شِمَالِي وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.", "reference": "حصن المسلم 84", "source": "https://sunnah.com/hisn/85"},
  {"id": "knower-unseen", "section": "both", "repeats": 1, "titleAr": "الاستعاذة من شر النفس", "titleEn": "Seeking refuge from evil", "text": "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.", "reference": "حصن المسلم 85", "source": "https://sunnah.com/hisn/86"},
  {"id": "bismillah-protection", "section": "both", "repeats": 3, "titleAr": "بسم الله الذي لا يضر", "titleEn": "In the name of Allah", "text": "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ.", "reference": "حصن المسلم 86", "source": "https://sunnah.com/hisn/87"},
  {"id": "day-blessings", "section": "morning", "repeats": 1, "titleAr": "بركة اليوم وهدايته", "titleEn": "Blessings and guidance of the day", "text": "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ، فَتْحَهُ وَنَصْرَهُ وَنُورَهُ وَبَرَكَتَهُ وَهُدَاهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهِ وَشَرِّ مَا بَعْدَهُ.", "reference": "حصن المسلم 89", "source": "https://sunnah.com/hisn/90"},
  {"id": "night-blessings", "section": "evening", "repeats": 1, "titleAr": "بركة الليلة وهدايتها", "titleEn": "Blessings and guidance of the night", "text": "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ رَبِّ الْعَالَمِينَ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ، فَتْحَهَا وَنَصْرَهَا وَنُورَهَا وَبَرَكَتَهَا وَهُدَاهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِيهَا وَشَرِّ مَا بَعْدَهَا.", "reference": "حصن المسلم 89", "source": "https://sunnah.com/hisn/90"},
  {"id": "fitrah-morning", "section": "morning", "repeats": 1, "titleAr": "فطرة الإسلام", "titleEn": "The natural disposition of Islam", "text": "أَصْبَحْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.", "reference": "حصن المسلم 90", "source": "https://sunnah.com/hisn/91"},
  {"id": "fitrah-evening", "section": "evening", "repeats": 1, "titleAr": "فطرة الإسلام", "titleEn": "The natural disposition of Islam", "text": "أَمْسَيْنَا عَلَى فِطْرَةِ الْإِسْلَامِ، وَعَلَى كَلِمَةِ الْإِخْلَاصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.", "reference": "حصن المسلم 90", "source": "https://sunnah.com/hisn/91"},
  {"id": "morning-glorification", "section": "morning", "repeats": 3, "titleAr": "التسبيح بعدد الخلق", "titleEn": "Glorification by the number of creation", "text": "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.", "reference": "حصن المسلم 94", "source": "https://sunnah.com/hisn/95"},
  {"id": "evening-refuge", "section": "evening", "repeats": 3, "titleAr": "الاستعاذة بكلمات الله", "titleEn": "Seeking refuge in Allah’s words", "text": "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.", "reference": "حصن المسلم 97", "source": "https://sunnah.com/hisn/98"}
]);

export const SECTIONS = Object.freeze(['morning', 'evening']);
export function entriesFor(section) {
  if (!SECTIONS.includes(section)) throw new Error('Invalid adhkar section');
  return ADHKAR.filter(item => item.section === section || item.section === 'both');
}

export function dayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function normalizeProgress(input, today = dayKey()) {
  const fresh = { day: today, morning: {}, evening: {} };
  if (!input || input.day !== today) return fresh;
  for (const section of SECTIONS) {
    const saved = input[section] && typeof input[section] === 'object' ? input[section] : {};
    for (const entry of entriesFor(section)) {
      const count = Number(saved[entry.id]);
      if (Number.isFinite(count)) fresh[section][entry.id] = Math.max(0, Math.min(entry.repeats, Math.floor(count)));
    }
  }
  return fresh;
}

export function countCompleted(progress, section) {
  return entriesFor(section).filter(entry => Number(progress[section]?.[entry.id] || 0) >= entry.repeats).length;
}
