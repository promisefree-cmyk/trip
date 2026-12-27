import { MONETIZE_DEFAULTS, MONETIZE_STORAGE_KEY, SAFETY_NOTICE } from './monetize_config.js?v=20261228k';
import { getAllowedToolsAndDefault, resolveCareProfile } from './selfcare_guide3d.js?v=20261228k';
const ASSET_VERSION = '20261228k';
const isSafeHttpsUrl = (raw) => {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('https://')) return false;
  try {
    const u = new URL(trimmed);
    return u.protocol === 'https:';
  } catch {
    return false;
  }
};
const CLINIC_FALLBACK_KEYS = [
  'clinicCtaUrl',
  'clinicMenuUrl',
  'clinicCheckUrl',
  'clinicMonitorUrl',
  'clinicCtaLabel',
  'clinicCtaSub',
  'clinicMenuLabel',
  'clinicCheckLabel',
  'clinicMonitorLabel',
];
const LEGACY_GENERIC_CTA_LABEL = 'セルフケアで取れない深いねじれをプロに相談する';
const LEGACY_GENERIC_CTA_SUB = '長年のクセで固まった筋膜や姿勢のバランスを専門家がチェックします';
function loadMonetizeConfig() {
  const defaults = MONETIZE_DEFAULTS || {};
  const base = { ...defaults };
  let hadEmptyLegacyClinicUrl = false;
  try {
    const raw = window.localStorage?.getItem(MONETIZE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        hadEmptyLegacyClinicUrl = typeof parsed.clinicCtaUrl === 'string' && parsed.clinicCtaUrl.trim() === '';
        const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
        for (const [k, v] of Object.entries(parsed)) {
          if (!UNSAFE_KEYS.has(k) && Object.prototype.hasOwnProperty.call(defaults, k)) {
            base[k] = v;
          }
        }
        if (parsed.deployMode === 'public') {
          base.deployMode = 'public';
        } else if (parsed.deployMode !== 'clinic') {
          base.deployMode = defaults.deployMode || 'clinic';
        }
      }
    }
  } catch {}
  if (hadEmptyLegacyClinicUrl) {
    if (base.clinicCtaLabel === LEGACY_GENERIC_CTA_LABEL) {
      base.clinicCtaLabel = defaults.clinicCtaLabel || '';
    }
    if (base.clinicCtaSub === LEGACY_GENERIC_CTA_SUB) {
      base.clinicCtaSub = defaults.clinicCtaSub || '';
    }
  }
  for (const key of CLINIC_FALLBACK_KEYS) {
    if (typeof base[key] !== 'string' || base[key].trim() === '') {
      base[key] = defaults[key] || '';
    }
  }
  return base;
}
const DISCLAIMER_TEXT =
  SAFETY_NOTICE?.shortDisclaimer ||
  '※本アプリは姿勢と筋膜・筋肉のつながりを学ぶセルフケア図鑑であり、医師の診断・治療に代わるものではありません。強い痛みやしびれがある場合は中止してください。';
/* -------------------------------------------------------------------------- */
/* 極細ラインSVGアイコン辞書（絵文字完全不使用）                                 */
/* -------------------------------------------------------------------------- */
const ICONS = {
  feel: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2"/>',
  habit: '<rect x="3.5" y="7" width="17" height="12.5" rx="2.2"/><path d="M8.5 7V5.2A1.7 1.7 0 0 1 10.2 3.5h3.6a1.7 1.7 0 0 1 1.7 1.7V7"/><path d="M3.5 12h17"/>',
  line: '<circle cx="5.5" cy="18" r="2.2"/><circle cx="12" cy="11.5" r="2.2"/><circle cx="18.5" cy="5.5" r="2.2"/><path d="M7.2 16.3 10.3 13.2M13.7 9.8 16.8 7.1"/>',
  story: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v7.5A1.5 1.5 0 0 1 19 16h-7.2L7.5 19.2V16H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5Z"/><path d="M8 9.8h8M8 12.8h5"/>',
  work: '<rect x="4" y="5" width="16" height="10.5" rx="1.8"/><path d="M2.5 19h19"/>',
  sports: '<circle cx="12" cy="12" r="8"/><path d="M5.5 8.5c4.5 1 8.5 5 9.5 10M18.5 8.5c-4.5 1-8.5 5-9.5 10"/>',
  posture: '<circle cx="12" cy="5.5" r="2.2"/><path d="M12 8.2v6.2M8.5 10.5h7M12 14.4l-2.6 5.6M12 14.4l2.6 5.6"/>',
  housework: '<path d="M3.5 10.8 12 3.8l8.5 7V19.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-8.7Z"/><path d="M9.5 21v-5.5h5V21"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.2"/><path d="M15.6 15.6 20 20"/>',
  close: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
  back: '<path d="M14.5 6 8.5 12l6 6"/>',
  chevronRight: '<path d="M9.5 6.5 15 12l-5.5 5.5"/>',
  chevronDown: '<path d="M6.5 9.5 12 15l5.5-5.5"/>',
  audioWave: '<path d="M4.5 10v4M8.2 7v10M12 4.5v15M15.8 7.8v8.4M19.5 10v4"/>',
  stopSquare: '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" stroke="none"/>',
  playTriangle: '<path d="M8 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.2 5.1A.8.8 0 0 0 8 5.8Z" fill="currentColor" stroke="none"/>',
  pauseBars: '<rect x="6.5" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.9" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/>',
  reset: '<path d="M4.8 12a7.2 7.2 0 1 0 2.1-5.1L4.8 9"/><path d="M4.8 4.8V9h4.2"/>',
  toolHand: '<path d="M8.5 12.5V6.8a1.2 1.2 0 0 1 2.4 0V11M10.9 10.8V5.5a1.2 1.2 0 0 1 2.4 0v5.3M13.3 11V6.5a1.2 1.2 0 0 1 2.4 0v5.5M15.7 12V8.8a1.2 1.2 0 0 1 2.4 0v4.8c0 3.7-2.6 6.4-6.2 6.4-2.8 0-4.9-1.5-6.1-4.1l-1.4-2.9a1.2 1.2 0 0 1 2.1-1.1l2 2.4"/>',
  toolBall: '<circle cx="12" cy="12" r="7.5"/><path d="M7.5 6.8c2.2 2.2 2.2 8.2 0 10.4M16.5 6.8c-2.2 2.2-2.2 8.2 0 10.4"/>',
  toolRoller: '<rect x="4" y="7.5" width="16" height="9" rx="4.5"/><path d="M8.5 7.5v9M15.5 7.5v9"/>',
  copyLink: '<path d="M10.2 13.8a4.2 4.2 0 0 1 0-6l2-2a4.2 4.2 0 0 1 6 6l-1.1 1.1"/><path d="M13.8 10.2a4.2 4.2 0 0 1 0 6l-2 2a4.2 4.2 0 0 1-6-6l1.1-1.1"/>',
  check: '<path d="M5 12.5 9.8 17.2 19 7.8"/>',
  book: '<path d="M4.5 5.5h5.8A2.7 2.7 0 0 1 13 8.2v11.3a2.2 2.2 0 0 0-2.2-2.2H4.5V5.5Z"/><path d="M19.5 5.5h-5.8A2.7 2.7 0 0 0 11 8.2v11.3a2.2 2.2 0 0 1 2.2-2.2h6.3V5.5Z"/>',
  shield: '<path d="M12 3.5 5.5 6.2v5.4c0 4.2 2.8 7.5 6.5 8.9 3.7-1.4 6.5-4.7 6.5-8.9V6.2L12 3.5Z"/><path d="M12 8.5v4.2M12 15.6h.01"/>',
};
const HOTSPOT_CATALOG = {
  'neck-shoulder': {
    id: 'neck-shoulder',
    label: '首・肩',
    title: '首・肩のお悩みに関わる動き',
    sub: 'スマホ首・猫背・巻き肩・腕の重さなど',
    habitIds: [
      'phone-neck',
      'desk-round',
      'laptop-low-screen',
      'teeth-clench-night',
      'arms-fold',
      'bag-shoulder-r',
      'laundry-reach',
      'hair-cut-arm',
      'overhead-tool',
      'mouse-wrist-strain',
      'nail-eye-fine',
      'sleep-side-curl',
      'phone-bed-side',
      'cook-pan-hold',
      'izakaya-end-seat',
      'dining-tv-left',
      'tennis-baseball-arm',
      'volleyball-smash',
      'gym-bench-push',
      'swim-crawl-yoga',
      'kitchen-knife-chop',
    ],
  },
  'low-back': {
    id: 'low-back',
    label: '腰',
    title: '腰・背中のお悩みに関わる動き',
    sub: '座り腰・反り腰・中腰作業・ひねり動作など',
    habitIds: [
      'sofa-slouch',
      'sway-back',
      'vacuum-dish-bend',
      'care-lift-bend',
      'heavy-lift-dig',
      'hair-shampoo-bend',
      'drive-long',
      'therapist-press',
      'delivery-carry-box',
      'golf-swing-rot',
      'gym-squat-lift',
      'stroller-cart-push',
      'cycling-aero',
    ],
  },
  hip: {
    id: 'hip',
    label: '股関節',
    title: '股関節・お尻のお悩みに関わる動き',
    sub: '足組み・片足立ち・あぐら・抱っこ姿勢など',
    habitIds: [
      'leg-cross-r',
      'stand-hip-r',
      'stand-hip-l',
      'floor-sit-cross',
      'childcare-hip-l',
      'soccer-kick',
      'yoga-pilates-open',
      'running-strike',
      'hiking-mountain-walk',
      'gym-squat-lift',
    ],
  },
  ankle: {
    id: 'ankle',
    label: '足首',
    title: '足首・ひざ・足裏に関わる動き',
    sub: '立ち仕事・ヒール歩行・ランニング・階段など',
    habitIds: [
      'heels-commute-walk',
      'running-strike',
      'nurse-ward-walk',
      'register-stand-long',
      'court-step-jump',
      'hiking-mountain-walk',
      'sway-back',
      'soccer-kick',
      'stand-hip-r',
    ],
  },
};
const SCRUBBER_SHORT_LABELS = {
  'phone-neck': 'スマホ首',
  'desk-round': '猫背姿勢',
  'laptop-low-screen': '前かがみ',
  'sofa-slouch': '丸まり腰',
  'sway-back': '反り腰',
  'leg-cross-r': '足組み',
  'leg-cross-l': '足組み',
  'floor-sit-cross': 'あぐら姿勢',
  'stand-hip-r': '片足重心',
  'stand-hip-l': '片足重心',
  'arms-fold': '腕組み',
  'bag-shoulder-r': '片掛け姿勢',
  'sleep-side-curl': '丸まり寝',
  'phone-bed-side': '横寝スマホ',
  'teeth-clench-night': '食いしばり',
  'drive-long': '運転姿勢',
  'golf-swing-rot': 'スイング',
  'running-strike': '着地姿勢',
  'heels-commute-walk': 'ヒール歩行',
  'laundry-reach': '万歳姿勢',
  'vacuum-dish-bend': '中腰姿勢',
  'childcare-hip-l': '片側抱っこ',
};
const FEEL_REGIONS = [
  { id: 'neck', label: '首・あご・頭', sub: '首の詰まり・食いしばり・うつむき首など' },
  { id: 'shoulder', label: '肩・腕・手', sub: '肩の重さ・腕の上げづらさ・手首や親指など' },
  { id: 'back', label: '胸・背中・肩甲骨', sub: '背中の張り・巻き肩・呼吸の浅さなど' },
  { id: 'waist', label: '腰・骨盤・お尻', sub: '座り腰の重さ・反り腰・お尻の奥の張りなど' },
  { id: 'leg', label: '股関節・ひざ・足', sub: '股関節の詰まり・前もも・ふくらはぎ・足裏など' },
];
const EXTRA_LEG_FEELING = {
  id: 'front-thigh-knee',
  partGroup: 'leg',
  partBadge: '前もも・ひざ',
  tag: '前もも・ひざの張り',
  label: '階段や立ち仕事で、前ももやひざまわりが張る',
  habits: ['soccer-kick', 'sway-back', 'running-strike', 'cycling-aero'],
};
const HABIT_CATEGORIES_4 = [
  { id: 'work', icon: 'work', label: '仕事・デスクの動き', sub: 'パソコン・マウス・美容師・介護施術・建築運転・立ち仕事' },
  { id: 'sports', icon: 'sports', label: 'スポーツ・運動の動き', sub: 'ゴルフ・テニス・球技・ラン・自転車・筋トレ・水泳・ヨガ' },
  { id: 'posture', icon: 'posture', label: '日常の姿勢・クセ', sub: '足組み・スマホ首・ソファー・寝転び・片足立ち・カバン・寝姿勢' },
  { id: 'housework', icon: 'housework', label: '家事・育児の動き', sub: '掃除・洗い物・抱っこ・ベビーカー・洗濯干し' },
];
const POSTURE_HABIT_IDS = new Set([
  'leg-cross-r',
  'leg-cross-l',
  'phone-neck',
  'sofa-slouch',
  'phone-bed-side',
  'stand-hip-r',
  'stand-hip-l',
  'arms-fold',
  'bag-shoulder-r',
  'sleep-side-curl',
  'izakaya-end-seat',
  'dining-tv-left',
  'drive-long',
  'teeth-clench-night',
  'floor-sit-cross',
  'heels-commute-walk',
  'sway-back',
]);
const HOUSEWORK_HABIT_IDS = new Set([
  'vacuum-dish-bend',
  'childcare-hip-l',
  'stroller-cart-push',
  'laundry-reach',
]);
const TOOL_LABEL = {
  hand: '指',
  ball: 'ボール',
  roller: 'ローラー',
  pole: 'ローラー',
};
const TOOL_ICON = {
  hand: 'toolHand',
  ball: 'toolBall',
  roller: 'toolRoller',
  pole: 'toolRoller',
};
const RELEASE_TOOLS = [
  { id: 'hand', label: TOOL_LABEL.hand, icon: TOOL_ICON.hand, motion: 'stroke' },
  { id: 'ball', label: TOOL_LABEL.ball, icon: TOOL_ICON.ball, motion: 'circle' },
  { id: 'roller', label: TOOL_LABEL.roller, icon: TOOL_ICON.roller, motion: 'roll' },
];
const DEFAULT_MUSCLE_TOOL = {
  'abductor-pollicis-brevis': 'ball',
  'flexor-pollicis-longus': 'ball',
  'biceps-brachii': 'roller',
  'brachioradialis': 'roller',
  'triceps-brachii': 'roller',
  'pronator-teres': 'ball',
  'extensor-carpi-radialis-longus': 'ball',
  'extensor-carpi-radialis-brevis': 'ball',
  'extensor-digitorum': 'ball',
  'flexor-carpi-radialis': 'ball',
  'flexor-carpi-ulnaris': 'ball',
  'flexor-digitorum-superficialis': 'ball',
  'pectoralis-minor': 'ball',
  'pectoralis-major': 'ball',
  'subclavius': 'hand',
  'coracobrachialis': 'ball',
  'subscapularis': 'hand',
  'sternocleidomastoid': 'hand',
  'scalenus-anterior': 'hand',
  'scalenus-medius': 'hand',
  'platysma': 'hand',
  'masseter': 'hand',
  'temporalis': 'hand',
  'rectus-capitis-posterior-major': 'ball',
  'rectus-capitis-posterior-minor': 'ball',
  'obliquus-capitis-inferior': 'ball',
  'splenius-capitis': 'ball',
  'splenius-cervicis': 'ball',
  'latissimus-dorsi': 'roller',
  'serratus-anterior': 'ball',
  'teres-minor': 'ball',
  'deltoid': 'ball',
  'supraspinatus': 'ball',
  'infraspinatus': 'ball',
  'levator-scapulae': 'ball',
  'rhomboid-major': 'ball',
  'rhomboid-minor': 'ball',
  'trapezius': 'ball',
  'diaphragm': 'hand',
  'rectus-abdominis': 'hand',
  'psoas-major': 'hand',
  'iliacus': 'hand',
  'pectineus': 'ball',
  'quadratus-lumborum': 'ball',
  'biceps-femoris': 'roller',
  'semitendinosus': 'roller',
  'semimembranosus': 'roller',
  'gluteus-maximus': 'ball',
  'gluteus-medius': 'ball',
  'gluteus-minimus': 'ball',
  'piriformis': 'ball',
  'tensor-fasciae-latae': 'roller',
  'external-oblique': 'roller',
  'internal-oblique': 'hand',
  'gastrocnemius': 'roller',
  'soleus': 'roller',
  'tibialis-anterior': 'roller',
  'tibialis-posterior': 'ball',
  'fibularis-longus': 'roller',
  'fibularis-brevis': 'roller',
  'flexor-digitorum-brevis': 'ball',
  'abductor-digiti-minimi-foot': 'ball',
  'flexor-hallucis-longus': 'ball',
  'popliteus': 'hand',
  'rectus-femoris': 'roller',
  'vastus-lateralis': 'roller',
  'vastus-medialis': 'roller',
  'adductor-longus': 'roller',
  'adductor-magnus': 'roller',
  'adductor-brevis': 'ball',
  'erector-spinae': 'roller',
  'longissimus': 'roller',
  'iliocostalis': 'roller',
  'multifidus': 'ball',
};
const FRIENDLY_TP_LABELS = {
  'abductor-pollicis-brevis': '親指のふくらみ',
  'flexor-pollicis-longus': '親指の奥',
  'biceps-brachii': '力こぶ',
  'brachioradialis': '肘の外側',
  'triceps-brachii': '二の腕',
  'pronator-teres': '肘の内側',
  'extensor-carpi-radialis-longus': '前腕の外側',
  'extensor-carpi-radialis-brevis': '前腕の外側',
  'extensor-digitorum': '手の甲〜前腕',
  'flexor-carpi-radialis': '前腕の内側',
  'flexor-carpi-ulnaris': '前腕の小指側',
  'flexor-digitorum-superficialis': '前腕の手のひら側',
  'pectoralis-minor': '鎖骨の下（胸の奥）',
  'pectoralis-major': '胸の前',
  'subclavius': '鎖骨のすぐ下',
  'coracobrachialis': '肩の前の奥',
  'subscapularis': '脇の奥',
  'sternocleidomastoid': '耳の下〜首の前',
  'scalenus-anterior': '首の横',
  'scalenus-medius': '首の横',
  'platysma': 'あご下〜首すじ',
  'masseter': 'エラの筋肉',
  'temporalis': 'こめかみ',
  'rectus-capitis-posterior-major': '後頭部の付け根',
  'rectus-capitis-posterior-minor': '後頭部の付け根',
  'obliquus-capitis-inferior': '後頭部の付け根',
  'latissimus-dorsi': '脇の下〜背中',
  'serratus-anterior': '脇腹・あばら横',
  'teres-minor': '肩のうしろ（脇上）',
  'deltoid': '肩の丸み',
  'supraspinatus': '肩甲骨の上',
  'infraspinatus': '肩甲骨のうしろ',
  'levator-scapulae': '首の付け根〜肩甲骨',
  'rhomboid-major': '肩甲骨のあいだ',
  'rhomboid-minor': '肩甲骨のあいだ',
  'trapezius': '肩の上〜背中',
  'diaphragm': 'みぞおち・あばら下',
  'rectus-abdominis': 'おなかの前',
  'psoas-major': 'おなかの奥（股関節前）',
  'iliacus': '骨盤の内側',
  'pectineus': '足の付け根の内側',
  'quadratus-lumborum': '腰の横奥',
  'biceps-femoris': 'もも裏（外側）',
  'semitendinosus': 'もも裏（内側）',
  'semimembranosus': 'もも裏（内側）',
  'gluteus-maximus': 'お尻のふくらみ',
  'gluteus-medius': 'お尻の横',
  'gluteus-minimus': 'お尻の横の奥',
  'piriformis': 'お尻のえくぼ奥',
  'tensor-fasciae-latae': '骨盤の横前',
  'external-oblique': 'わき腹',
  'internal-oblique': 'わき腹の奥',
  'gastrocnemius': 'ふくらはぎ',
  'soleus': 'ふくらはぎの奥',
  'tibialis-anterior': 'すねの前',
  'tibialis-posterior': '内くるぶしの奥',
  'fibularis-longus': 'すねの外側',
  'fibularis-brevis': '外くるぶしの上',
  'flexor-digitorum-brevis': '足の裏',
  'abductor-digiti-minimi-foot': '足裏の外側',
  'flexor-hallucis-longus': '足裏〜ふくらはぎ奥',
  'popliteus': 'ひざ裏',
  'rectus-femoris': '前もも',
  'vastus-lateralis': '前ももの外側',
  'vastus-medialis': '前ももの内側',
  'adductor-longus': '内もも',
  'adductor-magnus': '内ももの奥',
  'adductor-brevis': '内ももの上',
  'longissimus': '背骨の両わき',
  'iliocostalis': '背中のわき',
  'multifidus': '腰骨のきわ',
  'semispinalis': '首のうしろ',
  'splenius-capitis': '首〜後頭部',
  'splenius-cervicis': '首のうしろ',
  'calcaneal-tendon': 'アキレス腱',
  'epicranial-aponeurosis': '頭のてっぺんの膜',
  'frontalis': 'おでこ',
  'occipitalis': '頭のうしろ',
  'spinalis': '背骨のきわ',
  'extensor-digitorum-brevis': '足の甲',
  'extensor-hallucis-brevis': '足の親指の甲',
  'extensor-digitorum-longus': 'すね前〜足の甲',
  'extensor-hallucis-longus': 'すね前〜親指',
  'vastus-intermedius': '前ももの奥',
  'pyramidalis': '下腹の前',
  'external-intercostals': 'あばらの間',
  'internal-intercostals': 'あばらの奥',
  'linea-alba': 'おなかの真ん中',
  'flexor-digitorum-longus': 'すね裏の奥',
  'adductor-minimus': '内ももの付け根',
  'pubococcygeus': '骨盤の底',
  'iliococcygeus': '骨盤の底',
  'transversus-thoracis': '胸の骨の裏',
  'longus-colli': '首の骨の前',
  'longus-capitis': '首の前奥',
  'sternohyoid': 'のどの前',
  'omohyoid': 'のど〜肩甲骨',
  'mylohyoid': 'あごの下',
  'digastric': 'あご下の奥',
  'palmaris-longus': '手首の真ん中',
  'flexor-digitorum-profundus': '前腕の奥',
  'lumbricals-hand': '手のひらの奥',
  'brachialis': '力こぶの奥',
  'flexor-pollicis-brevis': '親指の付け根',
  'opponens-pollicis': '親指のふくらみ奥',
  'anconeus': '肘のうしろ',
  'extensor-digiti-minimi': '前腕の小指側',
  'extensor-carpi-ulnaris': '手首の小指側',
  'abductor-digiti-minimi-hand': '手の小指側',
  'flexor-digiti-minimi-brevis-hand': '小指のふくらみ',
};
const DELICATE_MUSCLE_SAFETY = {
  sternocleidomastoid:
    '首の前・横には大切な血管や神経が通っています。強い器具で押さず、指の腹で皮膚をやさしく撫でる程度にしてください。',
  'scalenus-anterior':
    '首の横には腕へつながる神経が集まっています。しびれが出る強さでは押さず、やさしい力加減でゆったり呼吸しながら行ってください。',
  'scalenus-medius':
    '首の横には腕へつながる神経が集まっています。しびれが出る強さでは押さず、やさしい力加減でゆったり呼吸しながら行ってください。',
  platysma:
    '首すじはとても繊細です。器具を押し当てず、手のひらでやさしくなで下ろすようにゆるめてください。',
  'psoas-major':
    'おなかの奥は強く押し込まず、息をゆっくり吐きながら心地よい範囲で行ってください（食後すぐや妊娠中はお控えください）。',
  iliacus:
    '骨盤の内側は強く押し込まず、息を吐きながらじんわり心地よい強さでゆるめてください。',
  diaphragm:
    'みぞおち・あばら下は骨や内臓に近い場所です。硬い器具で押さず、指の腹で息を吐きながらやさしく触れてください。',
  popliteus:
    'ひざ裏の中央には血管や神経が通っています。強い力で押し込まず、心地よい手前のやさしい強さで行ってください。',
  subscapularis:
    '脇の奥には腕へ向かう神経や血管があります。しびれや鋭い痛みを感じる場所は避け、やさしい強さで行ってください。',
  subclavius:
    '鎖骨のすぐ下は神経や血管に近い場所です。指の腹でやさしくくるくる撫でるようにゆるめてください。',
};
/* -------------------------------------------------------------------------- */
/* DOM 生成 ＆ テキスト整形ヘルパー                                             */
/* -------------------------------------------------------------------------- */
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = String(v);
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) {
        if (sv != null) el.style.setProperty(sk, String(sv));
      }
    } else if (k.startsWith('on') && typeof v === 'function') {
      el.addEventListener(k.slice(2), v);
    } else {
      el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : String(c));
  }
  return el;
}
const iconCache = new Map();
function icon(name, cls = '') {
  const key = `${name}|${cls}`;
  let proto = iconCache.get(key);
  if (!proto) {
    const t = document.createElement('template');
    t.innerHTML = `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.habit}</svg>`;
    proto = t.content.firstChild;
    iconCache.set(key, proto);
  }
  return proto.cloneNode(true);
}
const EMOJI_STRIP_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu;
function normalizeSafeWording(str) {
  return String(str || '')
    .replace(/ゴールデンライン/g, 'トリガーライン')
    .replace(EMOJI_STRIP_RE, '')
    .replace(/縮んで固まる/g, '緊張して固まる')
    .replace(/縮んで固まった/g, '緊張して固まった')
    .replace(/縮んで硬く/g, '緊張して硬く')
    .replace(/縮んだ所/g, '緊張して固まる側')
    .replace(/縮んだ/g, '緊張した')
    .replace(/縮む所|縮むところ/g, '緊張する所')
    .replace(/縮みやすく/g, '緊張しやすく')
    .replace(/縮み/g, '緊張')
    .replace(/縮む/g, '緊張して固まる')
    .replace(/縮んで/g, '緊張して')
    .replace(/縮め/g, '緊張させ')
    .trim();
}
function cleanTitle(str) {
  return normalizeSafeWording(str)
    .replace(/^[^\p{L}\p{N}①②③④⑤]+\s*/u, '')
    .trim();
}
function sanitizeText(str) {
  return normalizeSafeWording(str).replace(/^\s+/u, '').trim();
}
function normalizeToolId(raw) {
  const s = String(raw || '').toLowerCase();
  if (s === 'pole' || s === 'roller') return 'roller';
  if (s === 'ball') return 'ball';
  return 'hand';
}
function formatClockSeconds(secFloat) {
  const s = Math.max(0, Math.ceil(Number(secFloat) || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}
const COMPACT_TAB_BY_MUSCLE = {
  'pectoralis-minor': '鎖骨の下',
  'pectoralis-major': '胸の前',
  subclavius: '鎖骨の下',
  sternocleidomastoid: '首すじ',
  'scalenus-anterior': '首の横',
  'scalenus-medius': '首の横',
  platysma: 'あご〜首',
  masseter: 'エラ・頬',
  temporalis: 'こめかみ',
  'rectus-capitis-posterior-major': '後頭部下',
  'rectus-capitis-posterior-minor': '後頭部下',
  'obliquus-capitis-inferior': '後頭部下',
  'splenius-capitis': '首うしろ',
  'splenius-cervicis': '首うしろ',
  semispinalis: '首うしろ',
  'levator-scapulae': '首の付け根',
  trapezius: '肩の上',
  'rhomboid-major': '肩甲骨の間',
  'rhomboid-minor': '肩甲骨の間',
  supraspinatus: '肩甲骨上',
  infraspinatus: '肩甲骨裏',
  subscapularis: '脇の奥',
  'latissimus-dorsi': '脇うしろ',
  'serratus-anterior': 'あばら横',
  'teres-minor': '肩うしろ',
  deltoid: '肩の丸み',
  coracobrachialis: '肩の前奥',
  'biceps-brachii': '力こぶ',
  'triceps-brachii': '二の腕',
  brachioradialis: '前腕親指側',
  'pronator-teres': '肘の内側',
  'flexor-carpi-radialis': '前腕内側',
  'flexor-carpi-ulnaris': '前腕内側',
  'flexor-digitorum-superficialis': '前腕内側',
  'flexor-digitorum-profundus': '前腕の奥',
  'extensor-carpi-radialis-longus': '前腕外側',
  'extensor-carpi-radialis-brevis': '前腕外側',
  'extensor-digitorum': '前腕外側',
  'abductor-pollicis-brevis': '母指球',
  'flexor-pollicis-longus': '親指の奥',
  'flexor-pollicis-brevis': '親指付け根',
  'opponens-pollicis': '母指球',
  diaphragm: 'みぞおち',
  'rectus-abdominis': 'お腹の前',
  'external-oblique': 'わき腹',
  'internal-oblique': 'わき腹奥',
  'quadratus-lumborum': '腰の横奥',
  'erector-spinae': '腰のきわ',
  longissimus: '背骨わき',
  iliocostalis: '背中わき',
  multifidus: '腰のきわ',
  'psoas-major': '股関節奥',
  iliacus: '骨盤内側',
  pectineus: '付け根内側',
  'gluteus-maximus': 'お尻',
  'gluteus-medius': 'お尻の横',
  'gluteus-minimus': 'お尻横奥',
  piriformis: 'お尻の奥',
  'tensor-fasciae-latae': '骨盤横前',
  'rectus-femoris': '前もも',
  'vastus-lateralis': '外もも',
  'vastus-medialis': '内前もも',
  'adductor-longus': '内もも',
  'adductor-magnus': '内もも奥',
  'adductor-brevis': '内もも上',
  'biceps-femoris': 'もも裏',
  semitendinosus: 'もも裏',
  semimembranosus: 'もも裏',
  popliteus: 'ひざ裏',
  gastrocnemius: 'ふくらはぎ',
  soleus: 'ふくらはぎ下',
  'tibialis-anterior': 'すねの前',
  'tibialis-posterior': '内くるぶし',
  'fibularis-longus': 'すね外側',
  'fibularis-brevis': '外くるぶし',
  'flexor-digitorum-brevis': '足裏',
  'abductor-digiti-minimi-foot': '足裏外側',
  'flexor-hallucis-longus': '足裏〜奥',
};
function compactStepTabLabel(shortName, muscleId = '') {
  const raw = sanitizeText(shortName || '')
    .replace(/^[①②③④⑤1-5１-５][.．、\s]*/u, '')
    .trim();
  let sidePfx = '';
  if (/^(?:左|下側[（(]左[）)])/.test(raw)) sidePfx = '左';
  else if (/^(?:右|上側[（(]右[）)])/.test(raw)) sidePfx = '右';
  if (muscleId && COMPACT_TAB_BY_MUSCLE[muscleId]) {
    const base = COMPACT_TAB_BY_MUSCLE[muscleId];
    return sidePfx && !base.startsWith(sidePfx) && (base.length + sidePfx.length <= 6)
      ? `${sidePfx}${base}`
      : base;
  }
  const stripped = raw
    .replace(/^(?:下側|上側)?[（(][左右][）)]の?/u, '')
    .replace(/[（(][^）)]*[）)]/gu, '')
    .replace(/鎖骨のすぐ下の?くぼみ|鎖骨のすぐ下・?肩寄りのくぼみ/gu, '鎖骨の下')
    .replace(/耳のうしろから鎖骨へ(?:走る|の)首すじ/gu, '首すじ')
    .replace(/肘の内側から手首(?:の前側|へのライン)/gu, '前腕内側')
    .replace(/肘のしわから指3本下の内側/gu, '肘の内側')
    .replace(/肘の少し下・?甲側の盛り上がり/gu, '前腕外側')
    .replace(/肘の少し下・?親指側の盛り上がり/gu, '前腕親指側')
    .replace(/肘の横から親指側へ伸びる筋肉/gu, '前腕親指側')
    .replace(/手のひらの親指側のふくらみ/gu, '母指球')
    .replace(/胸の中心から肩(?:の前側|先)/gu, '胸の前')
    .replace(/脇の後ろをつかめる(?:厚み部分|厚み|筋肉)/gu, '脇うしろ')
    .replace(/肩甲骨の外側寄りの面/gu, '肩甲骨裏')
    .replace(/肩甲骨の上のへこみ/gu, '肩甲骨上')
    .replace(/肩先を覆う筋肉全体/gu, '肩の丸み')
    .replace(/腕の前側(?:・力こぶの(?:ライン|真ん中)|のふくらみ)/gu, '力こぶ')
    .replace(/肋骨の下と骨盤のあいだ(?:の脇腹)?/gu, '腰の横奥')
    .replace(/肋骨の下からおへそ周り/gu, 'お腹の前')
    .replace(/骨盤前の(?:出っ張りの)?少し内側/gu, '股関節奥')
    .replace(/ズボンの前ポケット横|骨盤の前の出っ張り少し斜め下/gu, '骨盤横前')
    .replace(/お尻の真ん中より少し外側|お尻のえくぼの?奥/gu, 'お尻の奥')
    .replace(/お尻の下から太ももの裏側/gu, 'もも裏')
    .replace(/股関節の前から太もも前面|太ももの前側上部/gu, '前もも')
    .replace(/太ももの内側の(?:真ん中|すじ|ライン)/gu, '内もも')
    .replace(/かかとと指の付け根のあいだ|土踏まずからかかと前/gu, '足裏')
    .replace(/アキレス腱の上(?:から|〜)ふくらはぎ(?:下部|全体)/gu, 'ふくらはぎ下')
    .replace(/後頭部の骨のすぐ下のくぼみ|頭のうしろのくぼみ/gu, '後頭部下')
    .replace(/奥歯を噛むと盛り上がるほおの横/gu, 'エラ・頬')
    .replace(/耳の上からこめかみの広い範囲/gu, 'こめかみ')
    .replace(/腰の背骨の両脇の盛り上がり/gu, '腰のきわ')
    .replace(/^[左右]の/u, sidePfx)
    .trim();
  const compact = stripped.split(/[・〜~／/]/u)[0]?.trim() || stripped;
  if (compact.length <= 7) return compact || raw.slice(0, 6);
  return compact.slice(0, 6);
}
/* -------------------------------------------------------------------------- */
/* UI 本体                                                                     */
/* -------------------------------------------------------------------------- */
export function createUI({
  lines = [],
  habits = [],
  feelings = [],
  stories = [],
  triggerLines = [],
  goldenLines = [],
  names = null,
} = {}) {
  lines = Array.isArray(lines) ? lines : [];
  habits = Array.isArray(habits) ? habits : [];
  feelings = Array.isArray(feelings) ? feelings : [];
  stories = Array.isArray(stories) ? stories : [];
  const rawTriggerLines =
    Array.isArray(triggerLines) && triggerLines.length
      ? triggerLines
      : Array.isArray(goldenLines)
        ? goldenLines
        : [];
  const root = document.getElementById('ui-root') || document.body;
  const appShell = document.getElementById('app-shell');
  const panelCol = document.getElementById('panel-col');
  const panelScrollWrap = document.getElementById('panel-scroll-wrap') || root;
  const sheetHandleBar = document.getElementById('sheet-handle-bar');
  const btnSheetHandle = document.getElementById('btn-sheet-handle');
  const stageViewport = document.getElementById('stage-viewport');
  const stageHotspotsEl = document.getElementById('stage-hotspots');
  const stageLegendPill = document.getElementById('stage-legend-pill');
  const stageScrubberEl = document.getElementById('stage-scrubber');
  const stageScrubberBarEl = document.getElementById('stage-scrubber-bar');
  const poseScrubberInput = document.getElementById('pose-scrubber');
  const poseScrubberPctEl = document.getElementById('pose-scrubber-pct');
  const poseScrubberRightLabelEl = document.getElementById('pose-scrubber-right-label');
  const layerSwitchDock = document.getElementById('layer-switch-dock');
  root.textContent = '';
  /* ---------- イベントディスパッチャ ---------- */
  const handlers = new Map();
  function on(event, cb) {
    if (typeof cb !== 'function') return () => {};
    if (!handlers.has(event)) handlers.set(event, new Set());
    handlers.get(event).add(cb);
    return () => handlers.get(event)?.delete(cb);
  }
  function emit(event, ...args) {
    handlers.get(event)?.forEach((cb) => {
      try {
        cb(...args);
      } catch (err) {
        console.error(`[ui] '${event}' ハンドラーでエラー`, err);
      }
    });
  }
  /* ---------- データ辞書構築 ---------- */
  const lineById = new Map(lines.map((l) => [l.id, l]));
  const habitById = new Map(habits.map((hb) => [hb.id, hb]));
  const storyById = new Map(stories.map((s) => [s.id, s]));
  const triggerLineById = new Map();
  for (const tl of rawTriggerLines) {
    if (tl && (tl.id || tl.code)) triggerLineById.set(tl.id || tl.code, tl);
  }
  for (const hb of habits) {
    const tl = hb?.triggerLine || hb?.goldenLine;
    if (tl && typeof tl === 'object') {
      const key = tl.id || tl.code || hb.triggerLineId || hb.goldenLineId;
      if (key && !triggerLineById.has(key)) triggerLineById.set(key, tl);
    }
  }
  const resolveLine = (x) => (x && typeof x === 'object' ? x : lineById.get(x) || null);
  const resolveHabit = (x) => (x && typeof x === 'object' ? x : habitById.get(x) || null);
  const resolveStory = (x) => (x && typeof x === 'object' ? x : storyById.get(x) || null);
  const resolveTriggerLine = (x) => (x && typeof x === 'object' ? x : triggerLineById.get(x) || null);
  const nameOf = (id) => {
    if (!names || !id) return '';
    if (typeof names === 'function') return names(id) || '';
    if (names instanceof Map) return names.get(id) || '';
    const v = names[id];
    return typeof v === 'string' ? v : v?.nameJa || '';
  };
  const shortMuscleNameOf = (id, preferred = '') => {
    const cleanPref = String(preferred || '').replace(/^[①②③④⑤1-5１-５][.．、\s]*/u, '').trim();
    if (cleanPref) return sanitizeText(cleanPref);
    if (id && FRIENDLY_TP_LABELS[id]) return FRIENDLY_TP_LABELS[id];
    return nameOf(id) || id || '';
  };
  /* ---------- 違和感リスト ＆ 4分類 ---------- */
  const allFeelings = [...feelings];
  if (
    !allFeelings.some((f) => f.id === EXTRA_LEG_FEELING.id || String(f.label || '').includes('前もも')) &&
    EXTRA_LEG_FEELING.habits.some((hid) => habitById.has(hid))
  ) {
    allFeelings.push(EXTRA_LEG_FEELING);
  }
  function classifyFeelingRegion(f) {
    const pg = String(f?.partGroup || '').toLowerCase();
    if (pg === 'neck' || pg === 'head' || pg === 'jaw') return 'neck';
    if (pg === 'shoulder' || pg === 'arm' || pg === 'hand') return 'shoulder';
    if (pg === 'back' || pg === 'chest') return 'back';
    if (pg === 'waist' || pg === 'hip' || pg === 'pelvis') return 'waist';
    if (pg === 'leg' || pg === 'foot' || pg === 'knee') return 'leg';
    const txt = `${f?.partBadge || ''} ${f?.tag || ''} ${f?.label || ''}`;
    if (/(首|あご|顎|頭|目|こめかみ|食いしば)/.test(txt)) return 'neck';
    if (/(肩甲骨|背中|胸|呼吸|息|巻き肩|猫背)/.test(txt) && !/(腕|手首|親指)/.test(txt)) return 'back';
    if (/(肩|腕|肘|手首|親指|指)/.test(txt)) return 'shoulder';
    if (/(股関節|もも|ひざ|膝|ふくらはぎ|すね|足裏|かかと|足首)/.test(txt)) return 'leg';
    return 'waist';
  }
  function classifyHabitCategory4(hb) {
    if (!hb) return 'work';
    if (HOUSEWORK_HABIT_IDS.has(hb.id)) return 'housework';
    const occText = `${hb.occupation || ''} ${hb.group || ''}`;
    if (/(家事|育児)/.test(occText)) return 'housework';
    if (
      /(スポーツ|ゴルフ|球技|ラケット|テニス|野球|バレー|バスケ|ラン|サッカー|自転車|筋トレ|ワークアウト|ジム|水泳|ヨガ|ピラティス|登山)/.test(
        `${occText} ${hb.label || ''}`,
      )
    ) {
      return 'sports';
    }
    if (POSTURE_HABIT_IDS.has(hb.id) || /(姿勢|睡眠|カバン|日常)/.test(occText)) {
      return 'posture';
    }
    return 'work';
  }
  const habitsByCat4 = { work: [], sports: [], posture: [], housework: [] };
  for (const hb of habits) {
    habitsByCat4[classifyHabitCategory4(hb)].push(hb);
  }
  /* ---------- 因果解説・主要部位・セルフケア手順解決 ---------- */
  function extractHabitTriggerPoints(hb) {
    if (!hb) return [];
    const tl = hb.triggerLine || hb.goldenLine || resolveTriggerLine(hb.triggerLineId || hb.goldenLineId);
    const arrowPath =
      Array.isArray(hb?.selfCare?.arrowPath) && hb.selfCare.arrowPath.length
        ? hb.selfCare.arrowPath
        : Array.isArray(tl?.arrowPath)
          ? tl.arrowPath
          : [];
    const rawSource =
      Array.isArray(hb.triggerPoints) && hb.triggerPoints.length
        ? hb.triggerPoints
        : Array.isArray(tl?.triggerPoints) && tl.triggerPoints.length
          ? tl.triggerPoints
          : Array.isArray(hb.selfCare?.targetMuscles) && hb.selfCare.targetMuscles.length
            ? hb.selfCare.targetMuscles
            : Array.isArray(tl?.rootMuscles) && tl.rootMuscles.length
              ? tl.rootMuscles
              : [...(hb.shortenCore || []), ...(hb.shorten || [])];
    const seen = new Set();
    const list = [];
    for (const item of rawSource) {
      if (list.length >= 3) break;
      const id = typeof item === 'string' ? item : item?.muscleId || item?.id || item?.muscle || '';
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const pref =
        typeof item === 'object' && item
          ? item.easyLabel || item.shortName || item.label || item.name || ''
          : '';
      const shortLabel = shortMuscleNameOf(id, pref);
      const stepStr = typeof item === 'object' && item?.step ? item.step : '';
      const explicitTool = typeof item === 'object' && item?.tool ? item.tool : DEFAULT_MUSCLE_TOOL[id] || '';
      const profile = resolveCareProfile(id, explicitTool || null, shortLabel);
      const arrowIdx = arrowPath.indexOf(id);
      const strokeTarget =
        (typeof item === 'object' && item?.strokeTarget) ||
        (arrowIdx >= 0 && arrowIdx + 1 < arrowPath.length ? arrowPath[arrowIdx + 1] : null);
      list.push({
        id,
        num: String(list.length + 1),
        shortLabel,
        step: stepStr,
        durationSec: typeof item === 'object' && Number(item?.durationSec) > 0 ? Number(item.durationSec) : 30,
        tool: profile.tool,
        motion: profile.motion,
        strokeTarget,
      });
    }
    return list;
  }
  function formatSidePrefix(hb, muscleId) {
    const ms = hb?.muscleSides?.[muscleId];
    if (ms === 'L') return '左：';
    if (ms === 'R') return '右：';
    if (ms === 'both' && hb?.muscleSides && Object.values(hb.muscleSides).some((v) => v === 'L' || v === 'R')) {
      return '両側：';
    }
    return '';
  }
  function formatMuscleRoleLabel(hb, id) {
    const pfx = formatSidePrefix(hb, id);
    const easy = shortMuscleNameOf(id);
    const ja = nameOf(id);
    if (ja && easy && easy !== ja && !easy.includes(ja)) {
      return `${pfx}${easy}（${ja}）`;
    }
    return `${pfx}${ja || easy || id}`;
  }
  function resolveShortenMuscles(hb) {
    const tl = hb?.triggerLine || hb?.goldenLine || resolveTriggerLine(hb?.triggerLineId || hb?.goldenLineId);
    const hasOwn = Boolean((hb?.shortenCore && hb.shortenCore.length) || (hb?.shorten && hb.shorten.length));
    const ids = hasOwn
      ? [...(hb?.shortenCore || []), ...(hb?.shorten || []), ...(hb?.shortenLinked || [])]
      : [...(tl?.shortenCore || []), ...(tl?.shortenLinked || [])];
    const out = [];
    const seen = new Set();
    for (const raw of ids) {
      const id = typeof raw === 'string' ? raw : raw?.id || raw?.muscleId;
      if (!id || seen.has(id)) continue;
      seen.add(id);
      out.push({ id, label: formatMuscleRoleLabel(hb, id) });
      if (out.length >= 5) break;
    }
    return out;
  }
  function resolveLengthenMuscles(hb, excludeIds = new Set()) {
    const tl = hb?.triggerLine || hb?.goldenLine || resolveTriggerLine(hb?.triggerLineId || hb?.goldenLineId);
    const hasOwn = Boolean(
      (hb?.lengthenAntagonist && hb.lengthenAntagonist.length) || (hb?.lengthen && hb.lengthen.length),
    );
    const ids = hasOwn
      ? [...(hb?.lengthenAntagonist || []), ...(hb?.lengthen || []), ...(hb?.lengthenLinked || [])]
      : [...(tl?.lengthenAntagonist || []), ...(tl?.lengthenLinked || [])];
    const out = [];
    const seen = new Set();
    for (const raw of ids) {
      const id = typeof raw === 'string' ? raw : raw?.id || raw?.muscleId;
      if (!id || seen.has(id) || excludeIds.has(id)) continue;
      seen.add(id);
      out.push({ id, label: formatMuscleRoleLabel(hb, id) });
      if (out.length >= 5) break;
    }
    return out;
  }
  function buildHabitNarrationScript(hb) {
    if (!hb) return '';
    if (hb.narration) return sanitizeText(hb.narration);
    const parts = [];
    if (hb.label) parts.push(`${cleanTitle(hb.label)}の体のしくみを解説します。`);
    if (hb.oneLine) parts.push(sanitizeText(hb.oneLine));
    if (hb.whyRebounds) parts.push(sanitizeText(hb.whyRebounds));
    if (hb.point) parts.push(sanitizeText(hb.point));
    return parts.join(' ');
  }
  function resolveCausalSummaryText(hb) {
    const tl = hb?.triggerLine || hb?.goldenLine || resolveTriggerLine(hb?.triggerLineId || hb?.goldenLineId);
    const explicit = sanitizeText(hb?.causalSummary || tl?.causalSummary || '');
    if (explicit) return explicit;
    if (hb?.why) return sanitizeText(hb.why);
    const sList = resolveShortenMuscles(hb).slice(0, 2).map((m) => m.label).join('や');
    const lList = resolveLengthenMuscles(hb).slice(0, 2).map((m) => m.label).join('や');
    if (sList && lList) {
      return `${sList}が緊張して固まることで、つながっている「${lList}」が引っぱられて張っています。`;
    }
    return sanitizeText(hb?.feel || '片側の筋肉が緊張して固まると、つながっている反対側が引っぱられて張ります。');
  }
  function resolveSimpleAnalogyText(hb) {
    const tlId = String(hb?.triggerLineId || hb?.goldenLineId || '');
    if (tlId === 'TL-03' || tlId === 'TL-11') {
      return '例えると、着ている服の袖やわきの下を押さえたまま腕を動かそうとすると、反対側の生地がつっぱって動かしにくくなるのと同じしくみです。';
    }
    if (tlId === 'TL-07' || tlId === 'TL-12') {
      return '例えると、着ているTシャツの片方のすそを引っぱると、反対側の生地まで斜めに引かれてつっぱるのと同じしくみです。';
    }
    if (tlId === 'TL-09') {
      return '例えると、つながったゴムひもの下側が硬く緊張すると、つながっている上側まで引っぱられて張り続けるのと同じしくみです。';
    }
    return '例えると、着ている服の片側をギュッとつまんで引っぱると、反対側の生地がピンとつっぱるのと同じしくみです。';
  }
  function resolveSafetyNoteText(hb, muscleIds = []) {
    const tl = hb?.triggerLine || hb?.goldenLine || resolveTriggerLine(hb?.triggerLineId || hb?.goldenLineId);
    const explicit = sanitizeText(hb?.safetyNote || tl?.safetyNote || hb?.selfCare?.safetyNote || '');
    if (explicit) return explicit;
    for (const mid of muscleIds) {
      if (mid && DELICATE_MUSCLE_SAFETY[mid]) return DELICATE_MUSCLE_SAFETY[mid];
    }
    return '';
  }
  function buildSelfCareSteps(hb) {
    const raw = hb?.selfCare || {};
    const tpList = extractHabitTriggerPoints(hb);
    const targetMuscles = tpList.length
      ? tpList.map((tp) => tp.id)
      : Array.isArray(raw.targetMuscles) && raw.targetMuscles.length
        ? raw.targetMuscles
        : resolveShortenMuscles(hb).map((m) => m.id).slice(0, 3);
    const rawSteps =
      Array.isArray(raw.steps) && raw.steps.length
        ? raw.steps
        : tpList.length && tpList.some((tp) => tp.step)
          ? tpList.map((tp) => tp.step)
          : targetMuscles.map((mId) => `${shortMuscleNameOf(mId)}のまわりを心地よい強さで30秒ゆるめます。`);
    const count = Math.max(targetMuscles.length, rawSteps.length, 1);
    const steps = [];
    for (let i = 0; i < Math.min(count, 3); i++) {
      const tp = tpList[i] || null;
      const st = rawSteps[i];
      const muscleId =
        (typeof st === 'object' && (st?.muscleId || st?.muscle || st?.target)) ||
        tp?.id ||
        targetMuscles[i] ||
        targetMuscles[0] ||
        '';
      const shortName = tp?.shortLabel || shortMuscleNameOf(muscleId);
      const rawStepStr = typeof st === 'string' ? st : st?.step || st?.text || st?.desc || tp?.step || '';
      const cleanStep = sanitizeText(rawStepStr).replace(/^[①②③④⑤1-5１-５][.．、\s]*/u, '').trim();
      let reqTool =
        (typeof st === 'object' && st?.tool) || tp?.tool || DEFAULT_MUSCLE_TOOL[muscleId] || '';
      if (!reqTool) {
        if (/指|手/.test(cleanStep)) reqTool = 'hand';
        else if (/ローラー|ポール/.test(cleanStep)) reqTool = 'roller';
        else if (/ボール/.test(cleanStep)) reqTool = 'ball';
      }
      const profile = resolveCareProfile(muscleId, reqTool || null, shortName);
      const normTool = profile.tool;
      const hasMismatchedWord =
        (normTool === 'hand' && /(ボール|ローラー|ポール)/u.test(cleanStep)) ||
        (normTool === 'ball' && /(ローラー|ポール)/u.test(cleanStep)) ||
        (normTool === 'roller' && /ボール/u.test(cleanStep));
      const baseText = !cleanStep || hasMismatchedWord ? sanitizeText(profile.guideText) : cleanStep;
      const durSec = tp?.durationSec || 30;
      const nextTpId = tpList[i + 1]?.id || tpList[0]?.id || null;
      steps.push({
        index: i,
        num: String(i + 1),
        muscleId,
        shortName,
        initialTool: normTool,
        tool: normTool,
        motion: profile.motion,
        baseText,
        durationSec: durSec,
        strokeTarget: tp?.strokeTarget || nextTpId || null,
        userSwitchedTool: false,
      });
    }
    return steps;
  }
  const isAdminView = new URLSearchParams(window.location.search).get('admin') === '1';
  /* ---------- UI ステート ---------- */
  const state = {
    step: 1, // 1: 選ぶ | 2: 原因の動き | 3: ゆるめる順番
    step1Route: 'home', // 'home' | 'hotspot-list' | 'feel-regions' | 'feel-list' | 'habit-cats' | 'habit-list' | 'stories' | 'lines'
    hotspotId: 'neck-shoulder',
    feelRegionId: 'neck',
    habitCatId: 'work',
    searchQuery: '',
    activeType: null, // 'habit' | 'story' | null
    currentHabit: null,
    currentStory: null,
    storyStepIdx: 0,
    feelingContext: null,
    activeLineId: null,
    focusedRoleMuscleId: null,
    pickedPart: null,
    causesOpen: false,
    rolesOpen: false,
    explainOpen: false,
    scSteps: [],
    scStepIndex: 0,
    unifiedLayer: 'both',
    theme: 'light',
    paused: false,
    sheetState: 'mid', // 'min' | 'mid' | 'full'
  };
  /* ---------- 外部シェル要素結線 ---------- */
  const btnStageBack = document.getElementById('btn-stage-back');
  const btnThemeLight = document.getElementById('btn-theme-light');
  const btnThemeDark = document.getElementById('btn-theme-dark');
  const layerSwitchEl = document.getElementById('layer-switch');
  const btnLayerFascia = document.getElementById('btn-layer-fascia');
  const btnLayerMuscle = document.getElementById('btn-layer-muscle');
  const btnLayerBoth = document.getElementById('btn-layer-both');
  const btnPlayToggle = document.getElementById('btn-play-toggle');
  const btnPlayIcon = document.getElementById('btn-play-icon');
  const btnPlayLabel = document.getElementById('btn-play-label');
  const stageLoader = document.getElementById('stage-loader');
  const stageLoaderText = document.getElementById('stage-loader-text');
  const stageLoaderFill = document.getElementById('stage-loader-fill');
  const metaThemeColor = document.getElementById('meta-theme-color');
  function setSheetState(nextState) {
    const resolved = nextState === 'min' || nextState === 'full' ? nextState : 'mid';
    state.sheetState = resolved;
    if (appShell) appShell.setAttribute('data-sheet-state', resolved);
    if (panelCol) {
      panelCol.setAttribute('data-sheet-state', resolved);
      panelCol.style.removeProperty('height');
    }
    if (btnSheetHandle) {
      const labelMap = {
        min: '操作パネルを広げる（現在：3D鑑賞モード）',
        mid: '操作パネルの高さを切り替える（現在：標準）',
        full: '操作パネルを下げる（現在：詳細表示）',
      };
      btnSheetHandle.setAttribute('aria-label', labelMap[resolved]);
    }
    emit('sheet-state', resolved);
  }
  function applyThemeDOM(themeMode) {
    const next = themeMode === 'dark' ? 'dark' : 'light';
    state.theme = next;
    document.documentElement.setAttribute('data-theme', next);
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', next === 'dark' ? '#101613' : '#F8F6F1');
    }
    if (btnThemeLight) {
      const on = next === 'light';
      btnThemeLight.classList.toggle('is-active', on);
      btnThemeLight.setAttribute('aria-pressed', String(on));
    }
    if (btnThemeDark) {
      const on = next === 'dark';
      btnThemeDark.classList.toggle('is-active', on);
      btnThemeDark.setAttribute('aria-pressed', String(on));
    }
  }
  function applyUnifiedLayerDOM(layerMode) {
    const next = layerMode === 'muscle' || layerMode === 'both' ? layerMode : 'fascia';
    state.unifiedLayer = next;
    const activeIndex = next === 'muscle' ? '1' : next === 'both' ? '2' : '0';
    if (layerSwitchEl) {
      layerSwitchEl.setAttribute('data-active-index', activeIndex);
    }
    if (btnLayerFascia) {
      const on = next === 'fascia';
      btnLayerFascia.classList.toggle('is-active', on);
      btnLayerFascia.setAttribute('aria-pressed', String(on));
    }
    if (btnLayerMuscle) {
      const on = next === 'muscle';
      btnLayerMuscle.classList.toggle('is-active', on);
      btnLayerMuscle.setAttribute('aria-pressed', String(on));
    }
    if (btnLayerBoth) {
      const on = next === 'both';
      btnLayerBoth.classList.toggle('is-active', on);
      btnLayerBoth.setAttribute('aria-pressed', String(on));
    }
  }
  function applyPausedDOM(paused) {
    state.paused = Boolean(paused);
    if (btnPlayToggle) {
      btnPlayToggle.classList.toggle('is-paused', state.paused);
      btnPlayToggle.setAttribute('aria-pressed', String(state.paused));
      btnPlayToggle.setAttribute('aria-label', state.paused ? 'アニメーションを再生' : 'アニメーションを一時停止');
    }
    if (btnPlayIcon) {
      btnPlayIcon.innerHTML = state.paused
        ? '<path d="M8 5.2v13.6a.9.9 0 0 0 1.4.75l10.4-6.8a.9.9 0 0 0 0-1.5L9.4 4.45A.9.9 0 0 0 8 5.2Z" fill="currentColor"></path>'
        : '<rect x="6" y="5" width="3.8" height="14" rx="1" fill="currentColor"></rect><rect x="14.2" y="5" width="3.8" height="14" rx="1" fill="currentColor"></rect>';
    }
    if (btnPlayLabel) {
      btnPlayLabel.textContent = state.paused ? '再生' : '一時停止';
    }
  }
  /* ---------- ボトムシート タップ＆スワイプ操作 ---------- */
  if (sheetHandleBar && panelCol) {
    let dragStartY = 0;
    let dragStartH = 0;
    let dragMoved = false;
    let dragActive = false;
    let lastY = 0;
    let lastT = 0;
    let velocityY = 0;
    const getVh = () => Math.max(480, window.innerHeight || 667);
    sheetHandleBar.addEventListener('pointerdown', (e) => {
      if (window.innerWidth >= 960) return;
      if (e.button && e.button !== 0) return;
      dragActive = true;
      dragMoved = false;
      dragStartY = e.clientY;
      lastY = e.clientY;
      lastT = performance.now();
      velocityY = 0;
      dragStartH = panelCol.getBoundingClientRect().height;
      panelCol.classList.add('is-dragging');
      try {
        sheetHandleBar.setPointerCapture(e.pointerId);
      } catch {}
    });
    sheetHandleBar.addEventListener('pointermove', (e) => {
      if (!dragActive) return;
      const dy = e.clientY - dragStartY;
      if (Math.abs(dy) > 6) dragMoved = true;
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      velocityY = (e.clientY - lastY) / dt;
      lastY = e.clientY;
      lastT = now;
      if (!dragMoved) return;
      const vh = getVh();
      const nextH = Math.max(108, Math.min(vh * 0.80, dragStartH - dy));
      panelCol.style.height = `${Math.round(nextH)}px`;
    });
    const finishDrag = (e) => {
      if (!dragActive) return;
      dragActive = false;
      panelCol.classList.remove('is-dragging');
      try {
        if (e && sheetHandleBar.hasPointerCapture?.(e.pointerId)) {
          sheetHandleBar.releasePointerCapture(e.pointerId);
        }
      } catch {}
      if (!dragMoved) {
        const next = state.sheetState === 'mid' ? 'full' : state.sheetState === 'full' ? 'min' : 'mid';
        setSheetState(next);
        return;
      }
      const vh = getVh();
      const curRatio = panelCol.getBoundingClientRect().height / vh;
      panelCol.style.removeProperty('height');
      if (velocityY > 0.45) {
        setSheetState(state.sheetState === 'full' ? 'mid' : 'min');
      } else if (velocityY < -0.45) {
        setSheetState(state.sheetState === 'min' ? 'mid' : 'full');
      } else if (curRatio < 0.27) {
        setSheetState('min');
      } else if (curRatio > 0.56) {
        setSheetState('full');
      } else {
        setSheetState('mid');
      }
    };
    sheetHandleBar.addEventListener('pointerup', finishDrag);
    sheetHandleBar.addEventListener('pointercancel', finishDrag);
  }
  btnSheetHandle?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const next = state.sheetState === 'mid' ? 'full' : state.sheetState === 'full' ? 'min' : 'mid';
      setSheetState(next);
    }
  });
  /* ---------- シェルボタンイベント結線 ---------- */
  btnThemeLight?.addEventListener('click', () => {
    if (state.theme === 'light') return;
    applyThemeDOM('light');
    emit('theme', 'light');
  });
  btnThemeDark?.addEventListener('click', () => {
    if (state.theme === 'dark') return;
    applyThemeDOM('dark');
    emit('theme', 'dark');
  });
  btnLayerFascia?.addEventListener('click', () => {
    if (state.unifiedLayer === 'fascia') return;
    applyUnifiedLayerDOM('fascia');
    emit('unified-layer', 'fascia');
  });
  btnLayerMuscle?.addEventListener('click', () => {
    if (state.unifiedLayer === 'muscle') return;
    applyUnifiedLayerDOM('muscle');
    emit('unified-layer', 'muscle');
  });
  btnLayerBoth?.addEventListener('click', () => {
    if (state.unifiedLayer === 'both') return;
    applyUnifiedLayerDOM('both');
    emit('unified-layer', 'both');
  });
  btnPlayToggle?.addEventListener('click', () => {
    applyPausedDOM(!state.paused);
    emit('play-toggle', state.paused);
  });
  btnStageBack?.addEventListener('click', () => {
    if (state.step === 3) {
      goToStep(2);
    } else if (state.step === 2) {
      goToStep(1);
    }
  });
  /* ---------- 姿勢比較スライダー結線 ---------- */
  let isUserScrubbing = false;
  let lastRenderedScrubPct = 75;
  function renderScrubberVisual(pctInt) {
    const clamped = Math.max(0, Math.min(100, Math.round(pctInt)));
    lastRenderedScrubPct = clamped;
    if (poseScrubberInput) {
      poseScrubberInput.value = String(clamped);
      poseScrubberInput.style.setProperty('--scrub-pct', `${clamped}%`);
    }
    if (poseScrubberPctEl) {
      poseScrubberPctEl.textContent = `${clamped}%`;
    }
  }
  function syncScrubberRightLabel(hb) {
    if (!poseScrubberRightLabelEl) return;
    if (!hb) {
      poseScrubberRightLabelEl.textContent = 'クセの姿勢';
      return;
    }
    const short = SCRUBBER_SHORT_LABELS[hb.id];
    poseScrubberRightLabelEl.textContent = short || 'クセの姿勢';
  }
  if (poseScrubberInput) {
    const handleScrubInput = () => {
      const val = Math.max(0, Math.min(100, Math.round(Number(poseScrubberInput.value) || 0)));
      renderScrubberVisual(val);
      if (!state.paused) {
        applyPausedDOM(true);
      }
      emit('pose-scrub', { habitId: state.currentHabit?.id || null, phase01: val / 100 });
    };
    poseScrubberInput.addEventListener('pointerdown', () => {
      isUserScrubbing = true;
    });
    poseScrubberInput.addEventListener('input', handleScrubInput);
    const releaseScrub = () => {
      isUserScrubbing = false;
    };
    poseScrubberInput.addEventListener('pointerup', releaseScrub);
    poseScrubberInput.addEventListener('pointercancel', releaseScrub);
    poseScrubberInput.addEventListener('change', releaseScrub);
  }
  /* ---------- 3D人体ダイレクトホットスポット結線 ---------- */
  const hotspotButtons = new Map();
  const hotspotPosCache = new Map();
  if (stageHotspotsEl) {
    for (const btn of stageHotspotsEl.querySelectorAll('[data-hotspot-id]')) {
      const hid = btn.getAttribute('data-hotspot-id');
      if (!hid) continue;
      hotspotButtons.set(hid, btn);
      btn.addEventListener('click', () => {
        stopNarration(false);
        stopBreathTimer();
        state.step = 1;
        state.step1Route = 'hotspot-list';
        state.hotspotId = hid;
        state.searchQuery = '';
        setSheetState('full');
        render();
        scrollTopNow();
      });
    }
  }
  function isHotspotsEligible() {
    return state.step === 1 && state.step1Route === 'home' && !state.searchQuery.trim();
  }
  function syncStageChromeVisibility() {
    if (appShell) {
      appShell.setAttribute('data-step', String(state.step));
    }
    const showStepOverlay = state.step === 2 || state.step === 3;
    if (btnStageBack) {
      btnStageBack.hidden = !showStepOverlay;
      btnStageBack.setAttribute('aria-label', state.step === 3 ? '原因の動きへ戻る' : '一覧・ホームへ戻る');
    }
    if (stageLegendPill) stageLegendPill.hidden = !showStepOverlay;
    const isStep2Habit = state.step === 2 && state.activeType === 'habit' && Boolean(state.currentHabit);
    const isStep3 = state.step === 3 && Boolean(state.currentHabit);
    if (appShell) {
      appShell.setAttribute('data-has-scrubber', isStep2Habit ? 'true' : 'false');
    }
    if (stageScrubberEl) {
      if (isStep2Habit) {
        stageScrubberEl.hidden = false;
        stageScrubberEl.classList.remove('is-play-only');
        if (stageScrubberBarEl) stageScrubberBarEl.hidden = false;
        syncScrubberRightLabel(state.currentHabit);
      } else if (isStep3) {
        stageScrubberEl.hidden = false;
        stageScrubberEl.classList.add('is-play-only');
        if (stageScrubberBarEl) stageScrubberBarEl.hidden = true;
      } else {
        stageScrubberEl.hidden = true;
      }
    }
    const showHotspots = isHotspotsEligible();
    if (stageHotspotsEl) {
      stageHotspotsEl.hidden = !showHotspots;
    }
    if (showHotspots) {
      emit('hotspots-need-sync');
    }
  }
  function updateBodyHotspots(points) {
    if (!stageHotspotsEl || !isHotspotsEligible()) return;
    if (!Array.isArray(points) || !points.length) return;
    const rect = stageViewport?.getBoundingClientRect();
    const vw = rect?.width || window.innerWidth || 375;
    const vh = rect?.height || 360;
    const seenIds = new Set();
    const resolved = [];
    for (const pt of points) {
      if (!pt || !pt.id) continue;
      const btn = hotspotButtons.get(pt.id);
      if (!btn) continue;
      seenIds.add(pt.id);
      if (pt.visible === false || !Number.isFinite(Number(pt.x)) || !Number.isFinite(Number(pt.y))) {
        btn.classList.remove('is-visible');
        btn.hidden = true;
        continue;
      }
      const rawX = Number(pt.x);
      const rawY = Number(pt.y);
      const pxX = rawX >= 0 && rawX <= 1 && rawY >= 0 && rawY <= 1 ? rawX * vw : rawX;
      const pxY = rawX >= 0 && rawX <= 1 && rawY >= 0 && rawY <= 1 ? rawY * vh : rawY;
      resolved.push({
        id: pt.id,
        btn,
        pxX: Math.max(18, Math.min(vw - 98, pxX)),
        pxY: Math.max(26, Math.min(vh - 28, pxY)),
      });
    }
    /* 画像1のように4ラベルすべてを右余白の1本の美しい縦軸へ整列させる */
    const maxAnchorX = resolved.length ? Math.max(...resolved.map((p) => p.pxX)) : vw * 0.56;
    const rightReserve = vw < 360 ? 58 : 66;
    const minColRatio = vw >= 768 ? 0.60 : 0.74;
    const alignedEndX = Math.min(
      vw - rightReserve,
      Math.max(maxAnchorX + (vw < 360 ? 34 : 46), Math.round(vw * minColRatio)),
    );
    /* 縦方向の重なり防止（44pxタップ間隔の安全保証） */
    resolved.sort((a, b) => a.pxY - b.pxY);
    for (let i = 1; i < resolved.length; i++) {
      if (resolved[i].pxY - resolved[i - 1].pxY < 42) {
        resolved[i].pxY = Math.min(vh - 26, resolved[i - 1].pxY + 42);
      }
    }
    for (const item of resolved) {
      const { id, btn } = item;
      const rx = Math.round(item.pxX);
      const ry = Math.round(item.pxY);
      const minStem = vw < 360 ? 26 : 36;
      const maxStem = Math.max(minStem, vw - rightReserve - rx);
      const stemW = Math.round(Math.max(minStem, Math.min(Math.min(116, maxStem), alignedEndX - rx)));
      const prev = hotspotPosCache.get(id);
      if (btn.hidden) btn.hidden = false;
      if (!prev || prev.x !== rx || prev.y !== ry || prev.stemW !== stemW) {
        hotspotPosCache.set(id, { x: rx, y: ry, stemW });
        btn.style.transform = `translate3d(${rx - 7}px, ${ry - 22}px, 0)`;
        const svgEl = btn.querySelector('.hotspot-leader');
        const polyEl = btn.querySelector('.hotspot-leader-path');
        if (svgEl && polyEl) {
          svgEl.setAttribute('width', String(stemW));
          svgEl.setAttribute('viewBox', `0 0 ${stemW} 32`);
          const elbow = btn.getAttribute('data-elbow');
          if (elbow === 'down') {
            const k = Math.min(12, Math.max(8, Math.round(stemW * 0.28)));
            polyEl.setAttribute('points', `0,16 ${k},23 ${stemW},23`);
          } else if (elbow === 'up') {
            const k = Math.min(14, Math.max(9, Math.round(stemW * 0.32)));
            polyEl.setAttribute('points', `0,16 ${k},8 ${stemW},8`);
          } else {
            polyEl.setAttribute('points', `0,16 ${stemW},16`);
          }
        }
      }
      btn.classList.add('is-visible');
    }
    for (const [hid, btn] of hotspotButtons.entries()) {
      if (!seenIds.has(hid)) {
        btn.classList.remove('is-visible');
        btn.hidden = true;
      }
    }
  }
  /* ---------- 肉声MP3 ＋ 3Dカメラ自動連動ガイドツアー（フォールバック付き） ---------- */
  const TOUR_CHAPTER_LABELS = {
    1: '1/3 原因の緊張',
    2: '2/3 引かれる場所',
    3: '3/3 ケアの目安',
  };
  let speakingHabitId = null;
  let activeAudioEl = null;
  let activeTourChapter = 0;
  let activeTourProgress = 0;
  let tourRafId = 0;
  let speechFallbackStartMs = 0;
  let speechFallbackEstMs = 26000;
  let guidedStep3Highlight = false;
  let tourBtnMainEl = null;
  let tourBtnSubEl = null;
  let tourProgressFillEl = null;
  let step3OutlineBtnEl = null;
  function syncTourButtonDom() {
    if (tourProgressFillEl) {
      tourProgressFillEl.style.transform = `scaleX(${Math.max(0, Math.min(1, activeTourProgress))})`;
    }
    if (tourBtnMainEl && speakingHabitId) {
      tourBtnMainEl.textContent = TOUR_CHAPTER_LABELS[activeTourChapter] || TOUR_CHAPTER_LABELS[1];
    }
    if (tourBtnSubEl && speakingHabitId) {
      tourBtnSubEl.textContent = '再生中・タップで停止';
    }
    if (step3OutlineBtnEl) {
      step3OutlineBtnEl.classList.toggle('is-guided-highlight', guidedStep3Highlight);
    }
  }
  function applyTourProgress(hb, p01) {
    if (!hb || speakingHabitId !== hb.id) return;
    const clamped = Math.max(0, Math.min(1, Number(p01) || 0));
    activeTourProgress = clamped;
    const nextChapter = clamped < 0.45 ? 1 : clamped < 0.85 ? 2 : 3;
    if (nextChapter !== activeTourChapter) {
      activeTourChapter = nextChapter;
      guidedStep3Highlight = nextChapter === 3;
      emit('tour-chapter', { habitId: hb.id, chapter: nextChapter });
    }
    syncTourButtonDom();
  }
  function stopNarration(shouldRender = false, { keepHighlight = false } = {}) {
    const prevHabitId = speakingHabitId;
    const wasSpeaking = Boolean(prevHabitId);
    speakingHabitId = null;
    activeTourChapter = 0;
    activeTourProgress = 0;
    if (!keepHighlight) guidedStep3Highlight = false;
    if (tourRafId) {
      cancelAnimationFrame(tourRafId);
      tourRafId = 0;
    }
    if (activeAudioEl) {
      try {
        activeAudioEl.pause();
        activeAudioEl.removeAttribute('src');
        activeAudioEl.load();
      } catch {}
      activeAudioEl = null;
    }
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch {}
    if (wasSpeaking && prevHabitId) {
      emit('tour-end', { habitId: prevHabitId });
    }
    if (shouldRender && wasSpeaking) {
      render();
    } else {
      syncTourButtonDom();
    }
  }
  function startSpeechFallbackTour(hb) {
    if (!hb || typeof window === 'undefined' || !window.speechSynthesis) {
      stopNarration(true);
      return;
    }
    const text = buildHabitNarrationScript(hb);
    if (!text) {
      stopNarration(true);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = 'ja-JP';
      utt.rate = 1.0;
      utt.pitch = 1.0;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const jpVoice =
        voices.find((v) => /ja/i.test(v.lang) && /Nanami|Google|Kyoko|O-Ren|Haruka/i.test(v.name)) ||
        voices.find((v) => /ja/i.test(v.lang));
      if (jpVoice) utt.voice = jpVoice;
      speakingHabitId = hb.id;
      activeTourChapter = 0;
      activeTourProgress = 0;
      speechFallbackStartMs = performance.now();
      speechFallbackEstMs = Math.max(14000, Math.min(36000, text.length * 145));
      const tickSpeech = () => {
        if (speakingHabitId !== hb.id) return;
        const elapsed = performance.now() - speechFallbackStartMs;
        applyTourProgress(hb, Math.min(0.98, elapsed / speechFallbackEstMs));
        tourRafId = requestAnimationFrame(tickSpeech);
      };
      utt.onend = () => {
        if (speakingHabitId === hb.id) {
          applyTourProgress(hb, 1);
          stopNarration(true, { keepHighlight: true });
        }
      };
      utt.onerror = () => {
        if (speakingHabitId === hb.id) {
          stopNarration(true);
        }
      };
      window.speechSynthesis.speak(utt);
      render();
      applyTourProgress(hb, 0.02);
      tourRafId = requestAnimationFrame(tickSpeech);
    } catch {
      stopNarration(true);
    }
  }
  function toggleNarration(hb) {
    if (!hb || typeof window === 'undefined') return;
    if (speakingHabitId === hb.id) {
      stopNarration(true);
      return;
    }
    stopNarration(false);
    speakingHabitId = hb.id;
    activeTourChapter = 0;
    activeTourProgress = 0;
    guidedStep3Highlight = false;
    const audio = new Audio(`audio/${encodeURIComponent(hb.id)}.mp3?v=${ASSET_VERSION}`);
    audio.preload = 'auto';
    activeAudioEl = audio;
    let fellBack = false;
    const fallbackOnce = () => {
      if (fellBack || speakingHabitId !== hb.id) return;
      fellBack = true;
      if (activeAudioEl === audio) {
        try {
          audio.pause();
        } catch {}
        activeAudioEl = null;
      }
      if (tourRafId) {
        cancelAnimationFrame(tourRafId);
        tourRafId = 0;
      }
      startSpeechFallbackTour(hb);
    };
    const tickAudio = () => {
      if (speakingHabitId !== hb.id || activeAudioEl !== audio) return;
      const dur = Number.isFinite(audio.duration) && audio.duration > 1 ? audio.duration : 30;
      applyTourProgress(hb, audio.currentTime / dur);
      if (!audio.paused && !audio.ended) {
        tourRafId = requestAnimationFrame(tickAudio);
      }
    };
    audio.addEventListener('error', fallbackOnce, { once: true });
    audio.addEventListener('ended', () => {
      if (speakingHabitId === hb.id && activeAudioEl === audio) {
        applyTourProgress(hb, 1);
        stopNarration(true, { keepHighlight: true });
      }
    });
    render();
    applyTourProgress(hb, 0.01);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (speakingHabitId !== hb.id || activeAudioEl !== audio) return;
          tourRafId = requestAnimationFrame(tickAudio);
        })
        .catch(() => fallbackOnce());
    } else {
      tourRafId = requestAnimationFrame(tickAudio);
    }
  }
  /* ---------- Step 3：30秒 呼吸リズム同期タイマー（外側脈動・文字被り0px保証） ---------- */
  const BREATH_RING_RADIUS = 43;
  const BREATH_RING_CIRC = 2 * Math.PI * BREATH_RING_RADIUS;
  const breathTimer = {
    running: false,
    completed: false,
    durationSec: 30,
    elapsedSec: 0,
    lastTs: 0,
    rafId: 0,
    dom: null,
  };
  function syncBreathTimerDom() {
    const dom = breathTimer.dom;
    if (!dom) return;
    const total = Math.max(10, breathTimer.durationSec || 30);
    const elapsed = Math.max(0, Math.min(total, breathTimer.elapsedSec));
    const remaining = Math.max(0, total - elapsed);
    const progress01 = elapsed / total;
    if (dom.progressRing) {
      dom.progressRing.style.strokeDashoffset = String(BREATH_RING_CIRC * (1 - progress01));
    }
    if (dom.countdown) {
      dom.countdown.textContent = formatClockSeconds(remaining);
    }
    if (breathTimer.completed) {
      if (dom.phaseMini) dom.phaseMini.textContent = '完了';
      if (dom.guideTitle) dom.guideTitle.textContent = '完了しました';
      if (dom.guideSub) {
        const hasNext = state.scStepIndex + 1 < state.scSteps.length;
        dom.guideSub.textContent = hasNext
          ? '次の手順へ進んで順番にゆるめましょう'
          : 'すべての手順が完了しました';
      }
      if (dom.pulseRing) {
        dom.pulseRing.style.transform = 'scale(1)';
        dom.pulseRing.style.strokeOpacity = '0.78';
      }
    } else if (!breathTimer.running && elapsed === 0) {
      if (dom.phaseMini) dom.phaseMini.textContent = '待機';
      if (dom.guideTitle) dom.guideTitle.textContent = `${breathTimer.durationSec}秒 呼吸リズム`;
      if (dom.guideSub) dom.guideSub.textContent = '4秒吸って、6秒かけて吐きます';
      if (dom.pulseRing) {
        dom.pulseRing.style.transform = 'scale(1)';
        dom.pulseRing.style.strokeOpacity = '0.42';
      }
    } else {
      const cyclePos = elapsed % 10;
      const isInhale = cyclePos < 4;
      const phaseFrac = isInhale ? cyclePos / 4 : (cyclePos - 4) / 6;
      /* 外側リング r=47 を scale(1.0)〜scale(1.035) のみで伸縮（絶対に内側へ縮まない） */
      const scale = isInhale ? 1.0 + 0.035 * phaseFrac : 1.035 - 0.035 * phaseFrac;
      const op = isInhale ? 0.42 + 0.46 * phaseFrac : 0.88 - 0.46 * phaseFrac;
      if (dom.phaseMini) dom.phaseMini.textContent = isInhale ? '吸う' : '吐く';
      if (dom.guideTitle) dom.guideTitle.textContent = isInhale ? 'ゆっくり吸う（4秒）' : 'ゆっくり吐く（6秒）';
      if (dom.guideSub) {
        dom.guideSub.textContent = isInhale
          ? '鼻から静かに息を入れます'
          : '肩の力を抜いて長く吐き出します';
      }
      if (dom.pulseRing) {
        dom.pulseRing.style.transform = `scale(${scale.toFixed(4)})`;
        dom.pulseRing.style.strokeOpacity = op.toFixed(2);
      }
    }
    if (dom.toggleBtnLabel) {
      dom.toggleBtnLabel.textContent = breathTimer.running
        ? '一時停止'
        : breathTimer.completed
          ? 'もう一度'
          : elapsed > 0
            ? 'つづける'
            : 'はじめる';
    }
    if (dom.nextBtn) {
      const hasNext = state.scStepIndex + 1 < state.scSteps.length;
      dom.nextBtn.hidden = !(breathTimer.completed && hasNext);
    }
  }
  function stopBreathTimer({ reset = false } = {}) {
    breathTimer.running = false;
    if (breathTimer.rafId) {
      cancelAnimationFrame(breathTimer.rafId);
      breathTimer.rafId = 0;
    }
    if (reset) {
      breathTimer.elapsedSec = 0;
      breathTimer.completed = false;
    }
    syncBreathTimerDom();
  }
  function startBreathTimer() {
    if (breathTimer.completed) {
      breathTimer.elapsedSec = 0;
      breathTimer.completed = false;
    }
    breathTimer.running = true;
    breathTimer.lastTs = performance.now();
    const tick = (now) => {
      if (!breathTimer.running) return;
      const dt = Math.min(0.2, Math.max(0, (now - breathTimer.lastTs) / 1000));
      breathTimer.lastTs = now;
      breathTimer.elapsedSec = Math.min(breathTimer.durationSec, breathTimer.elapsedSec + dt);
      if (breathTimer.elapsedSec >= breathTimer.durationSec) {
        breathTimer.running = false;
        breathTimer.completed = true;
        breathTimer.rafId = 0;
        syncBreathTimerDom();
        return;
      }
      syncBreathTimerDom();
      breathTimer.rafId = requestAnimationFrame(tick);
    };
    syncBreathTimerDom();
    breathTimer.rafId = requestAnimationFrame(tick);
  }
  /* ---------- スクロール補助 ＆ レイヤースイッチ配置 ---------- */
  function scrollTopNow() {
    if (panelScrollWrap) panelScrollWrap.scrollTop = 0;
  }
  function parkLayerSwitch() {
    if (layerSwitchEl && layerSwitchDock && layerSwitchEl.parentElement !== layerSwitchDock) {
      layerSwitchDock.appendChild(layerSwitchEl);
    }
  }
  function createLayerSlot(compact = false) {
    const slot = h('div', { class: `layer-slot${compact ? ' is-compact' : ''}` });
    if (layerSwitchEl) slot.appendChild(layerSwitchEl);
    return slot;
  }
  function makeStepDotsNav() {
    const hasCauseTarget = Boolean(state.currentHabit || state.currentStory);
    const hasCareTarget = Boolean(state.currentHabit);
    const items = [
      { n: 1, label: '選ぶ', enabled: true },
      { n: 2, label: '原因', enabled: hasCauseTarget },
      { n: 3, label: 'ケア', enabled: hasCareTarget },
    ];
    return h(
      'nav',
      { class: 'step-dots-nav', 'aria-label': 'ステップ進行' },
      ...items.map((it) => {
        const isCurrent = state.step === it.n;
        const isDone = state.step > it.n;
        return h(
          'button',
          {
            type: 'button',
            class: `step-dot-btn${isCurrent ? ' is-current' : ''}${isDone ? ' is-done' : ''}`,
            disabled: !it.enabled,
            'aria-current': isCurrent ? 'step' : 'false',
            'aria-label': `ステップ${it.n}：${it.label}`,
            onclick: () => goToStep(it.n),
          },
          h('span', { class: 'step-dot-pip', 'aria-hidden': 'true' }),
          h('span', { text: it.label }),
        );
      }),
    );
  }
  /* ---------- ステップ遷移アクション ---------- */
  function goToStep(targetStep) {
    if (targetStep === 1) {
      stopNarration(false);
      stopBreathTimer({ reset: true });
      if (state.step === 3 && state.currentHabit) {
        emit('selfcare-close', state.currentHabit.id);
      }
      state.step = 1;
      state.focusedRoleMuscleId = null;
      state.causesOpen = false;
      state.rolesOpen = false;
      state.explainOpen = false;
      const isHomeLanding = state.step1Route === 'home' && !state.searchQuery.trim();
      if (isHomeLanding) {
        setSheetState('mid');
        emit('home-return');
      } else {
        setSheetState('full');
      }
      render();
      scrollTopNow();
      return;
    }
    if (targetStep === 2) {
      if (!state.currentHabit && !state.currentStory) return;
      stopBreathTimer({ reset: true });
      if (state.step === 3 && state.currentHabit) {
        emit('selfcare-close', state.currentHabit.id);
      } else if (state.step === 1) {
        if (state.activeType === 'story' && state.currentStory) {
          emit('story', state.currentStory.id);
        } else if (state.currentHabit) {
          emit('habit', state.currentHabit.id);
        }
      }
      state.step = 2;
      state.focusedRoleMuscleId = null;
      state.causesOpen = false;
      state.rolesOpen = false;
      state.explainOpen = false;
      setSheetState('mid');
      render();
      scrollTopNow();
      return;
    }
    if (targetStep === 3) {
      if (!state.currentHabit) return;
      openStep3SelfCare(state.currentHabit);
    }
  }
  function openHabitStep2(hb, opts = {}) {
    const resolved = resolveHabit(hb);
    if (!resolved) return;
    stopNarration(false);
    stopBreathTimer({ reset: true });
    if (!opts.keepFeelingContext) {
      state.feelingContext = null;
    }
    state.pickedPart = null;
    state.activeType = 'habit';
    state.currentHabit = resolved;
    state.currentStory = null;
    state.focusedRoleMuscleId = null;
    state.causesOpen = false;
    state.rolesOpen = false;
    state.explainOpen = false;
    state.step = 2;
    renderScrubberVisual(75);
    setSheetState('mid');
    render();
    scrollTopNow();
    if (!opts.fromExternal) {
      emit('habit', resolved.id);
    }
  }
  function openStoryStep2(stObj, stepIdx = 0, opts = {}) {
    const resolved = resolveStory(stObj);
    if (!resolved) return;
    stopNarration(false);
    stopBreathTimer({ reset: true });
    state.feelingContext = null;
    state.pickedPart = null;
    state.activeType = 'story';
    state.currentStory = resolved;
    state.storyStepIdx = Math.max(0, Math.min((resolved.steps?.length || 1) - 1, Number(stepIdx) || 0));
    const fallbackHabit =
      resolveHabit(resolved.relatedHabitId) ||
      habits.find((hItem) => (hItem.shorten || []).some((m) => (resolved.steps?.[0]?.focus || []).includes(m))) ||
      habits[0] ||
      null;
    state.currentHabit = fallbackHabit;
    state.focusedRoleMuscleId = null;
    state.causesOpen = false;
    state.rolesOpen = false;
    state.explainOpen = false;
    state.step = 2;
    setSheetState('mid');
    render();
    scrollTopNow();
    if (!opts.fromExternal) {
      emit('story', resolved.id);
    }
  }
  function openStep3SelfCare(hb, initialStepIdx = 0) {
    const resolved = resolveHabit(hb) || state.currentHabit;
    if (!resolved) return;
    stopNarration(false);
    stopBreathTimer({ reset: true });
    state.currentHabit = resolved;
    state.activeType = 'habit';
    state.focusedRoleMuscleId = null;
    state.pickedPart = null;
    state.scSteps = buildSelfCareSteps(resolved);
    const clampedIdx = Math.max(0, Math.min(Math.max(0, state.scSteps.length - 1), Number(initialStepIdx) || 0));
    state.scStepIndex = clampedIdx;
    state.step = 3;
    const curStep = state.scSteps[clampedIdx] || state.scSteps[0];
    breathTimer.durationSec = curStep?.durationSec || 30;
    setSheetState('mid');
    render();
    scrollTopNow();
    if (curStep) {
      emitSelfCareStepPayload(resolved, curStep, clampedIdx, false);
    } else {
      emit('selfcare', resolved.id);
    }
  }
  function emitSelfCareStepPayload(hb, st, idx, toolSwitchOnly = false) {
    if (!hb || !st?.muscleId) return;
    const profile = resolveCareProfile(st.muscleId, st.tool, st.shortName);
    st.tool = profile.tool;
    st.motion = toolSwitchOnly ? profile.motion : st.motion || profile.motion;
    emit('selfcare-step', {
      habitId: hb.id,
      muscleId: st.muscleId,
      id: st.muscleId,
      index: idx,
      stepIndex: idx,
      tool: st.tool,
      motion: st.motion,
      handPose: profile.handPose,
      supportSurface: profile.supportSurface,
      strokeTarget: st.strokeTarget || null,
      toolSwitchOnly,
    });
  }
  /* ---------- 検索ロジック ---------- */
  function matchSearchItems(qRaw) {
    const q = String(qRaw || '').trim().toLowerCase();
    if (!q) return { habits: [], feelings: [], lines: [] };
    const matchedFeelings = allFeelings.filter((f) =>
      `${f.label || ''} ${f.partBadge || ''} ${f.tag || ''}`.toLowerCase().includes(q),
    );
    const matchedHabits = habits.filter((hb) => {
      const mText = [...(hb.shorten || []), ...(hb.lengthen || [])]
        .map((id) => `${shortMuscleNameOf(id)} ${nameOf(id)}`)
        .join(' ');
      const blob =
        `${hb.label || ''} ${hb.symptom || ''} ${hb.feel || ''} ${hb.occupation || ''} ${hb.group || ''} ${hb.causalSummary || ''} ${mText}`.toLowerCase();
      return blob.includes(q);
    });
    const matchedLines = lines.filter((l) =>
      `${l.id || ''} ${l.tag || ''} ${l.name || ''} ${l.oneLine || ''} ${l.desc || ''}`
        .toLowerCase()
        .includes(q),
    );
    return { habits: matchedHabits, feelings: matchedFeelings, lines: matchedLines };
  }
  /* ---------- 描画部品：3D直接タップ時のミニ部位バナー ---------- */
  function renderPickedPartBanner() {
    if (!state.pickedPart) return null;
    const p = state.pickedPart;
    const friendly = shortMuscleNameOf(p.id, p.name);
    const official = p.name && p.name !== friendly ? `（${p.name}）` : '';
    return h(
      'div',
      { class: 'picked-part-banner', role: 'status' },
      h(
        'div',
        { class: 'picked-part-info' },
        h('p', { class: 'picked-part-title', text: `選択中：${friendly}${official}` }),
        p.action ? h('p', { class: 'picked-part-sub', text: sanitizeText(p.action) }) : null,
      ),
      h(
        'div',
        { class: 'picked-part-actions' },
        p.relatedHabit
          ? h('button', {
              type: 'button',
              class: 'mini-action-btn is-primary',
              text: '関連する動きへ',
              onclick: () => {
                const hb = resolveHabit(p.relatedHabit.id);
                if (hb) openHabitStep2(hb);
              },
            })
          : null,
        h('button', {
          type: 'button',
          class: 'mini-action-btn',
          text: '閉じる',
          onclick: () => {
            state.pickedPart = null;
            emit('part-close');
            render();
          },
        }),
      ),
    );
  }
  /* ---------- 描画部品：リスト行 ---------- */
  function makeFeelingRow(f) {
    const matchedHabits = (f.habits || []).map((hid) => resolveHabit(hid)).filter(Boolean);
    return h(
      'button',
      {
        type: 'button',
        class: 'list-row-btn',
        'data-feel': f.label,
        onclick: () => {
          const primary = matchedHabits[0] || habits[0];
          if (!primary) return;
          state.feelingContext = {
            label: f.label,
            habits: matchedHabits.length ? matchedHabits : [primary],
          };
          openHabitStep2(primary, { keepFeelingContext: true });
        },
      },
      h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('feel')),
      h(
        'span',
        { class: 'row-body' },
        h('span', { class: 'row-title', text: sanitizeText(f.label) }),
        matchedHabits[0]
          ? h('span', {
              class: 'row-sub',
              text: `関係する動き：${matchedHabits.slice(0, 2).map((x) => cleanTitle(x.label)).join(' ／ ')}`,
            })
          : null,
      ),
      h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
    );
  }
  function makeHabitRow(hb) {
    const isCurrent = state.currentHabit?.id === hb.id;
    const sub = sanitizeText(hb.symptom || hb.feel || hb.occupation || '');
    return h(
      'button',
      {
        type: 'button',
        class: `list-row-btn${isCurrent ? ' is-active' : ''}`,
        'data-habit': hb.id,
        onclick: () => openHabitStep2(hb),
      },
      h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('habit')),
      h(
        'span',
        { class: 'row-body' },
        h('span', { class: 'row-title', text: cleanTitle(hb.label) }),
        sub ? h('span', { class: 'row-sub', text: sub }) : null,
      ),
      h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
    );
  }
  function makeLineRow(l, onTap) {
    const isSelected = state.activeLineId === l.id;
    return h(
      'button',
      {
        type: 'button',
        class: `list-row-btn${isSelected ? ' is-active' : ''}`,
        'data-line': l.id,
        onclick: onTap,
      },
      h('span', { class: 'row-color-dot', style: { background: l.color || '#B88E3E' } }),
      h(
        'span',
        { class: 'row-body' },
        h('span', {
          class: 'row-title',
          text: `${l.tag || l.name}${l.name && l.tag ? `（${l.name}）` : ''}`,
        }),
        l.oneLine ? h('span', { class: 'row-sub', text: sanitizeText(l.oneLine) }) : null,
      ),
      h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
    );
  }
  /* ---------- 描画：ステップ ①「選ぶ」（ホーム ＆ 各一覧） ---------- */
  function renderStep1() {
    const frag = document.createDocumentFragment();
    const pickedBanner = renderPickedPartBanner();
    if (pickedBanner) frag.append(pickedBanner);
    if (state.step1Route === 'home') {
      frag.append(
        h(
          'div',
          { class: 'home-header-row' },
          h('h2', { class: 'home-serif-heading', text: '気になる場所を3Dでタップ' }),
        ),
      );
      frag.append(createLayerSlot(false));
      const searchResultsWrap = h('div', { class: 'search-results-region' });
      const homeMainEntries = h('div', { class: 'home-entries-region' });
      const clearBtn = h(
        'button',
        {
          type: 'button',
          class: 'search-clear-icon-btn',
          'aria-label': '検索をクリア',
          hidden: !state.searchQuery.trim(),
          onclick: () => {
            state.searchQuery = '';
            searchInput.value = '';
            clearBtn.hidden = true;
            setSheetState('mid');
            syncSearchSection();
            syncStageChromeVisibility();
          },
        },
        icon('close', 'ico-sm'),
      );
      const syncSearchSection = () => {
        const q = state.searchQuery.trim();
        searchResultsWrap.textContent = '';
        clearBtn.hidden = !q;
        if (!q) {
          homeMainEntries.hidden = false;
          return;
        }
        homeMainEntries.hidden = true;
        const matched = matchSearchItems(q);
        const total = matched.feelings.length + matched.habits.length + matched.lines.length;
        searchResultsWrap.append(
          h('p', { class: 'search-count-note', text: `「${q}」の検索結果：${total}件` }),
        );
        const listEl = h('div', { class: 'full-row-stack' });
        if (total === 0) {
          listEl.append(
            h('p', {
              class: 'row-sub',
              text: '該当が見つかりませんでした。「肩」「腰」「デスク」「ゴルフ」「足裏」などでお試しください。',
            }),
          );
        } else {
          for (const f of matched.feelings) listEl.append(makeFeelingRow(f));
          for (const hb of matched.habits) listEl.append(makeHabitRow(hb));
          for (const l of matched.lines) {
            listEl.append(
              makeLineRow(l, () => {
                state.searchQuery = '';
                state.step1Route = 'lines';
                state.activeLineId = l.id;
                setSheetState('mid');
                render();
                scrollTopNow();
                emit('line', l.id);
              }),
            );
          }
        }
        searchResultsWrap.append(listEl);
      };
      const searchInput = h('input', {
        type: 'search',
        id: 'home-search-input',
        class: 'search-input',
        placeholder: '動作・お悩みから探す',
        value: state.searchQuery,
        'aria-label': '動作・お悩みから探す',
        onfocus: () => {
          if (state.sheetState !== 'full') setSheetState('full');
        },
        oninput: (e) => {
          state.searchQuery = e.target.value || '';
          if (state.searchQuery.trim() && state.sheetState !== 'full') {
            setSheetState('full');
          }
          syncSearchSection();
          syncStageChromeVisibility();
        },
      });
      frag.append(
        h(
          'div',
          { class: 'inline-search-shell' },
          h(
            'div',
            { class: 'inline-search-field' },
            icon('search', 'inline-search-icon ico-sm'),
            searchInput,
            clearBtn,
          ),
        ),
      );
      /* クイック入口チップ（3列すっきり） */
      const quickChips = h(
        'div',
        { class: 'home-quick-chips' },
        h(
          'button',
          {
            type: 'button',
            id: 'entry-feel',
            class: 'quick-entry-chip',
            onclick: () => {
              state.step1Route = 'feel-regions';
              setSheetState('full');
              render();
              scrollTopNow();
            },
          },
          icon('feel'),
          h('span', { text: '症状から' }),
        ),
        h(
          'button',
          {
            type: 'button',
            id: 'entry-habits',
            class: 'quick-entry-chip',
            onclick: () => {
              state.step1Route = 'habit-cats';
              setSheetState('full');
              render();
              scrollTopNow();
            },
          },
          icon('habit'),
          h('span', { text: `${habits.length}動作` }),
        ),
        h(
          'button',
          {
            type: 'button',
            id: 'entry-lines',
            class: 'quick-entry-chip',
            onclick: () => {
              state.step1Route = 'lines';
              setSheetState('full');
              render();
              scrollTopNow();
            },
          },
          icon('line'),
          h('span', { text: `${lines.length}筋膜ライン` }),
        ),
      );
      const mCfgHome = loadMonetizeConfig();
      const homeCheckHref = isSafeHttpsUrl(mCfgHome.clinicCheckUrl)
        ? mCfgHome.clinicCheckUrl.trim()
        : '';
      const homeHpHref = isSafeHttpsUrl(mCfgHome.clinicCtaUrl)
        ? mCfgHome.clinicCtaUrl.trim()
        : '';
      const homeClinicCards = [];
      if (mCfgHome.deployMode === 'clinic' && homeCheckHref) {
        homeClinicCards.push(
          h(
            'a',
            {
              id: 'home-clinic-card',
              class: 'home-clinic-card',
              href: homeCheckHref,
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            h(
              'span',
              { class: 'home-clinic-body' },
              h('span', {
                class: 'home-clinic-kicker',
                text: '監修：Rooton カイロプラクティック',
              }),
              h('span', {
                class: 'home-clinic-title',
                text: '30秒セルフチェックを試す',
              }),
            ),
            h('span', { class: 'home-clinic-ext', 'aria-hidden': 'true', text: '↗' }),
          ),
        );
      }
      if (mCfgHome.deployMode === 'clinic' && homeHpHref) {
        homeClinicCards.push(
          h(
            'a',
            {
              id: 'home-clinic-hp-card',
              class: 'home-clinic-card is-subtle',
              href: homeHpHref,
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            h(
              'span',
              { class: 'home-clinic-body' },
              h('span', {
                class: 'home-clinic-kicker',
                text: '東京・中目黒／WHO基準カイロプラクター監修',
              }),
              h('span', {
                class: 'home-clinic-title',
                text: '公式ホームページを開く',
              }),
            ),
            h('span', { class: 'home-clinic-ext', 'aria-hidden': 'true', text: '↗' }),
          ),
        );
      }
      homeMainEntries.append(quickChips);
      if (homeClinicCards.length) {
        homeMainEntries.append(h('div', { class: 'home-clinic-stack' }, ...homeClinicCards));
      }
      if (isAdminView) {
        homeMainEntries.append(
          h(
            'a',
            {
              href: 'review.html',
              id: 'entry-checklist',
              class: 'list-row-btn',
              style: { 'text-decoration': 'none', color: 'inherit', 'margin-top': '8px' },
            },
            h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('playTriangle')),
            h(
              'span',
              { class: 'row-body' },
              h('span', { class: 'row-title', text: `【管理用】全${habits.length}動作・音声・図解一覧` }),
              h('span', { class: 'row-sub', text: '全アニメーション・台本・ブログ連動の確認ページ' }),
            ),
            h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
          ),
        );
      }
      frag.append(homeMainEntries, searchResultsWrap);
      syncSearchSection();
      return frag;
    }
    /* サブルート共通の戻るバー */
    const backBtn = h(
      'button',
      {
        type: 'button',
        class: 'back-pill-btn',
        onclick: () => {
          if (state.step1Route === 'feel-list') {
            state.step1Route = 'feel-regions';
            setSheetState('full');
          } else if (state.step1Route === 'habit-list' || state.step1Route === 'stories') {
            state.step1Route = 'habit-cats';
            setSheetState('full');
          } else {
            const hadLine = state.step1Route === 'lines' && Boolean(state.activeLineId);
            if (hadLine) {
              state.activeLineId = null;
            }
            state.step1Route = 'home';
            setSheetState('mid');
            emit('home-return');
          }
          render();
          scrollTopNow();
        },
      },
      icon('back', 'ico-sm'),
      h('span', { text: '戻る' }),
    );
    if (state.step1Route === 'hotspot-list') {
      const hs = HOTSPOT_CATALOG[state.hotspotId] || HOTSPOT_CATALOG['neck-shoulder'];
      const matched = hs.habitIds.map((id) => resolveHabit(id)).filter(Boolean);
      frag.append(
        h('div', { class: 'subnav-bar' }, backBtn, h('h2', { class: 'subnav-title', text: hs.title })),
      );
      frag.append(createLayerSlot(true));
      const stack = h('div', { class: 'full-row-stack' });
      for (const hb of matched) stack.append(makeHabitRow(hb));
      frag.append(stack);
      return frag;
    }
    if (state.step1Route === 'feel-regions') {
      frag.append(
        h('div', { class: 'subnav-bar' }, backBtn, h('h2', { class: 'subnav-title', text: 'どのあたりが気になりますか' })),
      );
      const stack = h('div', { class: 'full-row-stack' });
      for (const reg of FEEL_REGIONS) {
        const count = allFeelings.filter((f) => classifyFeelingRegion(f) === reg.id).length;
        stack.append(
          h(
            'button',
            {
              type: 'button',
              class: 'list-row-btn',
              'data-feel-region-btn': reg.id,
              onclick: () => {
                state.feelRegionId = reg.id;
                state.step1Route = 'feel-list';
                setSheetState('full');
                render();
                scrollTopNow();
              },
            },
            h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('feel')),
            h(
              'span',
              { class: 'row-body' },
              h('span', { class: 'row-title', text: `${reg.label}（${count}）` }),
              h('span', { class: 'row-sub', text: reg.sub }),
            ),
            h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
          ),
        );
      }
      frag.append(stack);
      return frag;
    }
    if (state.step1Route === 'feel-list') {
      const reg = FEEL_REGIONS.find((r) => r.id === state.feelRegionId) || FEEL_REGIONS[0];
      const items = allFeelings.filter((f) => classifyFeelingRegion(f) === reg.id);
      frag.append(
        h(
          'div',
          { class: 'subnav-bar' },
          backBtn,
          h('h2', { class: 'subnav-title', text: `${reg.label}の症状（${items.length}件）` }),
        ),
      );
      const stack = h('div', { class: 'full-row-stack' });
      for (const f of items) stack.append(makeFeelingRow(f));
      frag.append(stack);
      return frag;
    }
    if (state.step1Route === 'habit-cats') {
      frag.append(
        h('div', { class: 'subnav-bar' }, backBtn, h('h2', { class: 'subnav-title', text: '普段の動き・姿勢から探す' })),
      );
      const stack = h('div', { class: 'full-row-stack' });
      for (const cat of HABIT_CATEGORIES_4) {
        const list = habitsByCat4[cat.id] || [];
        stack.append(
          h(
            'button',
            {
              type: 'button',
              class: 'list-row-btn',
              'data-habit-cat': cat.id,
              onclick: () => {
                state.habitCatId = cat.id;
                state.step1Route = 'habit-list';
                setSheetState('full');
                render();
                scrollTopNow();
              },
            },
            h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon(cat.icon)),
            h(
              'span',
              { class: 'row-body' },
              h('span', { class: 'row-title', text: `${cat.label}（${list.length}）` }),
              h('span', { class: 'row-sub', text: cat.sub }),
            ),
            h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
          ),
        );
      }
      if (stories.length > 0) {
        stack.append(
          h(
            'button',
            {
              type: 'button',
              class: 'list-row-btn',
              'data-habit-cat': 'stories',
              onclick: () => {
                state.step1Route = 'stories';
                setSheetState('full');
                render();
                scrollTopNow();
              },
            },
            h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('story')),
            h(
              'span',
              { class: 'row-body' },
              h('span', { class: 'row-title', text: `連動4ステップ解説（${stories.length}編）` }),
              h('span', { class: 'row-sub', text: '1つのクセから全身へ張りが広がる流れを4段階で見る' }),
            ),
            h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
          ),
        );
      }
      stack.append(
        h(
          'button',
          {
            type: 'button',
            class: 'list-row-btn',
            'data-habit-cat': 'all',
            onclick: () => {
              state.habitCatId = 'all';
              state.step1Route = 'habit-list';
              setSheetState('full');
              render();
              scrollTopNow();
            },
          },
          h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('habit')),
          h(
            'span',
            { class: 'row-body' },
            h('span', { class: 'row-title', text: `全${habits.length}動作を一覧で見る` }),
            h('span', { class: 'row-sub', text: 'すべての姿勢・仕事・スポーツ動作をまとめて表示' }),
          ),
          h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
        ),
      );
      frag.append(stack);
      return frag;
    }
    if (state.step1Route === 'habit-list') {
      const catMeta = HABIT_CATEGORIES_4.find((c) => c.id === state.habitCatId);
      const list = state.habitCatId === 'all' ? habits : habitsByCat4[state.habitCatId] || habits;
      const heading = catMeta ? `${catMeta.label}（${list.length}件）` : `全${list.length}動作一覧`;
      frag.append(h('div', { class: 'subnav-bar' }, backBtn, h('h2', { class: 'subnav-title', text: heading })));
      const stack = h('div', { class: 'full-row-stack' });
      for (const hb of list) stack.append(makeHabitRow(hb));
      frag.append(stack);
      return frag;
    }
    if (state.step1Route === 'stories') {
      frag.append(
        h(
          'div',
          { class: 'subnav-bar' },
          backBtn,
          h('h2', { class: 'subnav-title', text: `連動4ステップ解説（${stories.length}編）` }),
        ),
      );
      const stack = h('div', { class: 'full-row-stack' });
      for (const stObj of stories) {
        stack.append(
          h(
            'button',
            {
              type: 'button',
              class: 'list-row-btn',
              'data-story': stObj.id,
              onclick: () => openStoryStep2(stObj, 0),
            },
            h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('story')),
            h(
              'span',
              { class: 'row-body' },
              h('span', { class: 'row-title', text: cleanTitle(stObj.title) }),
              stObj.lead ? h('span', { class: 'row-sub', text: sanitizeText(stObj.lead) }) : null,
            ),
            h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
          ),
        );
      }
      frag.append(stack);
      return frag;
    }
    if (state.step1Route === 'lines') {
      frag.append(
        h(
          'div',
          { class: 'subnav-bar' },
          backBtn,
          h('h2', { class: 'subnav-title', text: `全身${lines.length}本の筋膜ライン図鑑` }),
        ),
      );
      frag.append(createLayerSlot(true));
      const activeLine = state.activeLineId ? lineById.get(state.activeLineId) : null;
      if (activeLine) {
        const relatedHabits = habits.filter((hb) => (hb.lines || []).includes(activeLine.id)).slice(0, 5);
        const uniqTrack = [
          ...new Set((activeLine.track || []).slice(0, 6).map((mId) => shortMuscleNameOf(mId)).filter(Boolean)),
        ];
        const lineDesc = sanitizeText(activeLine.desc || activeLine.oneLine || '');
        frag.append(
          h(
            'div',
            { class: 'line-detail-card' },
            h(
              'div',
              { class: 'line-detail-head' },
              h('span', { class: 'row-color-dot', style: { background: activeLine.color || '#B88E3E' } }),
              h('h3', {
                class: 'line-detail-name',
                text: `${activeLine.tag || activeLine.name}${activeLine.name && activeLine.tag ? `（${activeLine.name}）` : ''}`,
              }),
            ),
            uniqTrack.length ? h('p', { class: 'row-sub', text: `通り道：${uniqTrack.join(' → ')}` }) : null,
            relatedHabits.length
              ? h(
                  'div',
                  null,
                  h('p', { class: 'line-detail-subhead', text: '関係する動き（タップで原因と張りを表示）：' }),
                  h(
                    'div',
                    { class: 'pill-wrap-row' },
                    ...relatedHabits.map((hb) =>
                      h('button', {
                        type: 'button',
                        class: 'action-pill-btn',
                        text: cleanTitle(hb.label),
                        onclick: () => openHabitStep2(hb),
                      }),
                    ),
                  ),
                )
              : null,
            lineDesc
              ? (() => {
                  const lblSpan = h('span', { text: 'このラインの解説を見る' });
                  return h(
                    'details',
                    {
                      class: 'detail-drawer',
                      style: { 'margin-top': '10px' },
                      ontoggle: (e) => {
                        lblSpan.textContent = e.currentTarget.open ? 'このラインの解説を閉じる' : 'このラインの解説を見る';
                      },
                    },
                    h(
                      'summary',
                      { class: 'detail-drawer-summary' },
                      lblSpan,
                      icon('chevronDown', 'detail-drawer-arrow'),
                    ),
                    h('div', { class: 'detail-drawer-body' }, h('p', { class: 'causal-lead', text: lineDesc })),
                  );
                })()
              : null,
          ),
        );
      }
      frag.append(
        h(
          'button',
          {
            type: 'button',
            class: `list-row-btn${!state.activeLineId ? ' is-active' : ''}`,
            style: { 'margin-bottom': '8px' },
            onclick: () => {
              state.activeLineId = null;
              emit('all-lines');
              render();
            },
          },
          h('span', { class: 'row-leading', 'aria-hidden': 'true' }, icon('line')),
          h(
            'span',
            { class: 'row-body' },
            h('span', { class: 'row-title', text: `全身${lines.length}本のラインをまとめて表示` }),
            h('span', { class: 'row-sub', text: '全身を包む筋膜のつながり全体を見る' }),
          ),
        ),
      );
      const stack = h('div', { class: 'full-row-stack' });
      for (const l of lines) {
        stack.append(
          makeLineRow(l, () => {
            state.activeLineId = l.id;
            setSheetState('mid');
            render();
            scrollTopNow();
            emit('line', l.id);
          }),
        );
      }
      frag.append(stack);
      return frag;
    }
    return frag;
  }
  /* ---------- 描画：ステップ ②「原因の動き」 ---------- */
  function renderStep2() {
    tourBtnMainEl = null;
    tourBtnSubEl = null;
    tourProgressFillEl = null;
    step3OutlineBtnEl = null;
    if (state.activeType === 'story' && state.currentStory) {
      return renderStep2Story(state.currentStory);
    }
    const hb = state.currentHabit || habits[0];
    if (!hb) return renderStep1();
    const wrap = h('div', { class: 'step2-wrap' });
    const pickedBanner = renderPickedPartBanner();
    if (pickedBanner) wrap.append(pickedBanner);
    wrap.append(
      h(
        'div',
        { class: 'step2-hero-head' },
        h('h2', { class: 'step2-hero-title', text: cleanTitle(hb.label) }),
        h(
          'div',
          { class: 'step2-panel-nav-row' },
          h(
            'button',
            {
              type: 'button',
              class: 'back-pill-btn is-panel-only',
              id: 'btn-step2-back',
              onclick: () => goToStep(1),
            },
            icon('back', 'ico-sm'),
            h('span', { text: '戻る' }),
          ),
          makeStepDotsNav(),
        ),
      ),
    );
    const isSpeakingThis = speakingHabitId === hb.id;
    tourBtnMainEl = h('span', {
      class: 'tour-btn-main',
      text: isSpeakingThis
        ? TOUR_CHAPTER_LABELS[activeTourChapter] || TOUR_CHAPTER_LABELS[1]
        : '30秒 音声ガイドで見る',
    });
    tourBtnSubEl = isSpeakingThis
      ? h('span', { class: 'tour-btn-sub', text: '再生中・タップで停止' })
      : null;
    tourProgressFillEl = h('span', {
      class: 'tour-progress-fill',
      style: { transform: `scaleX(${isSpeakingThis ? activeTourProgress : 0})` },
    });
    const narrationBtn = h(
      'button',
      {
        type: 'button',
        id: 'btn-habit-narration',
        class: `narration-tour-btn${isSpeakingThis ? ' is-speaking' : ''}`,
        'aria-pressed': String(isSpeakingThis),
        onclick: () => toggleNarration(hb),
      },
      h(
        'span',
        { class: 'tour-btn-content' },
        isSpeakingThis ? icon('stopSquare', 'ico-sm') : null,
        h('span', { class: 'tour-btn-text-col' }, tourBtnMainEl, tourBtnSubEl),
      ),
      h('span', { class: 'tour-progress-track', 'aria-hidden': 'true' }, tourProgressFillEl),
    );
    step3OutlineBtnEl = h(
      'button',
      {
        type: 'button',
        id: 'btn-open-step3',
        class: `outline-step3-cta${guidedStep3Highlight ? ' is-guided-highlight' : ''}`,
        onclick: () => openStep3SelfCare(hb),
      },
      h('span', { text: 'ゆるめる手順へ' }),
    );
    wrap.append(h('div', { class: 'step2-action-stack' }, narrationBtn, step3OutlineBtnEl));
    wrap.append(h('div', { class: 'step2-below-fold-layer' }, createLayerSlot(true)));
    /* 1列のゆったりした筋肉リスト（折りたたみ） */
    const shortMuscles = resolveShortenMuscles(hb);
    const shortIdSet = new Set(shortMuscles.map((m) => m.id));
    const longMuscles = resolveLengthenMuscles(hb, shortIdSet);
    const makeRoleRowBtn = (mObj, roleType) => {
      const isFocused = state.focusedRoleMuscleId === mObj.id;
      return h(
        'button',
        {
          type: 'button',
          class: `role-row-btn${isFocused ? ' is-focused' : ''}`,
          'data-role-muscle': mObj.id,
          'aria-pressed': String(isFocused),
          onclick: () => {
            state.rolesOpen = true;
            if (state.focusedRoleMuscleId === mObj.id) {
              state.focusedRoleMuscleId = null;
              emit('trigger-line', hb.id);
            } else {
              state.focusedRoleMuscleId = mObj.id;
              emit('trigger-point', { habitId: hb.id, muscleId: mObj.id, role: roleType });
            }
            render();
          },
        },
        h('span', { class: 'role-row-name', text: mObj.label }),
        h('span', { class: 'role-row-action', 'aria-hidden': 'true', text: isFocused ? '戻す' : '見る' }),
      );
    };
    const rolesSummaryText = h('span', {
      text: state.rolesOpen ? '緊張する側・引かれる側の筋肉を閉じる' : '緊張する側・引かれる側の筋肉を見る',
    });
    wrap.append(
      h(
        'details',
        {
          class: 'detail-drawer',
          id: 'drawer-shrink-stretch',
          open: state.rolesOpen,
          ontoggle: (e) => {
            const prevOpen = state.rolesOpen;
            const isOpen = e.currentTarget.open;
            state.rolesOpen = isOpen;
            rolesSummaryText.textContent = isOpen
              ? '緊張する側・引かれる側の筋肉を閉じる'
              : '緊張する側・引かれる側の筋肉を見る';
            if (isOpen && !prevOpen) {
              setSheetState('full');
              e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          },
        },
        h(
          'summary',
          { class: 'detail-drawer-summary' },
          h(
            'span',
            { class: 'summary-label-group' },
            h(
              'span',
              { class: 'summary-dots', 'aria-hidden': 'true' },
              h('span', { class: 'dot-cause' }),
              h('span', { class: 'dot-symptom' }),
            ),
            rolesSummaryText,
          ),
          icon('chevronDown', 'detail-drawer-arrow'),
        ),
        h(
          'div',
          { class: 'detail-drawer-body is-roles' },
          h(
            'div',
            { class: 'role-section-stack' },
            h(
              'div',
              { class: 'role-group is-short' },
              h(
                'h3',
                { class: 'role-group-head' },
                h('span', { class: 'dot-cause', 'aria-hidden': 'true' }),
                h('span', { text: '緊張して固まる側（原因）' }),
              ),
              h(
                'div',
                { class: 'role-row-list' },
                ...(shortMuscles.length
                  ? shortMuscles.map((m) => makeRoleRowBtn(m, 'short'))
                  : [h('span', { class: 'row-sub', text: '緊張して固まる側' })]),
              ),
            ),
            h(
              'div',
              { class: 'role-group is-long' },
              h(
                'h3',
                { class: 'role-group-head' },
                h('span', { class: 'dot-symptom', 'aria-hidden': 'true' }),
                h('span', { text: '引かれて張る側（症状）' }),
              ),
              h(
                'div',
                { class: 'role-row-list' },
                ...(longMuscles.length
                  ? longMuscles.map((m) => makeRoleRowBtn(m, 'long'))
                  : [h('span', { class: 'row-sub', text: sanitizeText(hb.pulledLabel || hb.symptom || '引かれて張る側') })]),
              ),
            ),
          ),
          state.focusedRoleMuscleId
            ? h('button', {
                type: 'button',
                class: 'focus-reset-btn',
                text: '全体の動き表示に戻す',
                onclick: () => {
                  state.focusedRoleMuscleId = null;
                  emit('trigger-line', hb.id);
                  render();
                },
              })
            : null,
        ),
      ),
    );
    /* 詳しい解説・なぜ戻るのか */
    const oneLineText = sanitizeText(hb.oneLine || '');
    const causalSummary = resolveCausalSummaryText(hb);
    const whyReboundsText = sanitizeText(hb.whyRebounds || '');
    const pointText = sanitizeText(hb.point || '');
    const analogyText = whyReboundsText ? '' : resolveSimpleAnalogyText(hb);
    const tl = hb.triggerLine || hb.goldenLine || resolveTriggerLine(hb.triggerLineId || hb.goldenLineId);
    const quickCheck = sanitizeText(hb.quickCheck || tl?.quickCheck || '');
    const blogUrl = hb.blogSlug ? `https://rootonchiro.com/column/${hb.blogSlug}/` : '';
    const explainSummaryText = h('span', {
      text: state.explainOpen ? '詳しい解説・なぜ戻るのかを閉じる' : '詳しい解説・なぜ戻るのか',
    });
    wrap.append(
      h(
        'details',
        {
          class: 'detail-drawer',
          id: 'drawer-detail-explain',
          open: state.explainOpen,
          ontoggle: (e) => {
            const prevOpen = state.explainOpen;
            const isOpen = e.currentTarget.open;
            state.explainOpen = isOpen;
            explainSummaryText.textContent = isOpen
              ? '詳しい解説・なぜ戻るのかを閉じる'
              : '詳しい解説・なぜ戻るのか';
            if (isOpen && !prevOpen) {
              setSheetState('full');
              e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          },
        },
        h(
          'summary',
          { class: 'detail-drawer-summary' },
          explainSummaryText,
          icon('chevronDown', 'detail-drawer-arrow'),
        ),
        h(
          'div',
          { class: 'detail-drawer-body clinical-explain-body' },
          h('p', { class: 'causal-lead', text: oneLineText || causalSummary }),
          whyReboundsText
            ? h(
                'div',
                { class: 'clinical-callout is-why' },
                h('strong', { class: 'clinical-callout-title', text: 'なぜ痛い場所を揉むだけでは戻るのか' }),
                h('p', { class: 'causal-sub', text: whyReboundsText }),
              )
            : null,
          pointText
            ? h(
                'div',
                { class: 'clinical-callout is-order' },
                h('strong', { class: 'clinical-callout-title', text: 'ゆるめる順番のポイント' }),
                h('p', { class: 'causal-sub', text: pointText }),
              )
            : null,
          analogyText ? h('p', { class: 'causal-sub', text: analogyText }) : null,
          quickCheck
            ? h(
                'div',
                { class: 'clinical-callout' },
                h('strong', { class: 'clinical-callout-title', text: '10秒セルフチェック' }),
                h('p', { class: 'causal-sub', text: quickCheck }),
              )
            : null,
          blogUrl
            ? h(
                'a',
                {
                  class: 'clinical-blog-link',
                  href: blogUrl,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                },
                icon('book', 'ico-sm'),
                h('span', { text: 'この症状の解説記事を読む ↗' }),
              )
            : null,
        ),
      ),
    );
    /* 関連する動きを見る（症状から遷移したとき） */
    if (state.feelingContext && state.feelingContext.habits.length > 1) {
      const relCount = state.feelingContext.habits.length;
      const causesSummaryText = h('span', {
        text: state.causesOpen ? `関連する動きを閉じる（${relCount}件）` : `関連する動きを見る（${relCount}件）`,
      });
      wrap.append(
        h(
          'details',
          {
            class: 'detail-drawer',
            id: 'drawer-related-causes',
            open: state.causesOpen,
            ontoggle: (e) => {
              const prevOpen = state.causesOpen;
              const isOpen = e.currentTarget.open;
              state.causesOpen = isOpen;
              causesSummaryText.textContent = isOpen
                ? `関連する動きを閉じる（${relCount}件）`
                : `関連する動きを見る（${relCount}件）`;
              if (isOpen && !prevOpen) {
                setSheetState('full');
                e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            },
          },
          h(
            'summary',
            { class: 'detail-drawer-summary' },
            causesSummaryText,
            icon('chevronDown', 'detail-drawer-arrow'),
          ),
          h(
            'div',
            { class: 'detail-drawer-body' },
            h('p', {
              class: 'context-switcher-label',
              text: `「${sanitizeText(state.feelingContext.label)}」に関わる動き`,
            }),
            h(
              'div',
              { class: 'related-cause-list' },
              ...state.feelingContext.habits.map((cand) => {
                const isCur = cand.id === hb.id;
                return h(
                  'button',
                  {
                    type: 'button',
                    class: `related-cause-btn${isCur ? ' is-active' : ''}`,
                    'aria-pressed': String(isCur),
                    onclick: () => openHabitStep2(cand, { keepFeelingContext: true }),
                  },
                  h('span', { class: 'related-cause-name', text: cleanTitle(cand.label) }),
                  h('span', { class: 'related-cause-badge', 'aria-hidden': 'true', text: isCur ? '表示中' : '見る' }),
                );
              }),
            ),
          ),
        ),
      );
    }
    return wrap;
  }
  function renderStep2Story(story) {
    const steps = Array.isArray(story.steps) ? story.steps : [];
    const curStep = steps[state.storyStepIdx] || steps[0] || {};
    const wrap = h('div', { class: 'step2-wrap' });
    wrap.append(
      h(
        'div',
        { class: 'step2-hero-head' },
        h('h2', { class: 'step2-hero-title', text: cleanTitle(story.title) }),
        h(
          'div',
          { class: 'step2-panel-nav-row' },
          h(
            'button',
            {
              type: 'button',
              class: 'back-pill-btn is-panel-only',
              onclick: () => goToStep(1),
            },
            icon('back', 'ico-sm'),
            h('span', { text: '戻る' }),
          ),
          makeStepDotsNav(),
        ),
      ),
    );
    wrap.append(createLayerSlot(true));
    wrap.append(
      h(
        'div',
        { class: 'sc-tabs-underline' },
        ...steps.map((stItem, idx) =>
          h(
            'button',
            {
              type: 'button',
              class: `sc-step-tab${idx === state.storyStepIdx ? ' is-active' : ''}`,
              onclick: () => {
                state.storyStepIdx = idx;
                emit('step', idx);
                render();
              },
            },
            h('span', { class: 'sc-step-num', text: String(idx + 1) }),
            h('span', { text: cleanTitle(stItem.head || stItem.title || `段階${idx + 1}`) }),
          ),
        ),
      ),
    );
    if (state.currentHabit) {
      wrap.append(
        h(
          'button',
          {
            type: 'button',
            class: 'outline-step3-cta',
            onclick: () => openStep3SelfCare(state.currentHabit),
          },
          h('span', { text: 'ゆるめる手順へ' }),
          icon('chevronRight', 'ico-sm'),
        ),
      );
    }
    const sIds = [...new Set([...(curStep.shortenCore || []), ...(curStep.shorten || [])])].slice(0, 3);
    const lIds = [...new Set([...(curStep.lengthenAntagonist || []), ...(curStep.lengthen || [])])].slice(0, 3);
    if (sIds.length || lIds.length) {
      const storyRolesLabel = h('span', {
        text: state.rolesOpen ? '緊張する側・引かれる側を閉じる' : '緊張する側・引かれる側を見る',
      });
      wrap.append(
        h(
          'details',
          {
            class: 'detail-drawer',
            id: 'drawer-shrink-stretch',
            open: state.rolesOpen,
            ontoggle: (e) => {
              const isOpen = e.currentTarget.open;
              state.rolesOpen = isOpen;
              storyRolesLabel.textContent = isOpen
                ? '緊張する側・引かれる側を閉じる'
                : '緊張する側・引かれる側を見る';
            },
          },
          h(
            'summary',
            { class: 'detail-drawer-summary' },
            storyRolesLabel,
            icon('chevronDown', 'detail-drawer-arrow'),
          ),
          h(
            'div',
            { class: 'detail-drawer-body is-roles' },
            h(
              'div',
              { class: 'role-section-stack' },
              h(
                'div',
                { class: 'role-group is-short' },
                h(
                  'h3',
                  { class: 'role-group-head' },
                  h('span', { class: 'dot-cause', 'aria-hidden': 'true' }),
                  h('span', { text: '緊張して固まる側（原因）' }),
                ),
                h(
                  'div',
                  { class: 'role-row-list' },
                  ...sIds.map((id) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'role-row-btn',
                        onclick: () => {
                          state.rolesOpen = true;
                          emit('inspect', id);
                        },
                      },
                      h('span', { class: 'role-row-name', text: shortMuscleNameOf(id) }),
                      h('span', { class: 'role-row-action', 'aria-hidden': 'true', text: '見る' }),
                    ),
                  ),
                ),
              ),
              h(
                'div',
                { class: 'role-group is-long' },
                h(
                  'h3',
                  { class: 'role-group-head' },
                  h('span', { class: 'dot-symptom', 'aria-hidden': 'true' }),
                  h('span', { text: '引かれて張る側（症状）' }),
                ),
                h(
                  'div',
                  { class: 'role-row-list' },
                  ...lIds.map((id) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'role-row-btn',
                        onclick: () => {
                          state.rolesOpen = true;
                          emit('inspect', id);
                        },
                      },
                      h('span', { class: 'role-row-name', text: shortMuscleNameOf(id) }),
                      h('span', { class: 'role-row-action', 'aria-hidden': 'true', text: '見る' }),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      );
    }
    const storyDetailText = sanitizeText(curStep.body || curStep.text || curStep.desc || story.lead || '');
    if (storyDetailText) {
      const storyExplainLabel = h('span', {
        text: state.explainOpen ? '解説を閉じる' : '解説を読む',
      });
      wrap.append(
        h(
          'details',
          {
            class: 'detail-drawer',
            id: 'drawer-detail-explain',
            open: state.explainOpen,
            ontoggle: (e) => {
              const isOpen = e.currentTarget.open;
              state.explainOpen = isOpen;
              storyExplainLabel.textContent = isOpen ? '解説を閉じる' : '解説を読む';
            },
          },
          h(
            'summary',
            { class: 'detail-drawer-summary' },
            storyExplainLabel,
            icon('chevronDown', 'detail-drawer-arrow'),
          ),
          h('div', { class: 'detail-drawer-body' }, h('p', { class: 'causal-lead', text: storyDetailText })),
        ),
      );
    }
    return wrap;
  }
  /* ---------- 描画：ステップ ③「ゆるめる順番」 ---------- */
  function buildBreathTimerCard(hb, cur, idx) {
    breathTimer.durationSec = cur?.durationSec || 30;
    const svgNs = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNs, 'svg');
    svg.setAttribute('class', 'breath-svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('aria-hidden', 'true');
    const pulseCircle = document.createElementNS(svgNs, 'circle');
    pulseCircle.setAttribute('class', 'breath-pulse-ring');
    pulseCircle.setAttribute('cx', '50');
    pulseCircle.setAttribute('cy', '50');
    pulseCircle.setAttribute('r', '47');
    const bgCircle = document.createElementNS(svgNs, 'circle');
    bgCircle.setAttribute('class', 'breath-track-bg');
    bgCircle.setAttribute('cx', '50');
    bgCircle.setAttribute('cy', '50');
    bgCircle.setAttribute('r', String(BREATH_RING_RADIUS));
    const progCircle = document.createElementNS(svgNs, 'circle');
    progCircle.setAttribute('class', 'breath-progress-ring');
    progCircle.setAttribute('cx', '50');
    progCircle.setAttribute('cy', '50');
    progCircle.setAttribute('r', String(BREATH_RING_RADIUS));
    progCircle.setAttribute('stroke-dasharray', String(BREATH_RING_CIRC));
    progCircle.setAttribute('stroke-dashoffset', String(BREATH_RING_CIRC));
    svg.append(pulseCircle, bgCircle, progCircle);
    const countdownEl = h('span', { class: 'breath-countdown', text: formatClockSeconds(breathTimer.durationSec) });
    const phaseMiniEl = h('span', { class: 'breath-phase-mini', text: '待機' });
    const guideTitleEl = h('p', { class: 'breath-guide-title', text: `${breathTimer.durationSec}秒 呼吸リズム` });
    const guideSubEl = h('p', { class: 'breath-guide-sub', text: '4秒吸って、6秒かけて吐きます' });
    const toggleBtnLabel = h('span', { text: 'はじめる' });
    const toggleBtn = h(
      'button',
      {
        type: 'button',
        id: 'btn-breath-toggle',
        class: 'breath-pill-btn is-primary',
        onclick: () => {
          if (breathTimer.running) {
            stopBreathTimer({ reset: false });
          } else {
            startBreathTimer();
          }
        },
      },
      toggleBtnLabel,
    );
    const resetBtn = h(
      'button',
      {
        type: 'button',
        id: 'btn-breath-reset',
        class: 'breath-pill-btn',
        onclick: () => stopBreathTimer({ reset: true }),
      },
      icon('reset', 'ico-sm'),
      h('span', { text: 'リセット' }),
    );
    const hasNextStep = idx + 1 < state.scSteps.length;
    const nextBtn = h(
      'button',
      {
        type: 'button',
        id: 'btn-breath-next',
        class: 'breath-pill-btn is-next',
        hidden: true,
        onclick: () => {
          if (!hasNextStep) return;
          stopBreathTimer({ reset: true });
          const nextIdx = idx + 1;
          state.scStepIndex = nextIdx;
          breathTimer.durationSec = state.scSteps[nextIdx]?.durationSec || 30;
          render();
          emitSelfCareStepPayload(hb, state.scSteps[nextIdx], nextIdx, false);
        },
      },
      h('span', { text: '次の手順へ' }),
      icon('chevronRight', 'ico-sm'),
    );
    breathTimer.dom = {
      progressRing: progCircle,
      pulseRing: pulseCircle,
      countdown: countdownEl,
      phaseMini: phaseMiniEl,
      guideTitle: guideTitleEl,
      guideSub: guideSubEl,
      toggleBtnLabel,
      nextBtn,
    };
    syncBreathTimerDom();
    return h(
      'div',
      { id: 'sc-breath-timer', class: 'breath-timer-card' },
      h(
        'div',
        { class: 'breath-ring-box' },
        svg,
        h('div', { class: 'breath-time-overlay' }, countdownEl, phaseMiniEl),
      ),
      h(
        'div',
        { class: 'breath-info-col' },
        guideTitleEl,
        guideSubEl,
        h('div', { class: 'breath-actions' }, toggleBtn, resetBtn, nextBtn),
      ),
    );
  }
  function renderStep3() {
    breathTimer.dom = null;
    const hb = state.currentHabit;
    if (!hb) return renderStep1();
    if (!state.scSteps.length) {
      state.scSteps = buildSelfCareSteps(hb);
    }
    const idx = Math.max(0, Math.min(state.scSteps.length - 1, state.scStepIndex));
    const cur = state.scSteps[idx];
    const wrap = h('div', { class: 'step3-wrap' });
    wrap.append(
      h(
        'div',
        { class: 'step2-hero-head is-step3' },
        h('h2', { class: 'step2-hero-title is-step3', text: `${cleanTitle(hb.label)}のケア` }),
        h(
          'div',
          { class: 'step2-panel-nav-row' },
          h(
            'button',
            {
              type: 'button',
              id: 'btn-step3-back',
              class: 'back-pill-btn is-panel-only',
              onclick: () => goToStep(2),
            },
            icon('back', 'ico-sm'),
            h('span', { text: '戻る' }),
          ),
          makeStepDotsNav(),
        ),
      ),
    );
    /* 極細3ステップ・タブバー（1文字改行ゼロの簡潔ラベル整形） */
    wrap.append(
      h(
        'div',
        { class: 'sc-tabs-underline', role: 'tablist', 'aria-label': 'ゆるめる順番ステップ' },
        ...state.scSteps.map((st, sIdx) => {
          const active = sIdx === idx;
          const tabLabel = compactStepTabLabel(st.shortName, st.muscleId);
          return h(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': String(active),
              class: `sc-step-tab${active ? ' is-active' : ''}`,
              'data-sc-step': String(sIdx),
              onclick: () => {
                if (state.scStepIndex === sIdx) return;
                state.scStepIndex = sIdx;
                breathTimer.durationSec = state.scSteps[sIdx]?.durationSec || 30;
                stopBreathTimer({ reset: true });
                render();
                emitSelfCareStepPayload(hb, state.scSteps[sIdx], sIdx, false);
              },
            },
            h('span', { class: 'sc-step-num', text: st.num }),
            h('span', { class: 'sc-step-label', text: tabLabel }),
          );
        }),
      ),
    );
    if (cur) {
      /* 30秒 呼吸リズム同期タイマーカード */
      wrap.append(buildBreathTimerCard(hb, cur, idx));
      /* 道具切替（絵文字なし上品ピル） */
      const rule = getAllowedToolsAndDefault(cur.muscleId);
      const allowedList = rule.allowedTools || rule.allowed || ['hand', 'ball', 'roller'];
      const onlyHand = Boolean(rule.isDelicate || allowedList.length <= 1);
      const activeTool = allowedList.includes(normalizeToolId(cur.tool))
        ? normalizeToolId(cur.tool)
        : rule.defaultTool;
      cur.tool = activeTool;
      if (onlyHand) {
        wrap.append(
          h(
            'div',
            { class: 'sc-delicate-guard', role: 'status' },
            icon('toolHand', 'ico-sm'),
            h('span', { text: '指でやさしくケア（強い器具は使いません）' }),
          ),
        );
      } else {
        wrap.append(
          h(
            'div',
            { class: 'sc-tool-row', role: 'group', 'aria-label': '使う道具の切り替え' },
            ...RELEASE_TOOLS.filter((rt) => allowedList.includes(rt.id)).map((rt) => {
              const onTool = rt.id === activeTool;
              return h(
                'button',
                {
                  type: 'button',
                  class: `sc-tool-pill${onTool ? ' is-active' : ''}`,
                  'data-sc-tool': rt.id,
                  'aria-pressed': String(onTool),
                  onclick: () => {
                    if (cur.tool === rt.id) return;
                    const profile = resolveCareProfile(cur.muscleId, rt.id, cur.shortName);
                    cur.tool = profile.tool;
                    cur.motion = profile.motion;
                    cur.userSwitchedTool = cur.tool !== cur.initialTool;
                    render();
                    emitSelfCareStepPayload(hb, cur, idx, true);
                  },
                },
                icon(rt.icon, 'ico-sm'),
                h('span', { text: rt.label }),
              );
            }),
          ),
        );
      }
      /* 落ち着いたケア手順文 */
      const profile = resolveCareProfile(cur.muscleId, cur.tool, cur.shortName);
      const guideBody =
        cur.userSwitchedTool && cur.tool !== cur.initialTool ? sanitizeText(profile.guideText) : cur.baseText;
      const durSuffix = /\d+\s*秒/.test(guideBody) ? '' : `（目安 ${cur.durationSec || 30}秒）`;
      wrap.append(
        h(
          'div',
          { class: 'sc-howto-card' },
          h('p', {
            class: 'sc-howto-target',
            text: `手順 ${cur.num}・${cur.shortName}（${TOOL_LABEL[cur.tool] || TOOL_LABEL.hand}）`,
          }),
          h('p', {
            class: 'sc-howto-text',
            text: `${guideBody}${durSuffix}`,
          }),
        ),
      );
      wrap.append(createLayerSlot(true));
      /* 折りたたみ：安全メモ＆順番の理由 */
      const safetyNote = resolveSafetyNoteText(hb, [cur.muscleId, ...state.scSteps.map((s) => s.muscleId)]);
      const tl = hb.triggerLine || hb.goldenLine || resolveTriggerLine(hb.triggerLineId || hb.goldenLineId);
      const orderReason = sanitizeText(hb.point || hb.selfCare?.point || tl?.point || '');
      if (safetyNote || orderReason) {
        const memoSummaryText = h('span', { text: '安全メモ・この順番の理由を見る' });
        wrap.append(
          h(
            'details',
            {
              class: 'detail-drawer',
              id: 'drawer-step3-explain',
              ontoggle: (e) => {
                memoSummaryText.textContent = e.currentTarget.open
                  ? '安全メモ・この順番の理由を閉じる'
                  : '安全メモ・この順番の理由を見る';
                if (e.currentTarget.open) setSheetState('full');
              },
            },
            h(
              'summary',
              { class: 'detail-drawer-summary' },
              h(
                'span',
                { class: 'summary-label-group' },
                icon('shield', 'ico-sm'),
                memoSummaryText,
              ),
              icon('chevronDown', 'detail-drawer-arrow'),
            ),
            h(
              'div',
              { class: 'detail-drawer-body clinical-explain-body' },
              orderReason ? h('p', { class: 'causal-lead', text: orderReason }) : null,
              safetyNote ? h('div', { class: 'sc-safety-note', role: 'note', text: `安全メモ：${safetyNote}` }) : null,
            ),
          ),
        );
      }
      /* このセルフケア画面のURLをコピー（3段互換フォールバック維持） */
      const shareLabelSpan = h('span', { text: 'このセルフケア画面のURLをコピー' });
      let shareResetTimer = null;
      const shareBtn = h(
        'button',
        {
          type: 'button',
          id: 'btn-copy-selfcare-url',
          class: 'sc-share-btn',
          onclick: async () => {
            const shareUrl = new URL(window.location.href);
            shareUrl.search = '';
            shareUrl.searchParams.set('habit', hb.id);
            shareUrl.searchParams.set('step', '3');
            if (idx > 0) shareUrl.searchParams.set('sc', String(idx));
            if (state.unifiedLayer !== 'both') shareUrl.searchParams.set('layer', state.unifiedLayer);
            const urlStr = shareUrl.toString();
            let copied = false;
            if (navigator.clipboard?.writeText) {
              try {
                await navigator.clipboard.writeText(urlStr);
                copied = true;
              } catch {
                copied = false;
              }
            }
            if (!copied) {
              const ta = document.createElement('textarea');
              ta.value = urlStr;
              ta.setAttribute('readonly', '');
              ta.style.position = 'fixed';
              ta.style.top = '-9999px';
              ta.style.left = '-9999px';
              ta.style.opacity = '0';
              document.body.appendChild(ta);
              try {
                ta.focus();
                ta.select();
                ta.setSelectionRange(0, urlStr.length);
                copied = document.execCommand('copy') === true;
              } catch {
                copied = false;
              } finally {
                ta.remove();
              }
            }
            if (copied) {
              if (shareResetTimer) clearTimeout(shareResetTimer);
              shareLabelSpan.textContent = 'URLをコピーしました';
              shareBtn.classList.add('is-copied');
              shareResetTimer = setTimeout(() => {
                shareLabelSpan.textContent = 'このセルフケア画面のURLをコピー';
                shareBtn.classList.remove('is-copied');
                shareResetTimer = null;
              }, 2200);
            } else {
              window.prompt('このセルフケア画面のURLです（コピーしてお使いください）：', urlStr);
            }
          },
        },
        icon('copyLink', 'ico-sm'),
        shareLabelSpan,
      );
      wrap.append(shareBtn);
      /* 洗練された Rooton 相談カード */
      const mCfg = loadMonetizeConfig();
      if (mCfg.deployMode === 'clinic' && isSafeHttpsUrl(mCfg.clinicCtaUrl)) {
        const formatSubBtnText = (label, fallback) => {
          const baseText = sanitizeText(label || fallback)
            .replace(/\s*↗\s*$/u, '')
            .trim();
          return `${baseText} ↗`;
        };
        const subButtons = [];
        if (isSafeHttpsUrl(mCfg.clinicMenuUrl)) {
          subButtons.push(
            h(
              'a',
              {
                id: 'sc-clinic-menu',
                class: 'sc-clinic-sub-btn',
                href: mCfg.clinicMenuUrl.trim(),
                target: '_blank',
                rel: 'noopener noreferrer',
              },
              h('span', { text: formatSubBtnText(mCfg.clinicMenuLabel, '料金・施術の流れ') }),
            ),
          );
        }
        if (isSafeHttpsUrl(mCfg.clinicMonitorUrl)) {
          subButtons.push(
            h(
              'a',
              {
                id: 'sc-clinic-monitor',
                class: 'sc-clinic-sub-btn',
                href: mCfg.clinicMonitorUrl.trim(),
                target: '_blank',
                rel: 'noopener noreferrer',
              },
              h('span', { text: formatSubBtnText(mCfg.clinicMonitorLabel, '週1名・モニター枠') }),
            ),
          );
        }
        wrap.append(
          h(
            'div',
            { class: 'sc-clinic-cta-wrap' },
            h(
              'a',
              {
                id: 'sc-clinic-cta',
                class: 'sc-clinic-cta-card',
                href: mCfg.clinicCtaUrl.trim(),
                target: '_blank',
                rel: 'noopener noreferrer',
              },
              h(
                'span',
                { class: 'sc-clinic-cta-body' },
                h('span', {
                  class: 'sc-clinic-cta-title',
                  text: 'Rooton カイロプラクティックに相談する',
                }),
                h('span', {
                  class: 'sc-clinic-cta-sub',
                  text:
                    sanitizeText(mCfg.clinicCtaSub) ||
                    '東京・中目黒／WHO基準カイロプラクター 杉山 慶彦',
                }),
              ),
              h('span', { class: 'sc-clinic-cta-ext', 'aria-hidden': 'true', text: '↗' }),
            ),
            subButtons.length ? h('div', { class: 'sc-clinic-sub-row' }, ...subButtons) : null,
          ),
        );
      } else if (
        mCfg.deployMode === 'public' &&
        Number(mCfg.adFrequency) > 0 &&
        (cur.tool === 'ball' || cur.tool === 'roller')
      ) {
        const prUrl = cur.tool === 'roller' ? mCfg.rollerUrl : mCfg.ballUrl;
        const prLabel = sanitizeText(cur.tool === 'roller' ? mCfg.rollerLabel : mCfg.ballLabel);
        if (isSafeHttpsUrl(prUrl)) {
          wrap.append(
            h(
              'div',
              { class: 'sc-pr-card' },
              h(
                'a',
                {
                  href: prUrl.trim(),
                  target: '_blank',
                  rel: 'noopener noreferrer sponsored',
                  class: 'sc-pr-link',
                },
                h('span', { class: 'sc-pr-badge', text: 'PR' }),
                h('span', { class: 'sc-pr-title', text: prLabel || 'おすすめのケア器具を見る' }),
                h('span', { class: 'row-chevron', 'aria-hidden': 'true' }, icon('chevronRight', 'ico-sm')),
              ),
              mCfg.disclosure ? h('p', { class: 'sc-pr-disclosure', text: sanitizeText(mCfg.disclosure) }) : null,
            ),
          );
        }
      }
    }
    wrap.append(h('p', { class: 'sc-disclaimer', text: DISCLAIMER_TEXT }));
    return wrap;
  }
  /* ---------- メイン再描画 ---------- */
  function render() {
    parkLayerSwitch();
    syncStageChromeVisibility();
    root.textContent = '';
    if (state.step === 3) {
      root.append(renderStep3());
    } else if (state.step === 2) {
      root.append(renderStep2());
    } else {
      root.append(renderStep1());
    }
  }
  setSheetState('mid');
  render();
  /* ---------- 外部公開 API ---------- */
  return {
    on,
    setLoading(pct = 0, text = '準備しています…') {
      if (stageLoader) {
        stageLoader.hidden = false;
        stageLoader.classList.remove('is-hidden');
      }
      if (stageLoaderText && text) stageLoaderText.textContent = String(text);
      if (stageLoaderFill) {
        const clamped = Math.max(4, Math.min(100, Math.round(Number(pct) || 0)));
        stageLoaderFill.style.width = `${clamped}%`;
      }
    },
    hideLoading() {
      if (stageLoaderFill) stageLoaderFill.style.width = '100%';
      if (stageLoader) {
        stageLoader.classList.add('is-hidden');
        setTimeout(() => {
          if (stageLoader.classList.contains('is-hidden')) {
            stageLoader.hidden = true;
          }
        }, 280);
      }
    },
    setTheme(themeMode) {
      applyThemeDOM(themeMode);
    },
    setUnifiedLayer(layerMode) {
      applyUnifiedLayerDOM(layerMode);
    },
    setPaused(paused) {
      applyPausedDOM(paused);
    },
    setScrubPhase(phase01) {
      if (isUserScrubbing || state.step !== 2 || state.activeType !== 'habit') return;
      const pct = Math.max(0, Math.min(100, Math.round((Number(phase01) || 0) * 100)));
      if (pct !== lastRenderedScrubPct) {
        renderScrubberVisual(pct);
      }
    },
    updateBodyHotspots,
    setSheetState,
    getUiState() {
      return {
        step: state.step,
        step1Route: state.step1Route,
        activeType: state.activeType,
        sheetState: state.sheetState,
        isHomeHotspots: isHotspotsEligible(),
      };
    },
    showHabit(habit) {
      const resolved = resolveHabit(habit);
      if (!resolved) return;
      if (state.step === 3 && state.currentHabit?.id === resolved.id) return;
      openHabitStep2(resolved, {
        fromExternal: true,
        keepFeelingContext: Boolean(
          state.feelingContext && state.feelingContext.habits.some((x) => x.id === resolved.id),
        ),
      });
    },
    showLine(line) {
      const resolved = resolveLine(line);
      if (!resolved) return;
      stopNarration(false);
      stopBreathTimer({ reset: true });
      state.step = 1;
      state.step1Route = 'lines';
      state.activeLineId = resolved.id;
      setSheetState('mid');
      render();
    },
    showStory(story, index = 0) {
      const resolved = resolveStory(story);
      if (!resolved) return;
      openStoryStep2(resolved, index, { fromExternal: true });
    },
    showPart(part) {
      if (!part || !part.id) return;
      state.pickedPart = part;
      render();
    },
    openHabitDetails() {
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 960;
      state.rolesOpen = isDesktop;
      state.explainOpen = isDesktop;
      render();
      scrollTopNow();
      requestAnimationFrame(() => scrollTopNow());
    },
    openSelfCare(habit, stepIdx = 0) {
      stopNarration(false);
      openStep3SelfCare(habit || state.currentHabit, stepIdx);
    },
    resetHome() {
      stopNarration(false);
      stopBreathTimer({ reset: true });
      state.step = 1;
      state.step1Route = 'home';
      state.searchQuery = '';
      state.activeType = null;
      state.currentHabit = null;
      state.currentStory = null;
      state.feelingContext = null;
      state.activeLineId = null;
      state.focusedRoleMuscleId = null;
      state.pickedPart = null;
      state.causesOpen = false;
      state.rolesOpen = false;
      state.explainOpen = false;
      state.scSteps = [];
      state.scStepIndex = 0;
      setSheetState('mid');
      render();
      scrollTopNow();
    },
    closeCard() {
      this.resetHome();
    },
    setProgress() {},
    setStep(index) {
      if (state.activeType === 'story' && state.currentStory) {
        state.storyStepIdx = Number(index) || 0;
        render();
      }
    },
    setViewBadge() {},
    setFasciaLayerMode() {},
    tuckSheet() {
      setSheetState('min');
    },
  };
}