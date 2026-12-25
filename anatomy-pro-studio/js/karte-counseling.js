/* ==========================================================================
   Rooton 3D PRO Studio 2.0 — 30秒カウンセリング自動提案 & お客様カルテ履歴
   公開グローバル: window.RootonKarte
   保存方式: 100% 端末内 IndexedDB (RootonProKarteDB v1) + localStorageフォールバック
   ========================================================================== */
(function (global) {
  'use strict';

  var DB_NAME = 'RootonProKarteDB';
  var DB_VERSION = 1;
  var STORE_NAME = 'clients';
  var LS_KEY = 'rooton_pro_karte_clients_v1';
  var SEEDED_FLAG_KEY = 'rooton_pro_karte_seeded_v1';
  var STYLE_ID = 'rooton-karte-styles';

  var SAMPLE_BEFORE_THUMB = './images/posture_side_before.webp';
  var SAMPLE_AFTER_THUMB = './images/posture_side_after.webp';

  /* 極細 1.5px 統一SVGアイコン（絵文字ゼロ・美術館×ラグジュアリー医療UI） */
  var SVG_BASE = 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  var ICON_CLIPBOARD = '<svg class="rk-ico" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M9 4h6a2 2 0 0 1 2 2v1H7V6a2 2 0 0 1 2-2Z"/><path d="M7 6H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-1"/><path d="M9 12h6"/><path d="M9 16h4"/></svg>';
  var ICON_USERS = '<svg class="rk-ico" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
  var ICON_CHECK_SM = '<svg class="rk-ico-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 8.2 6.5 11.2 12.5 4.8"/></svg>';
  var ICON_PLAY = '<svg class="rk-ico-xs" viewBox="0 0 24 24" ' + SVG_BASE + '><polygon points="7 4 20 12 7 20 7 4"/></svg>';
  var ICON_SHIELD = '<svg class="rk-privacy-icon" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>';
  var ICON_SEARCH = '<svg class="rk-search-ico" viewBox="0 0 24 24" ' + SVG_BASE + '><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  var ICON_PLUS = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M12 5v14"/><path d="M5 12h14"/></svg>';
  var ICON_DOWNLOAD = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M12 4v11"/><path d="m7 11 5 5 5-5"/><path d="M4 19h16"/></svg>';
  var ICON_UPLOAD = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M12 16V5"/><path d="m7 9 5-5 5 5"/><path d="M4 19h16"/></svg>';
  var ICON_CHEVRON_RIGHT = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="m9 6 6 6-6 6"/></svg>';
  var ICON_ARROW_LEFT = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="m15 18-6-6 6-6"/></svg>';
  var ICON_CLOSE = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var ICON_CAMERA = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M4 8h3l2-3h6l2 3h3a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="14" r="3.5"/></svg>';
  var ICON_QR = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3z"/><path d="M20 14v3"/><path d="M14 20h7"/></svg>';
  var ICON_BOOKMARK = '<svg class="rk-ico-sm" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z"/></svg>';
  var ICON_EXPAND = '<svg class="rk-ico-xs" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="m21 3-7 7"/><path d="m3 21 7-7"/></svg>';
  var ICON_RESET = '<svg class="rk-ico-xs" viewBox="0 0 24 24" ' + SVG_BASE + '><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';

  /* ------------------------------------------------------------------------
     1. マスタ定義（問診部位・日常クセ・クイックプリセット・全30動作臨床マップ）
     ------------------------------------------------------------------------ */
  var AREA_OPTIONS = [
    { id: 'neck_shoulder', label: '首・肩の重だるさ', chipLabel: '首・肩の重だるさ', shortLabel: '首・肩' },
    { id: 'upper_back_breath', label: '背中・呼吸の浅さ・巻き肩', chipLabel: '背中・巻き肩・呼吸', shortLabel: '背中・呼吸' },
    { id: 'jaw_arm', label: 'あご・食いしばり・手首や腕', chipLabel: 'あご・手首・腕', shortLabel: 'あご・腕' },
    { id: 'low_back_pelvis', label: '腰の張り・骨盤の傾き', chipLabel: '腰の張り・骨盤', shortLabel: '腰・骨盤' },
    { id: 'hip_glute', label: '股関節の詰まり・お尻の硬さ', chipLabel: '股関節・お尻', shortLabel: '股関節・お尻' },
    { id: 'knee_leg_foot', label: 'ひざ・ふくらはぎ・足裏・O脚', chipLabel: 'ひざ・脚・足裏', shortLabel: 'ひざ・足' },
  ];

  var HABIT_OPTIONS = [
    { id: 'pc_phone', label: 'デスクワーク・スマホが長い', chipLabel: 'PC・スマホが長い', shortLabel: 'PC・スマホ' },
    { id: 'standing_arch', label: '立ち仕事・反り腰・仰向けで腰が浮く', chipLabel: '立ち仕事・反り腰', shortLabel: '立ち仕事・反り腰' },
    { id: 'morning_sleep', label: '寝起きがつらい・横向きで丸まって寝る', chipLabel: '寝起き・横向き寝', shortLabel: '寝起き・横向き寝' },
    { id: 'lift_carry', label: '抱っこ・重い物・中腰が多い', chipLabel: '抱っこ・中腰作業', shortLabel: '抱っこ・中腰' },
    { id: 'sitting_cross', label: '座りっぱなし・足組み・あぐら・立ち上がり', chipLabel: '座りクセ・足組み', shortLabel: '座りクセ・足組み' },
    { id: 'sports_golf_run', label: 'ゴルフ・ランニング・スクワット等の運動', chipLabel: 'ゴルフ・走る・運動', shortLabel: 'スポーツ・運動' },
    { id: 'heel_cramp', label: 'ヒール・つま先重心・足がつりやすい・むくみ', chipLabel: 'ヒール・つま先重心・足つり・むくみ', shortLabel: 'ヒール・足つり' },
  ];

  var PRESETS = [
    {
      id: 'desk_cat',
      aliases: ['desk', 'cat', 'neck', 'office'],
      label: 'デスク猫背タイプ',
      shortLabel: 'デスク猫背',
      desc: '首肩・巻き肩・呼吸',
      areas: ['neck_shoulder', 'upper_back_breath'],
      habits: ['pc_phone', 'sitting_cross'],
    },
    {
      id: 'stand_arch',
      aliases: ['swayback', 'stand', 'arch', 'heel'],
      label: '立ち仕事・反り腰タイプ',
      shortLabel: '立ち・反り腰',
      desc: '腰の張り・脚の疲れ',
      areas: ['low_back_pelvis', 'hip_glute'],
      habits: ['standing_arch', 'heel_cramp'],
    },
    {
      id: 'sports_knee',
      aliases: ['sports', 'knee', 'golf', 'run'],
      label: 'スポーツ・ひざ腰タイプ',
      shortLabel: 'スポーツ・ひざ腰',
      desc: 'ひざ・股関節・腰',
      areas: ['knee_leg_foot', 'low_back_pelvis'],
      habits: ['sports_golf_run', 'lift_carry'],
    },
  ];

  var STEP_META = [
    { step: 1, num: '01', badge: '① 土台・引き金', shortBadge: '土台・引き金', roleText: '最初に縮みやすい起点' },
    { step: 2, num: '02', badge: '② 連動・かばい合い', shortBadge: '連動・かばい合い', roleText: '途中で引っ張られる中継点' },
    { step: 3, num: '03', badge: '③ 負担が集まる場所', shortBadge: '負担が集まる場所', roleText: 'つらさが出やすいゴール地点' },
  ];

  /* 全30動作（基本18 + PRO限定12）臨床マッチング・連鎖重み定義 */
  var CLINICAL_MAP = {
    // --- 基本18動作 ---
    desk: {
      areas: { neck_shoulder: 10, upper_back_breath: 5, jaw_arm: 4 },
      habits: { pc_phone: 10, sitting_cross: 4 },
      causalOrder: 3,
      zone: 'neck_head',
      chainTag: '首前〜胸の引き込み',
      reason: '頭が前に出るクセで首前と胸が縮み、首裏から肩に強い引っ張りが集まりやすくなります。',
      fallbackName: '首・肩こり',
      fallbackTalk: '「首や肩の後ろが張るのは、後ろだけでなく胸や首の前側が頭を前に引き続けている結果です。」',
    },
    rounded_shoulder: {
      areas: { upper_back_breath: 10, neck_shoulder: 8, jaw_arm: 3 },
      habits: { pc_phone: 9, morning_sleep: 5, sitting_cross: 5 },
      causalOrder: 1,
      zone: 'chest_rib',
      chainTag: '胸筋の巻き込み',
      reason: '胸の前の筋肉が肩先を内へ引き込むため、背中上部が丸まり続ける土台になります。',
      fallbackName: '巻き肩・猫背',
      fallbackTalk: '「背中を反らしてもすぐ戻るのは、胸の前とわきの奥が肩を前へ引いているためです。」',
    },
    neck_crick: {
      areas: { neck_shoulder: 10, upper_back_breath: 4 },
      habits: { morning_sleep: 10, pc_phone: 4 },
      causalOrder: 3,
      zone: 'neck_head',
      chainTag: '首〜背中の回旋ロック',
      reason: '寝起きや振り向きで片側の首すじが縮み込み、首の付け根に負担が集中します。',
      fallbackName: '寝違え・首のひねり',
      fallbackTalk: '「つらい首そのものを強く押すより、つながりの深いわきや背中上部から先にゆるめるのがコツです。」',
    },
    frozen_shoulder: {
      areas: { neck_shoulder: 8, upper_back_breath: 7, jaw_arm: 5 },
      habits: { lift_carry: 6, pc_phone: 5, morning_sleep: 5 },
      causalOrder: 2,
      zone: 'shoulder_arm',
      chainTag: 'わき下〜肩甲骨の連動',
      reason: 'わきの下と胸横が縮んだまま腕を上げるため、肩の上側で動きが詰まりやすくなります。',
      fallbackName: '腕が上がりにくい・肩',
      fallbackTalk: '「腕を上げる動きは肩甲骨と肋骨の連動がカギなので、先にわき下の縮みをほどきます。」',
    },
    jaw_breath: {
      areas: { jaw_arm: 10, upper_back_breath: 7, neck_shoulder: 6 },
      habits: { pc_phone: 8, morning_sleep: 6 },
      causalOrder: 1,
      zone: 'neck_head',
      chainTag: 'あご〜胸・横隔膜の前面軸',
      reason: '無意識の食いしばりがあごから首前・胸・腕まで一斉に縮め、呼吸を浅くします。',
      fallbackName: '呼吸浅い・食いしばり',
      fallbackTalk: '「食いしばりと呼吸の浅さは、あごから胸・腕の前側まで一本のつながりで連動しています。」',
    },
    wrist_forearm: {
      areas: { jaw_arm: 10, neck_shoulder: 4 },
      habits: { pc_phone: 9, lift_carry: 8 },
      causalOrder: 1,
      zone: 'shoulder_arm',
      chainTag: '指先〜前腕・肩の牽引',
      reason: 'マウス操作や抱っこで前腕の内側が縮み固まり、外ひじや肩先まで連鎖して引かれます。',
      fallbackName: '手首・ひじ・前腕',
      fallbackTalk: '「手首や外ひじに負担が集まるときは、手のひら側や胸元から順にほどくと動きやすくなります。」',
    },
    swayback: {
      areas: { low_back_pelvis: 10, hip_glute: 6, upper_back_breath: 4 },
      habits: { standing_arch: 10, heel_cramp: 7 },
      causalOrder: 2,
      zone: 'lumbar_pelvis',
      chainTag: '骨盤前傾と腰の反り連動',
      reason: '骨盤が前へ傾きすぎたまま立つことで、腰の後ろ側が縮み込み続けます。',
      fallbackName: '反り腰・腰',
      fallbackTalk: '「腰を無理に丸めるより、骨盤を前へ引いている前ももやお腹の奥の縮みをほどくことが大切です。」',
    },
    forward_bend: {
      areas: { low_back_pelvis: 10, hip_glute: 5, knee_leg_foot: 4 },
      habits: { morning_sleep: 8, lift_carry: 9 },
      causalOrder: 3,
      zone: 'lumbar_pelvis',
      chainTag: 'もも裏〜腰背面の引き伸ばし',
      reason: 'もも裏やお尻の滑りが硬いまま前かがみになるため、腰の筋膜に負担が一点集中します。',
      fallbackName: '前かがみ腰・重だるさ',
      fallbackTalk: '「前かがみで腰が重いときは、股関節やもも裏が動きにくくなった分を腰が代わりに頑張っています。」',
    },
    sofa_slouch: {
      areas: { low_back_pelvis: 9, upper_back_breath: 6, neck_shoulder: 4 },
      habits: { sitting_cross: 10, pc_phone: 6 },
      causalOrder: 1,
      zone: 'lumbar_pelvis',
      chainTag: '骨盤の後ろ倒れ土台',
      reason: '骨盤が後ろへ倒れた座り方が続くと、腰から背中全体の筋膜が引き伸ばされ続けます。',
      fallbackName: '腰を丸めて座る・ソファー腰',
      fallbackTalk: '「浅く座って骨盤が後ろへ倒れると、腰の後ろが常に引っ張られて重だるさが抜けにくくなります。」',
    },
    sitting: {
      areas: { low_back_pelvis: 8, hip_glute: 8, knee_leg_foot: 3 },
      habits: { sitting_cross: 10, pc_phone: 5 },
      causalOrder: 1,
      zone: 'lumbar_pelvis',
      chainTag: '骨盤と肋骨の対角ねじれ',
      reason: '片側だけの足組みが骨盤と肋骨を対角にねじり、腰や股関節の左右差をつくります。',
      fallbackName: '足組み・骨盤',
      fallbackTalk: '「決まった側で足を組むクセは、お尻と体幹を対角にねじり続けて腰の片側負担を生みます。」',
    },
    side_carry: {
      areas: { low_back_pelvis: 9, neck_shoulder: 6, hip_glute: 6 },
      habits: { lift_carry: 10, standing_arch: 5 },
      causalOrder: 1,
      zone: 'lumbar_pelvis',
      chainTag: '骨盤横ズレと側腹の縮み',
      reason: '片側での抱っこやカバン持ちが骨盤を横へスライドさせ、わき腹と腰の左右バランスを崩します。',
      fallbackName: '抱っこ・片側カバン',
      fallbackTalk: '「片側で支えるクセが続くと、骨盤が横へ逃げてわき腹や腰の片方にだけ負担が寄ります。」',
    },
    trunk_twist: {
      areas: { upper_back_breath: 8, low_back_pelvis: 8 },
      habits: { sports_golf_run: 9, sitting_cross: 5, morning_sleep: 4 },
      causalOrder: 2,
      zone: 'chest_rib',
      chainTag: '肋骨〜骨盤の対角ひねり',
      reason: '胸まわりと背中のねじれが硬くなると、ひねる動作を腰だけでかばいやすくなります。',
      fallbackName: '体のひねり・背中',
      fallbackTalk: '「体をひねる動きは胸と肋骨が主役です。背中が硬いと腰が代わりにねじれて張りやすくなります。」',
    },
    hip_pinch: {
      areas: { hip_glute: 10, low_back_pelvis: 6, knee_leg_foot: 5 },
      habits: { sports_golf_run: 8, sitting_cross: 7, standing_arch: 5 },
      causalOrder: 1,
      zone: 'hip_glute',
      chainTag: '股関節前面の挟み込み',
      reason: '股関節の前側が縮んだままももを上げるため、付け根の詰まりと腰の代償を引き起こします。',
      fallbackName: '股関節の詰まり・もも上げ',
      fallbackTalk: '「股関節の前が詰まるのは、付け根の前側が縮んでお尻側の滑りが硬くなっているサインです。」',
    },
    sciatica: {
      areas: { hip_glute: 10, low_back_pelvis: 8, knee_leg_foot: 4 },
      habits: { standing_arch: 9, lift_carry: 6, sitting_cross: 5 },
      causalOrder: 3,
      zone: 'hip_glute',
      chainTag: '片側荷重によるお尻深部の張り',
      reason: '片足に体重を預ける立ちグセで、お尻の奥から外ももに強い圧迫と張りが集まります。',
      fallbackName: '片足重心・お尻の張り',
      fallbackTalk: '「片足へ体重を預けるクセがあると、お尻の奥の筋肉がずっと踏ん張り続けて張りやすくなります。」',
    },
    agura_hip: {
      areas: { hip_glute: 9, knee_leg_foot: 6, low_back_pelvis: 5 },
      habits: { sitting_cross: 10, morning_sleep: 3 },
      causalOrder: 2,
      zone: 'hip_glute',
      chainTag: '内もも〜股関節の開き制限',
      reason: '内ももとお尻の奥が硬くなるとあぐらで片ひざが浮き、骨盤が丸まりやすくなります。',
      fallbackName: 'あぐら・床座り',
      fallbackTalk: '「あぐらでひざが浮くのは、内ももとお尻の奥が硬くなって股関節の開きを止めているためです。」',
    },
    knee_in: {
      areas: { knee_leg_foot: 9, hip_glute: 7, low_back_pelvis: 6 },
      habits: { sports_golf_run: 7, standing_arch: 6, heel_cramp: 5 },
      causalOrder: 2,
      zone: 'knee_ankle',
      chainTag: '前もも・股関節とひざの連動',
      reason: '階段や踏み込みでお尻が使えず前ももに頼るため、ひざ周りへ負担が流れ込みます。',
      fallbackName: '階段の上り・前もも＆腰',
      fallbackTalk: '「階段で前ももやひざが張りやすいときは、お尻の後ろ側と股関節の連動を整えるとラクになります。」',
    },
    cramp: {
      areas: { knee_leg_foot: 10, hip_glute: 3 },
      habits: { heel_cramp: 10, standing_arch: 6, morning_sleep: 6 },
      causalOrder: 3,
      zone: 'knee_ankle',
      chainTag: '足裏〜ふくらはぎ後方連鎖',
      reason: '足裏からふくらはぎが縮みっぱなしになることで、こむら返りや強いだるさが起こりやすくなります。',
      fallbackName: '足がつる',
      fallbackTalk: '「ふくらはぎだけでなく足裏からもも裏まで一本のラインでつながっているため、足裏からほどきます。」',
    },
    flat_foot: {
      areas: { knee_leg_foot: 10, hip_glute: 4, low_back_pelvis: 3 },
      habits: { standing_arch: 8, heel_cramp: 8, sports_golf_run: 6 },
      causalOrder: 1,
      zone: 'knee_ankle',
      chainTag: '足首・土踏まずの土台ねじれ',
      reason: '足首のねじれやアーチの崩れが土台となり、すね・ひざ・骨盤まで上向きにゆがみを伝えます。',
      fallbackName: '足首のねじれ・すね疲れ',
      fallbackTalk: '「足裏と足首は体全体の土台なので、ここのねじれを整えるとひざや腰の安定感も変わります。」',
    },

    // --- PRO限定12動作 ---
    back_hand: {
      areas: { neck_shoulder: 7, upper_back_breath: 7, jaw_arm: 7 },
      habits: { pc_phone: 5, morning_sleep: 6, lift_carry: 5 },
      causalOrder: 3,
      zone: 'shoulder_arm',
      chainTag: '肩前〜二の腕の後ろ回し制限',
      reason: '胸前と二の腕の付け根が縮むことで、手を背中に回す動きが肩の前側で引っかかります。',
      fallbackName: '後ろ手・結帯動作',
      fallbackTalk: '「後ろに手が回りにくいときは、無理にひねる前に肩の前側と胸の縮みをゆるめるのが先決です。」',
    },
    rib_flare: {
      areas: { upper_back_breath: 10, low_back_pelvis: 7, neck_shoulder: 5 },
      habits: { standing_arch: 8, pc_phone: 7, sports_golf_run: 5 },
      causalOrder: 2,
      zone: 'chest_rib',
      chainTag: '肋骨の開きと浅い胸式呼吸',
      reason: 'みぞおち周りの肋骨が開いたまま固まると、背中が反りやすく首肩と腰の両方に負担が広がります。',
      fallbackName: '肋骨の開き・浅い呼吸',
      fallbackTalk: '「肋骨が開いたまま呼吸が浅くなると、首や腰の筋肉が呼吸を助けるために休めなくなります。」',
    },
    overhead_arch: {
      areas: { upper_back_breath: 8, low_back_pelvis: 9, neck_shoulder: 5 },
      habits: { standing_arch: 8, lift_carry: 6, sports_golf_run: 6 },
      causalOrder: 2,
      zone: 'chest_rib',
      chainTag: 'わき〜広背筋による腰の代償反り',
      reason: 'わきから背中の筋膜が硬いまま腕を上げるため、足りない動きを腰を反らせて補ってしまいます。',
      fallbackName: 'バンザイで腰が反る',
      fallbackTalk: '「バンザイで腰が反ってしまうのは、肩やわきの硬さを腰が代わりにかばっているサインです。」',
    },
    side_sleep: {
      areas: { upper_back_breath: 8, neck_shoulder: 9, jaw_arm: 5 },
      habits: { morning_sleep: 10, pc_phone: 4 },
      causalOrder: 1,
      zone: 'chest_rib',
      chainTag: '横向き丸まり寝の胸つぶれ',
      reason: '睡眠中に肩を内側へ丸め続けることで、朝起きた瞬間から胸と首の筋膜が縮み固まります。',
      fallbackName: '横向き丸まり寝',
      fallbackTalk: '「毎晩何時間も肩を丸めて眠ると、胸の前が縮んだクセのまま朝を迎えることになります。」',
    },
    heavy_lift: {
      areas: { low_back_pelvis: 10, hip_glute: 6 },
      habits: { lift_carry: 10, sports_golf_run: 6 },
      causalOrder: 3,
      zone: 'lumbar_pelvis',
      chainTag: '中腰の腰抜け・急な負荷集中',
      reason: '股関節をたたまずに中腰で持ち上げるクセが、腰の深層へ一気に負担を集めてしまいます。',
      fallbackName: '重い物持ち上げ・腰負荷',
      fallbackTalk: '「持ち上げるときに股関節とお尻が使えないと、腰だけで重さを受ける形になってしまいます。」',
    },
    chair_stand: {
      areas: { low_back_pelvis: 8, hip_glute: 8, knee_leg_foot: 7 },
      habits: { sitting_cross: 10, lift_carry: 5 },
      causalOrder: 2,
      zone: 'hip_glute',
      chainTag: '立ち上がり時の付け根〜腰伸び制限',
      reason: '長時間座って股関節の前が縮んだまま立ち上がるため、立つ瞬間の腰の伸びにくさが出ます。',
      fallbackName: '椅子からの立ち上がり',
      fallbackTalk: '「座り続けたあとに腰がすぐ伸びないのは、股関節の前側が縮んで骨盤を引いているためです。」',
    },
    supine_gap: {
      areas: { low_back_pelvis: 10, hip_glute: 7 },
      habits: { standing_arch: 10, morning_sleep: 8, heel_cramp: 5 },
      causalOrder: 1,
      zone: 'lumbar_pelvis',
      chainTag: 'お腹奥（腸腰筋）の引き込み土台',
      reason: '脚を伸ばすと腰の下にすき間ができるほどお腹の奥が縮んでおり、反り腰と朝の腰重だるさの起点になります。',
      fallbackName: '仰向けで腰が浮く',
      fallbackTalk: '「仰向けで腰が浮くのは、背骨と股関節をつなぐお腹の奥の筋肉が縮んで腰を前へ引いているためです。」',
    },
    golf_swing: {
      areas: { low_back_pelvis: 8, upper_back_breath: 7, hip_glute: 7 },
      habits: { sports_golf_run: 10, sitting_cross: 3 },
      causalOrder: 2,
      zone: 'chest_rib',
      chainTag: '胸郭と股関節の回旋ストッパー',
      reason: '胸と股関節のねじれが途中で止まることで、スイングの力が腰に集中してしまいます。',
      fallbackName: 'ゴルフ・回旋スイング',
      fallbackTalk: '「回旋スポーツで腰が張るのは、本来回るべき胸と股関節が硬くなり腰がねじれすぎているからです。」',
    },
    squat_valgus: {
      areas: { knee_leg_foot: 10, hip_glute: 8, low_back_pelvis: 5 },
      habits: { sports_golf_run: 10, lift_carry: 6 },
      causalOrder: 2,
      zone: 'knee_ankle',
      chainTag: 'しゃがみ時の内もも引き込み＆ひざブレ',
      reason: 'しゃがむ瞬間にひざが内側へ入り込むクセが、ひざ関節と股関節のねじれ負担を増やします。',
      fallbackName: 'スクワット膝の内入り',
      fallbackTalk: '「ひざが内へ入るのは、内ももの縮みとお尻横の支え不足が重なって起きる連動パターンです。」',
    },
    runner_knee: {
      areas: { knee_leg_foot: 10, hip_glute: 8 },
      habits: { sports_golf_run: 10, standing_arch: 4 },
      causalOrder: 3,
      zone: 'knee_ankle',
      chainTag: 'ポケット横〜外ももの着地張り',
      reason: '着地のたびに外ももとお尻横の筋膜が強く引っ張られ、ひざの外側へ摩擦と張りが集まります。',
      fallbackName: 'ランニング着地・外膝',
      fallbackTalk: '「ひざの外側が張るときは、ひざそのものよりポケット横やお尻の外側の硬さを先にゆるめます。」',
    },
    o_x_leg: {
      areas: { knee_leg_foot: 10, hip_glute: 7, low_back_pelvis: 4 },
      habits: { standing_arch: 7, heel_cramp: 7, sports_golf_run: 5 },
      causalOrder: 2,
      zone: 'knee_ankle',
      chainTag: '小指側重心と外もものねじれ連鎖',
      reason: '足の外側重心からすねと太ももがねじれ合い、ひざのラインと外ももの張り出しにつながります。',
      fallbackName: 'O脚・膝のねじれ',
      fallbackTalk: '「小指側に体重が逃げると、すねと外ももが引っ張り合ってひざのねじれクセが定着しやすくなります。」',
    },
    heel_toe: {
      areas: { knee_leg_foot: 10, low_back_pelvis: 7 },
      habits: { heel_cramp: 10, standing_arch: 8 },
      causalOrder: 1,
      zone: 'knee_ankle',
      chainTag: 'つま先重心とふくらはぎ短縮土台',
      reason: 'かかとが浮きやすい重心グセが足裏・ふくらはぎを縮め、すねの張りや反り腰の引き金になります。',
      fallbackName: 'ハイヒール・つま先重心',
      fallbackTalk: '「つま先重心ではふくらはぎと足裏が縮み続けるため、かかとへ重心を戻せる土台づくりがカギです。」',
    },
  };

  /* ------------------------------------------------------------------------
     2. ユーティリティ関数
     ------------------------------------------------------------------------ */
  function defaultEscapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function defaultFormatDateYmd(date) {
    var d = date instanceof Date ? date : new Date(date || Date.now());
    if (isNaN(d.getTime())) d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function shiftDaysYmd(daysDelta) {
    var d = new Date();
    d.setDate(d.getDate() + daysDelta);
    return defaultFormatDateYmd(d);
  }

  function genId(prefix) {
    return (
      prefix +
      '_' +
      Date.now().toString(36) +
      '_' +
      Math.random().toString(36).slice(2, 7)
    );
  }

  function normalizeClientName(name) {
    return String(name || '')
      .replace(/[\s　]+/g, ' ')
      .replace(/\s*様$/, '')
      .trim();
  }

  function parseNumericValue(val) {
    if (typeof val === 'number' && !isNaN(val)) return val;
    if (typeof val !== 'string') return null;
    var m = val.match(/-?\d+(?:\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }

  function extractUnit(val) {
    if (typeof val !== 'string') return '°';
    if (val.indexOf('°') !== -1) return '°';
    if (val.indexOf('cm') !== -1) return 'cm';
    if (val.indexOf('%') !== -1) return '%';
    if (val.indexOf('mm') !== -1) return 'mm';
    return '';
  }

  function formatSignedDelta(num, unit) {
    if (num === null || isNaN(num)) return '';
    var rounded = Math.round(num * 10) / 10;
    var sign = rounded > 0 ? '+' : '';
    return sign + rounded.toFixed(1) + (unit || '');
  }

  function safeStorageGet(key) {
    try {
      return global.localStorage ? global.localStorage.getItem(key) : null;
    } catch (_e) {
      return null;
    }
  }

  function safeStorageSet(key, val) {
    try {
      if (global.localStorage) global.localStorage.setItem(key, val);
    } catch (_e) {
      // プライベートモード等では無視
    }
  }

  function compressDataUrlIfNeeded(dataUrl) {
    if (!dataUrl || typeof dataUrl !== 'string') {
      return Promise.resolve('');
    }
    if (dataUrl.indexOf('./images/') === 0 || dataUrl.indexOf('images/') === 0) {
      return Promise.resolve(dataUrl);
    }
    if (dataUrl.indexOf('data:image/') !== 0) {
      return Promise.resolve('');
    }
    // すでに軽量（約90KB未満）ならそのまま保存
    if (dataUrl.length < 120000 || typeof document === 'undefined') {
      return Promise.resolve(dataUrl);
    }
    return new Promise(function (resolve) {
      try {
        var img = new Image();
        img.onload = function () {
          try {
            var maxDim = 320;
            var w = img.naturalWidth || img.width || maxDim;
            var h = img.naturalHeight || img.height || maxDim;
            var ratio = Math.min(1, maxDim / Math.max(w, h));
            var cw = Math.max(1, Math.round(w * ratio));
            var ch = Math.max(1, Math.round(h * ratio));
            var canvas = document.createElement('canvas');
            canvas.width = cw;
            canvas.height = ch;
            var ctx = canvas.getContext('2d');
            if (!ctx) {
              resolve(dataUrl);
              return;
            }
            ctx.drawImage(img, 0, 0, cw, ch);
            resolve(canvas.toDataURL('image/jpeg', 0.72));
          } catch (_err) {
            resolve(dataUrl);
          }
        };
        img.onerror = function () {
          resolve(dataUrl);
        };
        img.src = dataUrl;
      } catch (_err) {
        resolve(dataUrl);
      }
    });
  }

  function createSampleClient() {
    var today = shiftDaysYmd(0);
    var prevWeek = shiftDaysYmd(-7);
    return {
      id: 'cli_sample_hanako',
      name: 'サンプル：山田 花子',
      kana: 'やまだ はなこ',
      tags: ['首・肩', 'デスクワーク', '巻き肩'],
      memo: '初回は巻き肩と肋骨の開きが強め。鎖骨下ケアと深い呼吸ワークをホームケアに設定。',
      isSample: true,
      createdAt: prevWeek,
      updatedAt: today,
      visits: [
        {
          id: 'vis_sample_2',
          date: today,
          type: 'posture',
          motions: ['desk', 'rounded_shoulder', 'rib_flare'],
          posture: {
            mode: 'side',
            beforeMetrics: {
              primaryLabel: '首の前傾',
              primaryVal: '12.1°',
              secondaryLabel: '肩の巻き込み',
              secondaryVal: '9.4°',
              tertiaryLabel: '骨盤の傾き',
              tertiaryVal: '6.2°',
            },
            afterMetrics: {
              primaryLabel: '首の前傾',
              primaryVal: '3.6°',
              secondaryLabel: '肩の巻き込み',
              secondaryVal: '3.2°',
              tertiaryLabel: '骨盤の傾き',
              tertiaryVal: '2.8°',
            },
            beforeThumb: SAMPLE_BEFORE_THUMB,
            afterThumb: SAMPLE_AFTER_THUMB,
          },
          note: '来院時点の首前傾が前回よりすっきりした状態をキープ。ケア後は3.6°まで自然に立ち上がり、呼吸も深くなりました。',
        },
        {
          id: 'vis_sample_1',
          date: prevWeek,
          type: 'posture',
          motions: ['desk', 'rounded_shoulder', 'rib_flare'],
          posture: {
            mode: 'side',
            beforeMetrics: {
              primaryLabel: '首の前傾',
              primaryVal: '23.1°',
              secondaryLabel: '肩の巻き込み',
              secondaryVal: '14.6°',
              tertiaryLabel: '骨盤の傾き',
              tertiaryVal: '9.8°',
            },
            afterMetrics: {
              primaryLabel: '首の前傾',
              primaryVal: '12.4°',
              secondaryLabel: '肩の巻き込み',
              secondaryVal: '9.8°',
              tertiaryLabel: '骨盤の傾き',
              tertiaryVal: '6.9°',
            },
            beforeThumb: '',
            afterThumb: '',
          },
          note: '初回カウンセリング。胸前の縮みをほどき、鎖骨下ケアと肋骨の呼吸ワークを宿題にお伝えしました。',
        },
      ],
    };
  }

  function upgradeSampleClientIfNeeded(client) {
    if (!client || client.id !== 'cli_sample_hanako' || !client.isSample || !Array.isArray(client.visits)) {
      return null;
    }
    var changed = false;
    var nextVisits = client.visits.map(function (v) {
      if (!v || !v.posture) return v;
      if (v.id === 'vis_sample_2') {
        var needsThumb = !v.posture.beforeThumb || !v.posture.afterThumb;
        var isLegacyAfter = v.posture.afterMetrics && v.posture.afterMetrics.primaryVal === '4.8°';
        if (needsThumb || isLegacyAfter) {
          changed = true;
          var nextAfter = isLegacyAfter
            ? Object.assign({}, v.posture.afterMetrics, {
                primaryVal: '3.6°',
                secondaryVal: '3.2°',
                tertiaryVal: '2.8°',
              })
            : v.posture.afterMetrics;
          var nextNote = isLegacyAfter && typeof v.note === 'string'
            ? v.note.replace('4.8°', '3.6°')
            : v.note;
          return Object.assign({}, v, {
            note: nextNote,
            posture: Object.assign({}, v.posture, {
              afterMetrics: nextAfter,
              beforeThumb: v.posture.beforeThumb || SAMPLE_BEFORE_THUMB,
              afterThumb: v.posture.afterThumb || SAMPLE_AFTER_THUMB,
            }),
          });
        }
      }
      if (v.id === 'vis_sample_1') {
        var isLegacyBefore = v.posture.beforeMetrics && v.posture.beforeMetrics.primaryVal === '18.2°';
        if (isLegacyBefore) {
          changed = true;
          return Object.assign({}, v, {
            posture: Object.assign({}, v.posture, {
              beforeMetrics: Object.assign({}, v.posture.beforeMetrics, {
                primaryVal: '23.1°',
              }),
            }),
          });
        }
      }
      return v;
    });
    if (!changed) return null;
    return Object.assign({}, client, { visits: nextVisits });
  }

  /* ------------------------------------------------------------------------
     3. ストレージエンジン: KarteDB (IndexedDB + localStorage / Memory Fallback)
     ------------------------------------------------------------------------ */
  var KarteDB = (function () {
    var dbPromise = null;
    var useFallback = false;
    var memoryStore = [];
    var seedPromise = null;

    function sortClients(list) {
      return (list || []).slice().sort(function (a, b) {
        var da = String(b.updatedAt || b.createdAt || '');
        var db = String(a.updatedAt || a.createdAt || '');
        if (da !== db) return da > db ? 1 : -1;
        return String(a.name || '').localeCompare(String(b.name || ''), 'ja');
      });
    }

    function readFallbackList() {
      var raw = safeStorageGet(LS_KEY);
      if (raw) {
        try {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            memoryStore = parsed;
            return parsed;
          }
        } catch (_e) {
          // 破損時はメモリストアを使用
        }
      }
      return memoryStore.slice();
    }

    function writeFallbackList(list) {
      memoryStore = (list || []).slice();
      try {
        safeStorageSet(LS_KEY, JSON.stringify(memoryStore));
      } catch (_e) {
        // 容量超過等でもメモリ保持で継続
      }
    }

    function openIndexedDB() {
      if (useFallback) return Promise.resolve(null);
      if (dbPromise) return dbPromise;

      dbPromise = new Promise(function (resolve) {
        try {
          if (!global.indexedDB) {
            useFallback = true;
            resolve(null);
            return;
          }
          var req = global.indexedDB.open(DB_NAME, DB_VERSION);
          req.onupgradeneeded = function (evt) {
            var db = evt.target.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
              db.createObjectStore(STORE_NAME, { keyPath: 'id' });
            }
          };
          req.onsuccess = function (evt) {
            resolve(evt.target.result);
          };
          req.onerror = function () {
            useFallback = true;
            resolve(null);
          };
          req.onblocked = function () {
            useFallback = true;
            resolve(null);
          };
        } catch (_err) {
          useFallback = true;
          resolve(null);
        }
      });

      return dbPromise;
    }

    function idbGetAll(db) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(STORE_NAME, 'readonly');
          var store = tx.objectStore(STORE_NAME);
          var req = store.getAll();
          req.onsuccess = function () {
            resolve(Array.isArray(req.result) ? req.result : []);
          };
          req.onerror = function () {
            reject(req.error);
          };
        } catch (err) {
          reject(err);
        }
      });
    }

    function idbPut(db, client) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(STORE_NAME, 'readwrite');
          var store = tx.objectStore(STORE_NAME);
          var req = store.put(client);
          req.onsuccess = function () {
            resolve(client);
          };
          req.onerror = function () {
            reject(req.error);
          };
        } catch (err) {
          reject(err);
        }
      });
    }

    function idbDelete(db, id) {
      return new Promise(function (resolve, reject) {
        try {
          var tx = db.transaction(STORE_NAME, 'readwrite');
          var store = tx.objectStore(STORE_NAME);
          var req = store.delete(id);
          req.onsuccess = function () {
            resolve(true);
          };
          req.onerror = function () {
            reject(req.error);
          };
        } catch (err) {
          reject(err);
        }
      });
    }

    function ensureSeeded() {
      if (seedPromise) return seedPromise;
      seedPromise = getAllRaw().then(function (list) {
        if (list.length === 0 && safeStorageGet(SEEDED_FLAG_KEY) !== '1') {
          safeStorageSet(SEEDED_FLAG_KEY, '1');
          return putRaw(createSampleClient()).then(function () {});
        }
        if (list.length > 0) {
          safeStorageSet(SEEDED_FLAG_KEY, '1');
          var sampleCli = list.find(function (c) {
            return c && c.id === 'cli_sample_hanako';
          });
          var upgraded = upgradeSampleClientIfNeeded(sampleCli);
          if (upgraded) {
            return putRaw(upgraded).then(function () {});
          }
        }
      });
      return seedPromise;
    }

    function getAllRaw() {
      return openIndexedDB().then(function (db) {
        if (!db) return sortClients(readFallbackList());
        return idbGetAll(db)
          .then(function (rows) {
            return sortClients(rows);
          })
          .catch(function () {
            useFallback = true;
            return sortClients(readFallbackList());
          });
      });
    }

    function putRaw(client) {
      return openIndexedDB().then(function (db) {
        if (!db) {
          var list = readFallbackList();
          var idx = list.findIndex(function (c) {
            return c.id === client.id;
          });
          if (idx >= 0) list[idx] = client;
          else list.push(client);
          writeFallbackList(list);
          return client;
        }
        return idbPut(db, client).catch(function () {
          useFallback = true;
          var list = readFallbackList();
          var idx = list.findIndex(function (c) {
            return c.id === client.id;
          });
          if (idx >= 0) list[idx] = client;
          else list.push(client);
          writeFallbackList(list);
          return client;
        });
      });
    }

    function deleteRaw(id) {
      return openIndexedDB().then(function (db) {
        if (!db) {
          var list = readFallbackList().filter(function (c) {
            return c.id !== id;
          });
          writeFallbackList(list);
          return true;
        }
        return idbDelete(db, id).catch(function () {
          useFallback = true;
          var list = readFallbackList().filter(function (c) {
            return c.id !== id;
          });
          writeFallbackList(list);
          return true;
        });
      });
    }

    return {
      getAll: function () {
        return ensureSeeded().then(getAllRaw);
      },
      put: function (client) {
        return ensureSeeded().then(function () {
          return putRaw(client);
        });
      },
      remove: function (id) {
        return ensureSeeded().then(function () {
          return deleteRaw(id);
        });
      },
      isUsingFallback: function () {
        return useFallback;
      },
    };
  })();

  /* ------------------------------------------------------------------------
     4. アプリ状態 & ブリッジラッパー
     ------------------------------------------------------------------------ */
  var state = {
    container: null,
    bridge: null,
    tier: 'free',
    subTab: 'counseling', // 'counseling' | 'clients'
    // カウンセリング状態
    clientNameInput: '',
    selectedAreas: [],
    selectedHabits: [],
    activePresetId: null,
    lastRecommendation: null,
    // カルテ状態
    clients: [],
    selectedClientId: null,
    activeClient: null,
    searchQuery: '',
    showNewClientForm: false,
    showEditMemoForm: false,
    showAddVisitForm: false,
    visitDraftMotions: [],
    confirmDeleteClientId: null,
    lightboxImgUrl: '',
    lightboxCaption: '',
    toastText: '',
    toastActionLabel: '',
    toastActionFn: null,
    toastTimer: null,
  };

  function getBridge() {
    return state.bridge || {};
  }

  function esc(str) {
    var b = getBridge();
    return typeof b.escapeHtml === 'function' ? b.escapeHtml(str) : defaultEscapeHtml(str);
  }

  function normalizeIsoDate(raw) {
    if (!raw) return defaultFormatDateYmd(new Date());
    return String(raw).trim().replace(/\//g, '-');
  }

  function fmtDate(d) {
    var b = getBridge();
    var raw = typeof b.formatDateYmd === 'function' ? b.formatDateYmd(d) : defaultFormatDateYmd(d);
    return normalizeIsoDate(raw);
  }

  function getTier() {
    var b = getBridge();
    if (typeof b.getTier === 'function') {
      state.tier = b.getTier() === 'pro' ? 'pro' : 'free';
    }
    return state.tier;
  }

  function requirePro(reason) {
    var b = getBridge();
    if (typeof b.requirePro === 'function') {
      return !!b.requirePro(reason);
    }
    return getTier() === 'pro';
  }

  function getScenarios() {
    var b = getBridge();
    return typeof b.getScenarios === 'function' ? b.getScenarios() || {} : {};
  }

  function getScenarioOrder() {
    var b = getBridge();
    if (typeof b.getScenarioOrder === 'function') {
      var order = b.getScenarioOrder();
      if (Array.isArray(order) && order.length) return order;
    }
    var sc = getScenarios();
    var keys = Object.keys(sc);
    return keys.length ? keys : Object.keys(CLINICAL_MAP);
  }

  function getScenarioInfo(key) {
    var sc = getScenarios()[key] || null;
    var cm = CLINICAL_MAP[key] || {};
    return {
      key: key,
      name: (sc && sc.name) || cm.fallbackName || key,
      tags: (sc && sc.tags) || '',
      tier: sc && sc.tier === 'pro' ? 'pro' : 'free',
      posterUrl: (sc && sc.posterUrl) || './videos/' + key + '_poster.webp',
      talkScript:
        (sc && sc.pro && sc.pro.talkScript) ||
        cm.fallbackTalk ||
        (sc && sc.catchText) ||
        '',
      fasciaLine: (sc && sc.pro && sc.pro.fasciaLine) || cm.chainTag || '',
      careOrder: (sc && sc.pro && sc.pro.careOrder) || '',
      clinical: cm,
    };
  }

  function syncActiveClient(clientObjOrNull) {
    state.activeClient = clientObjOrNull || null;
    var b = getBridge();
    if (typeof b.setActiveClient === 'function') {
      try {
        b.setActiveClient(state.activeClient);
      } catch (_e) {
        // 無視
      }
    }
  }

  function removeToastNodes() {
    if (typeof document === 'undefined') return;
    var nodes = document.querySelectorAll('.rk-toast');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i] && nodes[i].parentNode) {
        nodes[i].parentNode.removeChild(nodes[i]);
      }
    }
  }

  function dismissToast() {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
      state.toastTimer = null;
    }
    state.toastText = '';
    state.toastActionLabel = '';
    state.toastActionFn = null;
    removeToastNodes();
  }

  function showToast(text, actionLabel, actionFn) {
    state.toastText = text || '';
    state.toastActionLabel = actionLabel || '';
    state.toastActionFn = typeof actionFn === 'function' ? actionFn : null;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    renderToast();
    state.toastTimer = setTimeout(function () {
      dismissToast();
    }, 4000);
  }

  /* ------------------------------------------------------------------------
     5. 臨床マッチング & 因果連鎖エンジン（全30動作対応）
     ------------------------------------------------------------------------ */
  function buildDynamicReason(key, selectedAreas, selectedHabits) {
    var cm = CLINICAL_MAP[key];
    if (!cm) return '日常の体のクセから負担がつながりやすい動作です。';

    var matchedAreaLabels = [];
    selectedAreas.forEach(function (aId) {
      if (cm.areas && cm.areas[aId] >= 6) {
        var opt = AREA_OPTIONS.find(function (o) {
          return o.id === aId;
        });
        if (opt) matchedAreaLabels.push(opt.shortLabel);
      }
    });

    var matchedHabitLabels = [];
    selectedHabits.forEach(function (hId) {
      if (cm.habits && cm.habits[hId] >= 6) {
        var opt = HABIT_OPTIONS.find(function (o) {
          return o.id === hId;
        });
        if (opt) matchedHabitLabels.push(opt.shortLabel);
      }
    });

    if (matchedAreaLabels.length && matchedHabitLabels.length) {
      return (
        '「' +
        matchedHabitLabels[0] +
        '」と「' +
        matchedAreaLabels[0] +
        '」が重なり、' +
        cm.reason
      );
    }
    return cm.reason;
  }

  function computeRecommendation(areas, habits) {
    var order = getScenarioOrder();
    var hasSelection = areas.length > 0 || habits.length > 0;

    // 未選択時は定番3動作をプレビュー提案
    if (!hasSelection) {
      var defaultKeys = ['rounded_shoulder', 'rib_flare', 'desk'].filter(function (k) {
        return order.indexOf(k) !== -1 || CLINICAL_MAP[k];
      });
      var defaultItems = defaultKeys.map(function (k, idx) {
        var info = getScenarioInfo(k);
        return {
          key: k,
          info: info,
          stepMeta: STEP_META[idx],
          reason: info.clinical.reason || '初回カウンセリングで最も説明しやすい基本パターンです。',
          score: 0,
        };
      });
      return {
        isDefault: true,
        items: defaultItems,
        keys: defaultItems.map(function (it) {
          return it.key;
        }),
        reasons: defaultItems.map(function (it) {
          return it.reason;
        }),
        chainLabel: '胸元の巻き込み → 肋骨・呼吸の浅さ → 首・肩への負担集中',
      };
    }

    // 全30動作をスコアリング
    var scored = order
      .filter(function (k) {
        return !!CLINICAL_MAP[k];
      })
      .map(function (k, orderIdx) {
        var cm = CLINICAL_MAP[k];
        var areaScore = 0;
        var habitScore = 0;
        areas.forEach(function (aId) {
          areaScore += (cm.areas && cm.areas[aId]) || 0;
        });
        habits.forEach(function (hId) {
          habitScore += (cm.habits && cm.habits[hId]) || 0;
        });

        var total = areaScore * 1.35 + habitScore * 1.15;
        if (areaScore > 0 && habitScore > 0) {
          total += 4.5; // 部位×クセ一致ボーナス
        }
        // 複数選択時に上位が綺麗に分散するよう微小タイブレーク
        total += (30 - orderIdx) * 0.01;

        return {
          key: k,
          score: total,
          areaScore: areaScore,
          habitScore: habitScore,
          causalOrder: cm.causalOrder || 2,
          zone: cm.zone || 'core',
          chainTag: cm.chainTag || '',
        };
      });

    scored.sort(function (a, b) {
      return b.score - a.score;
    });

    // 多様性を確保しつつ上位3動作を選出
    var picked = [];
    var pool = scored.slice(0, 12);

    while (picked.length < 3 && pool.length > 0) {
      var bestIdx = 0;
      var bestAdjusted = -999;

      for (var i = 0; i < pool.length; i++) {
        var cand = pool[i];
        var adj = cand.score;
        if (picked.length > 0) {
          var sameZoneCount = picked.filter(function (p) {
            return p.zone === cand.zone;
          }).length;
          var sameRoleCount = picked.filter(function (p) {
            return p.causalOrder === cand.causalOrder;
          }).length;

          // 別ゾーン・別因果役割に多様性ボーナス
          if (sameZoneCount === 0) adj += 2.6;
          else adj -= sameZoneCount * 2.4;

          if (sameRoleCount === 0) adj += 2.0;
          else adj -= sameRoleCount * 1.2;
        }
        if (adj > bestAdjusted) {
          bestAdjusted = adj;
          bestIdx = i;
        }
      }

      picked.push(pool.splice(bestIdx, 1)[0]);
    }

    // 因果順（① 土台・引き金 -> ② 連動・かばい合い -> ③ 負担が集まる場所）へ整列
    var zoneFlowRank = {
      knee_ankle: 1,
      hip_glute: 2,
      lumbar_pelvis: 3,
      chest_rib: 4,
      shoulder_arm: 5,
      neck_head: 6,
    };

    picked.sort(function (a, b) {
      if (a.causalOrder !== b.causalOrder) {
        return a.causalOrder - b.causalOrder;
      }
      var za = zoneFlowRank[a.zone] || 3;
      var zb = zoneFlowRank[b.zone] || 3;
      if (za !== zb) return za - zb;
      return b.score - a.score;
    });

    var items = picked.map(function (p, idx) {
      var info = getScenarioInfo(p.key);
      return {
        key: p.key,
        info: info,
        stepMeta: STEP_META[idx] || STEP_META[2],
        reason: buildDynamicReason(p.key, areas, habits),
        score: Math.round(p.score * 10) / 10,
      };
    });

    var chainParts = items.map(function (it) {
      return (it.info.clinical && it.info.clinical.chainTag) || it.info.name;
    });

    return {
      isDefault: false,
      items: items,
      keys: items.map(function (it) {
        return it.key;
      }),
      reasons: items.map(function (it) {
        return it.reason;
      }),
      chainLabel: chainParts.join(' → '),
    };
  }

  /* ------------------------------------------------------------------------
     6. カルテ業務ロジック（検索・保存・前回比較計算・バックアップ）
     ------------------------------------------------------------------------ */
  function sortVisitsDesc(visits) {
    return (visits || []).slice().sort(function (a, b) {
      var da = normalizeIsoDate(b.date || '');
      var db = normalizeIsoDate(a.date || '');
      if (da !== db) return da > db ? 1 : -1;
      return String(b.id || '') > String(a.id || '') ? 1 : -1;
    });
  }

  function findClientByNameOrId(clientNameOrId) {
    if (!clientNameOrId) return null;
    if (typeof clientNameOrId === 'object' && clientNameOrId.id) {
      return (
        state.clients.find(function (c) {
          return c.id === clientNameOrId.id;
        }) || null
      );
    }
    var raw = String(clientNameOrId).trim();
    if (!raw) return null;
    // ID一致を優先
    var byId = state.clients.find(function (c) {
      return c.id === raw;
    });
    if (byId) return byId;
    // 正規化名一致
    var norm = normalizeClientName(raw);
    return (
      state.clients.find(function (c) {
        return normalizeClientName(c.name) === norm;
      }) || null
    );
  }

  function ensureClientRecord(clientNameOrId, extraTags, extraMemo) {
    return KarteDB.getAll().then(function (all) {
      state.clients = all;
      var existing = findClientByNameOrId(clientNameOrId);
      if (existing) return existing;

      // 引数が空なら現在のactiveClientを使用
      if (!clientNameOrId && state.activeClient) {
        var foundActive = state.clients.find(function (c) {
          return c.id === state.activeClient.id;
        });
        if (foundActive) return foundActive;
      }

      var today = fmtDate(new Date());
      var rawName =
        typeof clientNameOrId === 'object'
          ? clientNameOrId.name
          : String(clientNameOrId || '');
      var cleanName = normalizeClientName(rawName) || '新規お客様 (' + today.slice(5) + ')';

      var newClient = {
        id: genId('cli'),
        name: cleanName,
        kana: '',
        tags: Array.isArray(extraTags) ? extraTags.slice(0, 6) : [],
        memo: extraMemo || '',
        isSample: false,
        createdAt: today,
        updatedAt: today,
        visits: [],
      };
      return KarteDB.put(newClient).then(function (saved) {
        return KarteDB.getAll().then(function (updated) {
          state.clients = updated;
          return saved;
        });
      });
    });
  }

  function appendVisitToClient(client, visit) {
    var today = fmtDate(new Date());
    var cloned = Object.assign({}, client, {
      updatedAt: today,
      visits: sortVisitsDesc([visit].concat(client.visits || [])),
    });
    return KarteDB.put(cloned).then(function (saved) {
      return KarteDB.getAll().then(function (all) {
        state.clients = all;
        state.selectedClientId = saved.id;
        syncActiveClient(saved);
        renderAll();
        return { client: saved, visit: visit };
      });
    });
  }

  function getPostureSummaryHighlight(client) {
    if (!client || !Array.isArray(client.visits)) return null;
    var postureVisits = sortVisitsDesc(client.visits).filter(function (v) {
      return v && v.posture && (v.posture.beforeMetrics || v.posture.afterMetrics);
    });
    if (!postureVisits.length) return null;

    var latest = postureVisits[0];
    var prev = postureVisits.length >= 2 ? postureVisits[1] : null;
    var lp = latest.posture;
    var lBefore = lp.beforeMetrics || {};
    var lAfter = lp.afterMetrics || {};
    var label = lAfter.primaryLabel || lBefore.primaryLabel || '主な角度';

    var latestBeforeNum = parseNumericValue(lBefore.primaryVal);
    var latestAfterNum = parseNumericValue(lAfter.primaryVal);
    var unit = extractUnit(lAfter.primaryVal || lBefore.primaryVal || '°');

    if (prev) {
      var pp = prev.posture;
      var pBefore = pp.beforeMetrics || {};
      var pAfter = pp.afterMetrics || {};
      var prevBeforeNum = parseNumericValue(pBefore.primaryVal);
      var prevAfterNum = parseNumericValue(pAfter.primaryVal);

      // 前回初回測定(before) vs 今回ケア後(after) および 来院時同士(before vs before)
      var totalDelta =
        prevBeforeNum !== null && latestAfterNum !== null
          ? latestAfterNum - prevBeforeNum
          : prevAfterNum !== null && latestAfterNum !== null
            ? latestAfterNum - prevAfterNum
            : null;
      var arrivalDelta =
        prevBeforeNum !== null && latestBeforeNum !== null
          ? latestBeforeNum - prevBeforeNum
          : null;
      var sessionDelta =
        latestBeforeNum !== null && latestAfterNum !== null
          ? latestAfterNum - latestBeforeNum
          : null;

      return {
        mode: 'compare',
        label: label,
        unit: unit,
        prevDate: prev.date,
        latestDate: latest.date,
        prevBeforeVal: pBefore.primaryVal || '-',
        prevAfterVal: pAfter.primaryVal || '-',
        latestBeforeVal: lBefore.primaryVal || '-',
        latestAfterVal: lAfter.primaryVal || '-',
        totalDeltaText: formatSignedDelta(totalDelta, unit),
        arrivalDeltaText: formatSignedDelta(arrivalDelta, unit),
        sessionDeltaText: formatSignedDelta(sessionDelta, unit),
      };
    }

    var singleDelta =
      latestBeforeNum !== null && latestAfterNum !== null
        ? latestAfterNum - latestBeforeNum
        : null;
    return {
      mode: 'single',
      label: label,
      unit: unit,
      latestDate: latest.date,
      latestBeforeVal: lBefore.primaryVal || '-',
      latestAfterVal: lAfter.primaryVal || '-',
      sessionDeltaText: formatSignedDelta(singleDelta, unit),
    };
  }

  function getClientLatestMotions(client) {
    if (client && Array.isArray(client.visits)) {
      var sorted = sortVisitsDesc(client.visits);
      for (var i = 0; i < sorted.length; i++) {
        if (Array.isArray(sorted[i].motions) && sorted[i].motions.length) {
          return sorted[i].motions.slice(0, 3);
        }
      }
    }
    if (state.lastRecommendation && state.lastRecommendation.keys.length) {
      return state.lastRecommendation.keys.slice(0, 3);
    }
    return ['desk', 'rounded_shoulder', 'rib_flare'];
  }

  /* ------------------------------------------------------------------------
     7. スタイル自動注入（4テーマ完全対応・美術館×ラグジュアリー医療UI）
     ------------------------------------------------------------------------ */
  function injectStyles() {
    if (typeof document === 'undefined') return;
    if (document.getElementById(STYLE_ID)) return;

    var css = [
      '@keyframes rkToastIn {',
      '  from { opacity: 0; transform: translate(-50%, 10px); }',
      '  to { opacity: 1; transform: translate(-50%, 0); }',
      '}',
      '.rk-root {',
      '  color: var(--ink, #F4EFE6);',
      '  font-family: var(--sans, -apple-system, BlinkMacSystemFont, "Hiragino Sans", "Noto Sans JP", sans-serif);',
      '  padding-bottom: 28px;',
      '}',
      '.rk-root *, .rk-root *::before, .rk-root *::after { box-sizing: border-box; }',
      '.rk-ico { width: 16px; height: 16px; flex-shrink: 0; display: block; }',
      '.rk-ico-sm { width: 15px; height: 15px; flex-shrink: 0; display: block; }',
      '.rk-ico-xs { width: 13px; height: 13px; flex-shrink: 0; display: block; }',
      '.rk-ico-check { width: 11px; height: 11px; flex-shrink: 0; display: block; }',

      /* サブタブ */
      '.rk-subtabs {',
      '  display: grid;',
      '  grid-template-columns: 1fr 1fr;',
      '  gap: 5px;',
      '  background: var(--surface, #121D19);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  border-radius: 16px;',
      '  padding: 4px;',
      '  margin-bottom: 12px;',
      '}',
      '.rk-subtab {',
      '  appearance: none;',
      '  border: 1px solid transparent;',
      '  background: transparent;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  min-height: 44px;',
      '  padding: 6px 8px;',
      '  border-radius: 12px;',
      '  font-size: 12.5px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.01em;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 6px;',
      '  white-space: nowrap;',
      '  transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;',
      '}',
      '.rk-subtab.is-active {',
      '  background: var(--forest, #1E4433);',
      '  color: #FFFFFF;',
      '  border-color: var(--gold, #E5C882);',
      '  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);',
      '}',
      '.rk-count-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  min-width: 21px;',
      '  height: 19px;',
      '  padding: 0 6px;',
      '  border-radius: 999px;',
      '  font-size: 10.5px;',
      '  font-weight: 700;',
      '  font-variant-numeric: tabular-nums;',
      '  background: var(--surface-2, #182621);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.14));',
      '  color: var(--gold, #E5C882);',
      '}',
      '.rk-subtab.is-active .rk-count-badge {',
      '  background: rgba(255, 255, 255, 0.16);',
      '  border-color: rgba(255, 255, 255, 0.22);',
      '  color: #FFFFFF;',
      '}',

      /* サーフェスカード（二重枠を廃し余白と質感で格上げ） */
      '.rk-card {',
      '  background: var(--surface, #121D19);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  border-radius: 20px;',
      '  padding: 16px 15px;',
      '  margin-bottom: 12px;',
      '}',
      '.rk-card-head {',
      '  display: flex;',
      '  align-items: flex-start;',
      '  justify-content: space-between;',
      '  gap: 10px;',
      '  margin-bottom: 10px;',
      '}',
      '.rk-title {',
      '  font-family: var(--serif, "Hiragino Mincho ProN", Georgia, serif);',
      '  font-size: 16.5px;',
      '  font-weight: 600;',
      '  letter-spacing: 0.03em;',
      '  color: var(--ink, #F4EFE6);',
      '  line-height: 1.38;',
      '  margin: 0;',
      '}',
      '.rk-subtitle {',
      '  font-size: 12px;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  line-height: 1.55;',
      '  margin: 3px 0 0;',
      '}',
      '.rk-step-heading {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  margin: 13px 0 7px;',
      '}',
      '.rk-step-title {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  color: var(--gold, #E5C882);',
      '  letter-spacing: 0.04em;',
      '}',
      '.rk-step-num {',
      '  font-size: 10.5px;',
      '  font-weight: 700;',
      '  font-variant-numeric: tabular-nums;',
      '  padding: 1px 6px;',
      '  border-radius: 999px;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.16));',
      '  color: var(--ink-soft, #B8B2A6);',
      '}',
      '.rk-step-hint {',
      '  font-size: 11px;',
      '  color: var(--ink-dim, #8D887E);',
      '}',

      /* 入力欄（16px固定で自動ズーム防止・44px+） */
      '.rk-name-row {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  margin-bottom: 5px;',
      '}',
      '.rk-field-label {',
      '  display: block;',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.03em;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  margin-bottom: 5px;',
      '}',
      '.rk-name-row .rk-field-label { margin-bottom: 0; }',
      '.rk-input, .rk-textarea {',
      '  width: 100%;',
      '  background: var(--bg, #0C1411);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.18));',
      '  border-radius: 12px;',
      '  color: var(--ink, #F4EFE6);',
      '  font-family: inherit;',
      '  font-size: 16px;',
      '  line-height: 1.45;',
      '  padding: 10px 13px;',
      '  min-height: 44px;',
      '  outline: none;',
      '  transition: border-color 0.16s ease, box-shadow 0.16s ease;',
      '}',
      '.rk-input::placeholder, .rk-textarea::placeholder { color: var(--ink-dim, #8D887E); }',
      '.rk-input:focus, .rk-textarea:focus {',
      '  border-color: var(--gold, #E5C882);',
      '  box-shadow: 0 0 0 2px rgba(229, 200, 130, 0.16);',
      '}',
      '.rk-textarea { min-height: 82px; resize: vertical; }',
      '.rk-search-wrap { position: relative; }',
      '.rk-search-wrap .rk-input { padding-left: 38px; }',
      '.rk-search-ico {',
      '  position: absolute;',
      '  left: 12px;',
      '  top: 50%;',
      '  transform: translateY(-50%);',
      '  width: 16px;',
      '  height: 16px;',
      '  color: var(--ink-dim, #8D887E);',
      '  pointer-events: none;',
      '}',

      /* クイックプリセット（3列コンパクト） */
      '.rk-presets {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, minmax(0, 1fr));',
      '  gap: 6px;',
      '}',
      '.rk-preset-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.16));',
      '  background: var(--surface-2, #182621);',
      '  color: var(--ink, #F4EFE6);',
      '  border-radius: 12px;',
      '  min-height: 44px;',
      '  padding: 7px 6px;',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  line-height: 1.28;',
      '  text-align: center;',
      '  cursor: pointer;',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 2px;',
      '  transition: transform 0.12s ease, background 0.16s ease, border-color 0.16s ease, color 0.16s ease;',
      '}',
      '.rk-preset-btn:active { transform: scale(0.98); }',
      '.rk-preset-sub {',
      '  font-size: 9.5px;',
      '  font-weight: 500;',
      '  color: var(--ink-dim, #8D887E);',
      '  line-height: 1.2;',
      '}',
      '.rk-preset-btn.is-active {',
      '  background: var(--forest, #1E4433);',
      '  border-color: var(--gold, #E5C882);',
      '  color: #FFFFFF;',
      '}',
      '.rk-preset-btn.is-active .rk-preset-sub { color: var(--gold, #E5C882); }',

      /* 2列コンパクト問診チップグリッド（スクロール60%短縮） */
      '.rk-chip-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(2, minmax(0, 1fr));',
      '  gap: 7px;',
      '}',
      '.rk-chip-grid--habits .rk-chip:last-child:nth-child(odd) {',
      '  grid-column: 1 / -1;',
      '}',
      '.rk-chip {',
      '  appearance: none;',
      '  width: 100%;',
      '  min-width: 0;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.14));',
      '  background: var(--bg, #0C1411);',
      '  color: var(--ink-soft, #B8B2A6);',
      '  border-radius: 12px;',
      '  min-height: 44px;',
      '  padding: 8px 10px;',
      '  font-size: 12.5px;',
      '  font-weight: 600;',
      '  line-height: 1.3;',
      '  text-align: left;',
      '  cursor: pointer;',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease, transform 0.1s ease;',
      '}',
      '.rk-chip:active { transform: scale(0.985); }',
      '.rk-chip-text {',
      '  min-width: 0;',
      '  flex: 1;',
      '  overflow-wrap: anywhere;',
      '}',
      '.rk-chip-check {',
      '  width: 17px;',
      '  height: 17px;',
      '  border-radius: 999px;',
      '  border: 1.5px solid var(--ink-dim, #8D887E);',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  flex-shrink: 0;',
      '  color: transparent;',
      '  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;',
      '}',
      '.rk-chip.is-selected {',
      '  background: var(--forest, #1E4433);',
      '  border-color: var(--gold, #E5C882);',
      '  color: #FFFFFF;',
      '}',
      '.rk-chip.is-selected .rk-chip-check {',
      '  background: var(--gold, #E5C882);',
      '  border-color: var(--gold, #E5C882);',
      '  color: #0C1411;',
      '}',
      '.rk-chip--picker {',
      '  min-height: 40px;',
      '  padding: 6px 9px;',
      '  font-size: 12px;',
      '}',
      '.rk-clear-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.16));',
      '  background: transparent;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  border-radius: 999px;',
      '  min-height: 44px;',
      '  padding: 6px 13px;',
      '  font-size: 12px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  flex-shrink: 0;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 5px;',
      '  transition: border-color 0.15s ease, color 0.15s ease, background 0.15s ease;',
      '}',
      '.rk-clear-btn:hover { border-color: var(--gold, #E5C882); color: var(--ink, #F4EFE6); }',
      '.rk-inline-pill-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.18));',
      '  background: var(--surface-2, #182621);',
      '  color: var(--gold, #E5C882);',
      '  border-radius: 999px;',
      '  min-height: 32px;',
      '  padding: 3px 10px;',
      '  font-size: 11px;',
      '  font-weight: 600;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '}',

      /* 筋膜ストーリーバナー＆おすすめ3動作カード */
      '.rk-chain-banner {',
      '  background: var(--surface-2, #182621);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.14));',
      '  border-left: 3px solid var(--gold, #E5C882);',
      '  border-radius: 12px;',
      '  padding: 10px 12px;',
      '  margin-bottom: 12px;',
      '}',
      '.rk-chain-kicker {',
      '  font-size: 10.5px;',
      '  font-weight: 700;',
      '  color: var(--gold, #E5C882);',
      '  letter-spacing: 0.06em;',
      '  margin-bottom: 3px;',
      '}',
      '.rk-chain-flow {',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  color: var(--ink, #F4EFE6);',
      '  line-height: 1.5;',
      '}',
      '.rk-rec-list {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '  margin-bottom: 14px;',
      '}',
      '.rk-rec-card {',
      '  background: var(--bg, #0C1411);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  border-radius: 16px;',
      '  padding: 12px;',
      '}',
      '.rk-rec-top {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  margin-bottom: 10px;',
      '}',
      '.rk-step-pill {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  font-size: 11px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.03em;',
      '  padding: 4px 10px 4px 6px;',
      '  border-radius: 999px;',
      '  background: var(--surface-2, #182621);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.16));',
      '  color: var(--ink, #F4EFE6);',
      '}',
      '.rk-step-pill-num {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  width: 20px;',
      '  height: 20px;',
      '  border-radius: 999px;',
      '  background: var(--forest, #1E4433);',
      '  color: var(--gold, #E5C882);',
      '  font-size: 10px;',
      '  font-weight: 800;',
      '  font-variant-numeric: tabular-nums;',
      '}',
      '.rk-pro-badge {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  font-size: 10px;',
      '  font-weight: 800;',
      '  letter-spacing: 0.06em;',
      '  padding: 3px 8px;',
      '  border-radius: 999px;',
      '  background: var(--gold, #E5C882);',
      '  color: #0C1411;',
      '}',
      '.rk-rec-body {',
      '  display: grid;',
      '  grid-template-columns: 78px minmax(0, 1fr);',
      '  gap: 12px;',
      '  align-items: start;',
      '}',
      '.rk-thumb-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.16));',
      '  border-radius: 12px;',
      '  overflow: hidden;',
      '  width: 78px;',
      '  height: 102px;',
      '  padding: 0;',
      '  background: #080E0C;',
      '  cursor: pointer;',
      '  position: relative;',
      '  flex-shrink: 0;',
      '}',
      '.rk-thumb-btn img {',
      '  width: 100%;',
      '  height: 100%;',
      '  object-fit: cover;',
      '  display: block;',
      '}',
      '.rk-thumb-play {',
      '  position: absolute;',
      '  right: 5px;',
      '  bottom: 5px;',
      '  width: 22px;',
      '  height: 22px;',
      '  border-radius: 999px;',
      '  background: rgba(11, 17, 15, 0.78);',
      '  border: 1px solid rgba(255, 255, 255, 0.25);',
      '  color: #F4EFE6;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '}',
      '.rk-rec-name {',
      '  font-family: var(--serif, Georgia, serif);',
      '  font-size: 15px;',
      '  font-weight: 600;',
      '  color: var(--ink, #F4EFE6);',
      '  line-height: 1.35;',
      '  margin-bottom: 4px;',
      '}',
      '.rk-rec-reason {',
      '  font-size: 12px;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  line-height: 1.55;',
      '  margin-bottom: 8px;',
      '}',
      '.rk-talk-box {',
      '  background: var(--surface, #121D19);',
      '  border-left: 2px solid var(--gold, #E5C882);',
      '  border-radius: 0 10px 10px 0;',
      '  padding: 8px 10px;',
      '  font-size: 12px;',
      '  color: var(--ink, #F4EFE6);',
      '  line-height: 1.55;',
      '}',
      '.rk-talk-label {',
      '  display: block;',
      '  font-size: 10px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.04em;',
      '  color: var(--gold, #E5C882);',
      '  margin-bottom: 2px;',
      '}',

      /* アクションボタン群 */
      '.rk-actions-stack {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '}',
      '.rk-actions-row {',
      '  display: grid;',
      '  grid-template-columns: 1fr 1fr;',
      '  gap: 8px;',
      '}',
      '.rk-btn {',
      '  appearance: none;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.16));',
      '  background: var(--surface-2, #182621);',
      '  color: var(--ink, #F4EFE6);',
      '  border-radius: 13px;',
      '  min-height: 46px;',
      '  padding: 10px 13px;',
      '  font-size: 13px;',
      '  font-weight: 700;',
      '  line-height: 1.3;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  gap: 7px;',
      '  text-align: center;',
      '  transition: transform 0.12s ease, opacity 0.15s ease, border-color 0.15s ease;',
      '}',
      '.rk-btn:active { transform: scale(0.985); }',
      '.rk-btn-primary {',
      '  background: var(--gold, #E5C882);',
      '  border-color: var(--gold, #E5C882);',
      '  color: #0B110F;',
      '  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.22);',
      '}',
      '.rk-btn-forest {',
      '  background: var(--forest, #1E4433);',
      '  border-color: var(--gold, #E5C882);',
      '  color: #FFFFFF;',
      '}',
      '.rk-btn-danger {',
      '  background: rgba(200, 44, 51, 0.12);',
      '  border-color: rgba(243, 154, 160, 0.42);',
      '  color: var(--red-soft, #F39AA0);',
      '}',
      '.rk-btn-sm {',
      '  min-height: 44px;',
      '  padding: 8px 10px;',
      '  font-size: 12px;',
      '  border-radius: 12px;',
      '}',

      /* プライバシー＆ツールバー */
      '.rk-privacy-badge {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 9px;',
      '  background: var(--bg, #0C1411);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.14));',
      '  border-radius: 12px;',
      '  padding: 9px 12px;',
      '  margin-bottom: 12px;',
      '  font-size: 11.5px;',
      '  font-weight: 600;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  line-height: 1.45;',
      '}',
      '.rk-privacy-icon {',
      '  width: 17px;',
      '  height: 17px;',
      '  flex-shrink: 0;',
      '  color: var(--gold, #E5C882);',
      '}',
      '.rk-toolbar {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 8px;',
      '  margin-bottom: 12px;',
      '}',
      '.rk-toolbar-btns {',
      '  display: grid;',
      '  grid-template-columns: 1.25fr 1fr 0.9fr;',
      '  gap: 7px;',
      '}',

      /* お客様一覧 */
      '.rk-client-list {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 9px;',
      '}',
      '.rk-client-item {',
      '  width: 100%;',
      '  text-align: left;',
      '  appearance: none;',
      '  background: var(--bg, #0C1411);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  border-radius: 16px;',
      '  padding: 13px 14px;',
      '  color: var(--ink, #F4EFE6);',
      '  cursor: pointer;',
      '  display: block;',
      '  transition: border-color 0.16s ease, background 0.16s ease, transform 0.1s ease;',
      '}',
      '.rk-client-item:active { transform: scale(0.99); }',
      '.rk-client-item.is-active {',
      '  border-color: var(--gold, #E5C882);',
      '  background: var(--surface-2, #182621);',
      '}',
      '.rk-client-row {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  margin-bottom: 5px;',
      '}',
      '.rk-client-name {',
      '  font-family: var(--serif, Georgia, serif);',
      '  font-size: 15.5px;',
      '  font-weight: 600;',
      '  color: var(--ink, #F4EFE6);',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  flex-wrap: wrap;',
      '}',
      '.rk-client-open {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 2px;',
      '  font-size: 11.5px;',
      '  font-weight: 700;',
      '  color: var(--gold, #E5C882);',
      '  flex-shrink: 0;',
      '}',
      '.rk-pill-sample {',
      '  font-family: var(--sans, sans-serif);',
      '  font-size: 10px;',
      '  font-weight: 700;',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  background: rgba(168, 204, 233, 0.14);',
      '  color: var(--blue-soft, #A8CCE9);',
      '  border: 1px solid rgba(168, 204, 233, 0.32);',
      '}',
      '.rk-pill-selected {',
      '  font-family: var(--sans, sans-serif);',
      '  font-size: 10px;',
      '  font-weight: 700;',
      '  padding: 2px 7px;',
      '  border-radius: 999px;',
      '  background: var(--forest, #1E4433);',
      '  color: var(--gold, #E5C882);',
      '  border: 1px solid var(--gold, #E5C882);',
      '}',
      '.rk-client-meta {',
      '  font-size: 11.5px;',
      '  color: var(--ink-dim, #8D887E);',
      '  font-variant-numeric: tabular-nums;',
      '  margin-bottom: 7px;',
      '}',
      '.rk-client-stat-row {',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  flex-wrap: wrap;',
      '}',
      '.rk-angle-mini {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 5px;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  font-variant-numeric: tabular-nums;',
      '  color: var(--gold, #E5C882);',
      '  background: var(--surface, #121D19);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.14));',
      '  border-radius: 8px;',
      '  padding: 4px 9px;',
      '}',
      '.rk-photo-indicator {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 4px;',
      '  font-size: 11px;',
      '  font-weight: 600;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  padding: 4px 8px;',
      '  border-radius: 8px;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '}',
      '.rk-tags-row {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 5px;',
      '  margin-top: 8px;',
      '}',
      '.rk-tag {',
      '  font-size: 11px;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  background: var(--surface-2, #182621);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  border-radius: 999px;',
      '  padding: 2px 9px;',
      '}',

      /* 変化ハイライト（前回 vs 今回） */
      '.rk-highlight-box {',
      '  background: var(--surface-2, #182621);',
      '  border: 1px solid var(--gold, #E5C882);',
      '  border-radius: 16px;',
      '  padding: 13px;',
      '  margin: 12px 0;',
      '}',
      '.rk-hl-grid {',
      '  display: grid;',
      '  grid-template-columns: 1fr 1fr;',
      '  gap: 8px;',
      '  margin-top: 9px;',
      '}',
      '.rk-hl-col {',
      '  background: var(--bg, #0C1411);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  border-radius: 12px;',
      '  padding: 9px 10px;',
      '}',
      '.rk-hl-col-label {',
      '  font-size: 11px;',
      '  color: var(--ink-dim, #8D887E);',
      '  font-variant-numeric: tabular-nums;',
      '  margin-bottom: 4px;',
      '}',
      '.rk-hl-val {',
      '  font-size: 15.5px;',
      '  font-weight: 800;',
      '  color: var(--ink, #F4EFE6);',
      '  font-variant-numeric: tabular-nums;',
      '  letter-spacing: 0.01em;',
      '}',
      '.rk-hl-footer {',
      '  display: flex;',
      '  align-items: center;',
      '  flex-wrap: wrap;',
      '  gap: 8px;',
      '  margin-top: 9px;',
      '}',
      '.rk-hl-delta {',
      '  display: inline-flex;',
      '  align-items: center;',
      '  padding: 4px 11px;',
      '  border-radius: 999px;',
      '  background: var(--gold, #E5C882);',
      '  color: #0B110F;',
      '  font-size: 12px;',
      '  font-weight: 800;',
      '  font-variant-numeric: tabular-nums;',
      '}',
      '.rk-hl-subdelta {',
      '  font-size: 11.5px;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  font-variant-numeric: tabular-nums;',
      '}',

      /* 来店タイムライン＆リアル3Dビフォーアフター比較プレート */
      '.rk-visit-card {',
      '  background: var(--bg, #0C1411);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  border-radius: 16px;',
      '  padding: 13px;',
      '  margin-bottom: 10px;',
      '}',
      '.rk-visit-head {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 8px;',
      '  margin-bottom: 8px;',
      '}',
      '.rk-visit-date {',
      '  font-size: 13px;',
      '  font-weight: 800;',
      '  color: var(--gold, #E5C882);',
      '  font-variant-numeric: tabular-nums;',
      '}',
      '.rk-visit-type {',
      '  font-size: 10.5px;',
      '  font-weight: 700;',
      '  padding: 3px 9px;',
      '  border-radius: 999px;',
      '  background: var(--surface-2, #182621);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.12));',
      '  color: var(--ink-soft, #B8B2A6);',
      '}',
      '.rk-motion-chips {',
      '  display: flex;',
      '  flex-wrap: wrap;',
      '  gap: 6px;',
      '  margin: 8px 0;',
      '}',
      '.rk-motion-chip {',
      '  appearance: none;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.18));',
      '  background: var(--surface-2, #182621);',
      '  color: var(--ink, #F4EFE6);',
      '  border-radius: 10px;',
      '  min-height: 44px;',
      '  padding: 6px 11px;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  cursor: pointer;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  gap: 6px;',
      '  transition: border-color 0.15s ease;',
      '}',
      '.rk-motion-chip:hover { border-color: var(--gold, #E5C882); }',
      '.rk-photo-pair {',
      '  display: grid;',
      '  grid-template-columns: 1fr 1fr;',
      '  gap: 8px;',
      '  margin: 10px 0;',
      '}',
      '.rk-photo-box {',
      '  position: relative;',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.16));',
      '  border-radius: 13px;',
      '  overflow: hidden;',
      '  background: #0B110F;',
      '  cursor: pointer;',
      '  padding: 0;',
      '  text-align: left;',
      '  transition: border-color 0.16s ease, transform 0.12s ease;',
      '}',
      '.rk-photo-box:active { transform: scale(0.99); }',
      '.rk-photo-box:hover { border-color: var(--gold, #E5C882); }',
      '.rk-photo-box img {',
      '  width: 100%;',
      '  height: 164px;',
      '  object-fit: contain;',
      '  background: #0B110F;',
      '  display: block;',
      '}',
      '.rk-photo-cap {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  gap: 6px;',
      '  font-size: 11px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.03em;',
      '  color: #E6E1D7;',
      '  background: rgba(11, 17, 15, 0.94);',
      '  border-top: 1px solid rgba(244, 239, 230, 0.1);',
      '  padding: 6px 9px;',
      '}',
      '.rk-photo-cap-after { color: #E5C882; }',
      '.rk-metrics-table {',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 6px;',
      '  margin: 9px 0;',
      '  background: var(--surface, #121D19);',
      '  border: 1px solid var(--border, rgba(244, 239, 230, 0.1));',
      '  border-radius: 12px;',
      '  padding: 9px 11px;',
      '}',
      '.rk-metric-row {',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: space-between;',
      '  font-size: 12px;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  gap: 8px;',
      '}',
      '.rk-metric-vals {',
      '  font-weight: 700;',
      '  color: var(--gold, #E5C882);',
      '  font-variant-numeric: tabular-nums;',
      '}',
      '.rk-note-text {',
      '  font-size: 12.5px;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  line-height: 1.65;',
      '  white-space: pre-wrap;',
      '  margin-top: 7px;',
      '}',
      '.rk-form-box {',
      '  background: var(--bg, #0C1411);',
      '  border: 1px solid var(--gold, #E5C882);',
      '  border-radius: 16px;',
      '  padding: 14px;',
      '  margin: 10px 0;',
      '  display: flex;',
      '  flex-direction: column;',
      '  gap: 10px;',
      '}',

      /* ボトム浮遊トースト（画面中央被り完全防止・4秒自動消去＋押しやすい×ボタン） */
      '.rk-toast {',
      '  position: fixed;',
      '  bottom: calc(18px + env(safe-area-inset-bottom));',
      '  left: 50%;',
      '  transform: translateX(-50%);',
      '  max-width: min(360px, calc(100vw - 24px));',
      '  width: max-content;',
      '  z-index: 900;',
      '  background: var(--surface-2, #182621);',
      '  border: 1px solid var(--gold, #E5C882);',
      '  color: var(--ink, #F4EFE6);',
      '  border-radius: 15px;',
      '  padding: 6px 6px 6px 14px;',
      '  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.45);',
      '  display: flex;',
      '  align-items: center;',
      '  gap: 8px;',
      '  font-size: 12.5px;',
      '  line-height: 1.4;',
      '  font-weight: 600;',
      '  animation: rkToastIn 0.2s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '.rk-toast-dot {',
      '  width: 7px;',
      '  height: 7px;',
      '  border-radius: 999px;',
      '  background: var(--gold, #E5C882);',
      '  flex-shrink: 0;',
      '}',
      '.rk-toast-msg {',
      '  flex: 1;',
      '  min-width: 0;',
      '}',
      '.rk-toast-btn {',
      '  appearance: none;',
      '  border: 0;',
      '  border-radius: 999px;',
      '  background: var(--gold, #E5C882);',
      '  color: #0B110F;',
      '  font-size: 11.5px;',
      '  font-weight: 800;',
      '  padding: 0 12px;',
      '  min-height: 36px;',
      '  cursor: pointer;',
      '  white-space: nowrap;',
      '  flex-shrink: 0;',
      '}',
      '.rk-toast-close {',
      '  appearance: none;',
      '  border: 0;',
      '  background: transparent;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  width: 44px;',
      '  height: 44px;',
      '  margin: -4px -2px -4px -4px;',
      '  border-radius: 999px;',
      '  display: inline-flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  cursor: pointer;',
      '  flex-shrink: 0;',
      '}',
      '.rk-toast-close:active { background: rgba(255, 255, 255, 0.08); }',

      /* ライトボックス */
      '.rk-lightbox {',
      '  position: fixed;',
      '  inset: 0;',
      '  z-index: 9995;',
      '  background: rgba(6, 10, 9, 0.94);',
      '  display: flex;',
      '  flex-direction: column;',
      '  align-items: center;',
      '  justify-content: center;',
      '  padding: 20px;',
      '  gap: 12px;',
      '}',
      '.rk-lightbox img {',
      '  max-width: 100%;',
      '  max-height: 74dvh;',
      '  border-radius: 14px;',
      '  border: 1px solid rgba(244, 239, 230, 0.18);',
      '  background: #0B110F;',
      '}',
      '.rk-lightbox-cap {',
      '  font-size: 13px;',
      '  color: #E5C882;',
      '  font-weight: 700;',
      '  letter-spacing: 0.03em;',
      '}',
      '.rk-empty {',
      '  text-align: center;',
      '  padding: 26px 14px;',
      '  color: var(--ink-soft, #B8B2A6);',
      '  font-size: 13px;',
      '  line-height: 1.65;',
      '}',
      '.rk-footnote {',
      '  margin-top: 10px;',
      '  text-align: center;',
      '  font-size: 11px;',
      '  color: var(--ink-dim, #8D887E);',
      '}',

      '@media (min-width: 820px) {',
      '  .rk-split-grid {',
      '    display: grid;',
      '    grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);',
      '    gap: 14px;',
      '    align-items: start;',
      '  }',
      '  .rk-clients-split {',
      '    display: grid;',
      '    grid-template-columns: minmax(270px, 0.9fr) minmax(0, 1.2fr);',
      '    gap: 14px;',
      '    align-items: start;',
      '  }',
      '  .rk-mobile-only { display: none !important; }',
      '}',

      /* Warm Linen (ivory) 明色サロンテーマ精緻調整 */
      '[data-brand-theme="ivory"] .rk-subtabs {',
      '  background: #EFE9DE;',
      '  border-color: rgba(27, 36, 31, 0.14);',
      '}',
      '[data-brand-theme="ivory"] .rk-subtab.is-active {',
      '  background: #1B3B2B;',
      '  color: #FFFFFF;',
      '  border-color: #9E7628;',
      '  box-shadow: 0 4px 12px rgba(27, 59, 43, 0.16);',
      '}',
      '[data-brand-theme="ivory"] .rk-count-badge {',
      '  background: #FFFFFF;',
      '  border-color: rgba(27, 36, 31, 0.14);',
      '  color: #8A651D;',
      '}',
      '[data-brand-theme="ivory"] .rk-subtab.is-active .rk-count-badge {',
      '  background: rgba(255, 255, 255, 0.2);',
      '  border-color: rgba(255, 255, 255, 0.28);',
      '  color: #FFFFFF;',
      '}',
      '[data-brand-theme="ivory"] .rk-card {',
      '  background: #FFFFFF;',
      '  border-color: rgba(27, 36, 31, 0.13);',
      '  box-shadow: 0 8px 24px rgba(27, 36, 31, 0.05);',
      '}',
      '[data-brand-theme="ivory"] .rk-input,',
      '[data-brand-theme="ivory"] .rk-textarea {',
      '  background: #FFFFFF;',
      '  border-color: rgba(27, 36, 31, 0.24);',
      '  color: #1B241F;',
      '}',
      '[data-brand-theme="ivory"] .rk-input:focus,',
      '[data-brand-theme="ivory"] .rk-textarea:focus {',
      '  border-color: #9E7628;',
      '  box-shadow: 0 0 0 3px rgba(158, 118, 40, 0.14);',
      '}',
      '[data-brand-theme="ivory"] .rk-preset-btn {',
      '  background: #FAF7F1;',
      '  border-color: rgba(27, 36, 31, 0.16);',
      '  color: #1B241F;',
      '}',
      '[data-brand-theme="ivory"] .rk-preset-btn.is-active {',
      '  background: #1B3B2B;',
      '  border-color: #9E7628;',
      '  color: #FFFFFF;',
      '}',
      '[data-brand-theme="ivory"] .rk-preset-btn.is-active .rk-preset-sub {',
      '  color: #EFE0B0;',
      '}',
      '[data-brand-theme="ivory"] .rk-chip {',
      '  background: #FAF7F1;',
      '  border-color: rgba(27, 36, 31, 0.16);',
      '  color: #2E3832;',
      '}',
      '[data-brand-theme="ivory"] .rk-chip.is-selected {',
      '  background: #1B3B2B;',
      '  border-color: #9E7628;',
      '  color: #FFFFFF;',
      '}',
      '[data-brand-theme="ivory"] .rk-chip.is-selected .rk-chip-check {',
      '  background: #E5C882;',
      '  border-color: #E5C882;',
      '  color: #1B3B2B;',
      '}',
      '[data-brand-theme="ivory"] .rk-clear-btn {',
      '  border-color: rgba(27, 36, 31, 0.22);',
      '  color: #3E4842;',
      '}',
      '[data-brand-theme="ivory"] .rk-inline-pill-btn {',
      '  background: #FAF5E8;',
      '  border-color: rgba(158, 118, 40, 0.36);',
      '  color: #8A651D;',
      '}',
      '[data-brand-theme="ivory"] .rk-chain-banner {',
      '  background: #FCF8EE;',
      '  border-color: rgba(158, 118, 40, 0.28);',
      '  border-left-color: #9E7628;',
      '}',
      '[data-brand-theme="ivory"] .rk-rec-card,',
      '[data-brand-theme="ivory"] .rk-visit-card,',
      '[data-brand-theme="ivory"] .rk-form-box {',
      '  background: #FAF7F1;',
      '  border-color: rgba(27, 36, 31, 0.14);',
      '}',
      '[data-brand-theme="ivory"] .rk-step-pill {',
      '  background: #FFFFFF;',
      '  border-color: rgba(158, 118, 40, 0.36);',
      '  color: #1B241F;',
      '}',
      '[data-brand-theme="ivory"] .rk-step-pill-num {',
      '  background: #1B3B2B;',
      '  color: #EFE0B0;',
      '}',
      '[data-brand-theme="ivory"] .rk-pro-badge {',
      '  background: #1B3B2B;',
      '  color: #EFE0B0;',
      '}',
      '[data-brand-theme="ivory"] .rk-talk-box {',
      '  background: #FFFFFF;',
      '  border-left-color: #9E7628;',
      '  color: #1B241F;',
      '  box-shadow: inset 0 0 0 1px rgba(27, 36, 31, 0.08);',
      '}',
      '[data-brand-theme="ivory"] .rk-btn {',
      '  background: #FAF7F1;',
      '  border-color: rgba(27, 36, 31, 0.18);',
      '  color: #1B241F;',
      '}',
      '[data-brand-theme="ivory"] .rk-btn-primary {',
      '  background: linear-gradient(180deg, #254E3A 0%, #1B3B2B 100%);',
      '  border-color: #9E7628;',
      '  color: #FFFFFF;',
      '  box-shadow: 0 6px 16px rgba(27, 59, 43, 0.2);',
      '}',
      '[data-brand-theme="ivory"] .rk-btn-forest {',
      '  background: #1B3B2B;',
      '  border-color: #9E7628;',
      '  color: #FFFFFF;',
      '}',
      '[data-brand-theme="ivory"] .rk-btn-danger {',
      '  background: rgba(184, 51, 59, 0.08);',
      '  border-color: rgba(184, 51, 59, 0.34);',
      '  color: #9D2D34;',
      '}',
      '[data-brand-theme="ivory"] .rk-privacy-badge {',
      '  background: #F4F7F5;',
      '  border-color: rgba(27, 59, 43, 0.18);',
      '  color: #263A30;',
      '}',
      '[data-brand-theme="ivory"] .rk-client-item {',
      '  background: #FAF7F1;',
      '  border-color: rgba(27, 36, 31, 0.14);',
      '  color: #1B241F;',
      '}',
      '[data-brand-theme="ivory"] .rk-client-item.is-active {',
      '  background: #FFFFFF;',
      '  border-color: #9E7628;',
      '  box-shadow: 0 4px 14px rgba(158, 118, 40, 0.12);',
      '}',
      '[data-brand-theme="ivory"] .rk-pill-sample {',
      '  background: rgba(58, 98, 136, 0.1);',
      '  color: #2E5172;',
      '  border-color: rgba(58, 98, 136, 0.28);',
      '}',
      '[data-brand-theme="ivory"] .rk-pill-selected {',
      '  background: #1B3B2B;',
      '  color: #EFE0B0;',
      '  border-color: #9E7628;',
      '}',
      '[data-brand-theme="ivory"] .rk-angle-mini {',
      '  background: #FFFFFF;',
      '  border-color: rgba(158, 118, 40, 0.34);',
      '  color: #8A651D;',
      '}',
      '[data-brand-theme="ivory"] .rk-tag {',
      '  background: #EFE9DE;',
      '  border-color: rgba(27, 36, 31, 0.12);',
      '  color: #454F49;',
      '}',
      '[data-brand-theme="ivory"] .rk-highlight-box {',
      '  background: linear-gradient(135deg, #FCF8EE 0%, #F4EFE4 100%);',
      '  border-color: rgba(158, 118, 40, 0.45);',
      '}',
      '[data-brand-theme="ivory"] .rk-hl-col {',
      '  background: #FFFFFF;',
      '  border-color: rgba(27, 36, 31, 0.12);',
      '}',
      '[data-brand-theme="ivory"] .rk-hl-delta {',
      '  background: #1B3B2B;',
      '  color: #FFFFFF;',
      '}',
      '[data-brand-theme="ivory"] .rk-visit-type {',
      '  background: #FFFFFF;',
      '  border-color: rgba(27, 36, 31, 0.14);',
      '  color: #454F49;',
      '}',
      '[data-brand-theme="ivory"] .rk-motion-chip {',
      '  background: #FFFFFF;',
      '  border-color: rgba(27, 59, 43, 0.24);',
      '  color: #1B3B2B;',
      '}',
      '[data-brand-theme="ivory"] .rk-metrics-table {',
      '  background: #FFFFFF;',
      '  border-color: rgba(27, 36, 31, 0.12);',
      '}',
      '[data-brand-theme="ivory"] .rk-toast {',
      '  background: #1B3B2B;',
      '  color: #FFFFFF;',
      '  border-color: #E5C882;',
      '  box-shadow: 0 12px 30px rgba(27, 59, 43, 0.32);',
      '}',
      '[data-brand-theme="ivory"] .rk-toast-btn {',
      '  background: #E5C882;',
      '  color: #1B3B2B;',
      '}',
      '[data-brand-theme="ivory"] .rk-toast-close {',
      '  color: rgba(255, 255, 255, 0.78);',
      '}',
    ].join('\n');

    var styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = css;
    document.head.appendChild(styleEl);
  }

  /* ------------------------------------------------------------------------
     8. HTML レンダリング
     ------------------------------------------------------------------------ */
  function renderCounselingView() {
    var rec = computeRecommendation(state.selectedAreas, state.selectedHabits);
    state.lastRecommendation = rec;
    var isPro = getTier() === 'pro';
    var displayName = normalizeClientName(state.clientNameInput);
    var headingPrefix = displayName ? esc(displayName) + ' 様だけの' : 'おすすめの';

    var presetsHtml = PRESETS.map(function (p) {
      var activeCls = state.activePresetId === p.id ? ' is-active' : '';
      return (
        '<button type="button" class="rk-preset-btn' +
        activeCls +
        '" data-rk-action="preset" data-preset="' +
        esc(p.id) +
        '">' +
        '<span>' +
        esc(p.shortLabel || p.label) +
        '</span>' +
        '<span class="rk-preset-sub">' +
        esc(p.desc) +
        '</span>' +
        '</button>'
      );
    }).join('');

    var areasHtml = AREA_OPTIONS.map(function (opt) {
      var sel = state.selectedAreas.indexOf(opt.id) !== -1;
      return (
        '<button type="button" class="rk-chip' +
        (sel ? ' is-selected' : '') +
        '" data-rk-action="toggle-area" data-id="' +
        esc(opt.id) +
        '" aria-pressed="' +
        (sel ? 'true' : 'false') +
        '"><span class="rk-chip-check">' +
        ICON_CHECK_SM +
        '</span><span class="rk-chip-text">' +
        esc(opt.chipLabel || opt.label) +
        '</span></button>'
      );
    }).join('');

    var habitsHtml = HABIT_OPTIONS.map(function (opt) {
      var sel = state.selectedHabits.indexOf(opt.id) !== -1;
      return (
        '<button type="button" class="rk-chip' +
        (sel ? ' is-selected' : '') +
        '" data-rk-action="toggle-habit" data-id="' +
        esc(opt.id) +
        '" aria-pressed="' +
        (sel ? 'true' : 'false') +
        '"><span class="rk-chip-check">' +
        ICON_CHECK_SM +
        '</span><span class="rk-chip-text">' +
        esc(opt.chipLabel || opt.label) +
        '</span></button>'
      );
    }).join('');

    var activeClientHint = '';
    if (state.activeClient && normalizeClientName(state.activeClient.name) !== displayName) {
      activeClientHint =
        '<button type="button" class="rk-inline-pill-btn" data-rk-action="fill-active-client">' +
        esc(state.activeClient.name) +
        ' 様を反映</button>';
    }

    var cardsHtml = rec.items
      .map(function (item) {
        var info = item.info;
        var proBadge =
          info.tier === 'pro' ? '<span class="rk-pro-badge">PRO</span>' : '';
        return (
          '<article class="rk-rec-card">' +
          '  <div class="rk-rec-top">' +
          '    <span class="rk-step-pill">' +
          '      <span class="rk-step-pill-num">' +
          esc(item.stepMeta.num || String(item.stepMeta.step)) +
          '</span>' +
          '      <span>' +
          esc(item.stepMeta.shortBadge || item.stepMeta.badge) +
          '</span>' +
          '    </span>' +
          '    ' +
          proBadge +
          '  </div>' +
          '  <div class="rk-rec-body">' +
          '    <button type="button" class="rk-thumb-btn" data-rk-action="preview-motion" data-key="' +
          esc(item.key) +
          '" aria-label="' +
          esc(info.name) +
          'の3D動作を見る">' +
          '      <img src="' +
          esc(info.posterUrl) +
          '" alt="' +
          esc(info.name) +
          '" loading="lazy" />' +
          '      <span class="rk-thumb-play">' +
          ICON_PLAY +
          '</span>' +
          '    </button>' +
          '    <div>' +
          '      <div class="rk-rec-name">' +
          esc(info.name) +
          '</div>' +
          '      <div class="rk-rec-reason">' +
          esc(item.reason) +
          '</div>' +
          (info.talkScript
            ? '<div class="rk-talk-box"><span class="rk-talk-label">そのまま使える説明トーク</span>' +
              esc(info.talkScript) +
              '</div>'
            : '') +
          '    </div>' +
          '  </div>' +
          '</article>'
        );
      })
      .join('');

    var lockHint = !isPro
      ? '<div class="rk-subtitle" style="margin-top:8px;color:var(--gold,#E5C882);">※ ガイド連続説明・QR作成・カルテ保存はPROプランで利用できます</div>'
      : '';

    return (
      '<div class="rk-split-grid">' +
      '  <section class="rk-card">' +
      '    <div class="rk-card-head">' +
      '      <div>' +
      '        <h2 class="rk-title">30秒カウンセリング問診ナビ</h2>' +
      '        <p class="rk-subtitle">気になる部位と日常のクセを選ぶと、説明順の3動作を自動で組み立てます。</p>' +
      '      </div>' +
      (state.selectedAreas.length || state.selectedHabits.length
        ? '<button type="button" class="rk-clear-btn" data-rk-action="clear-counseling">' +
          ICON_RESET +
          '<span>リセット</span></button>'
        : '') +
      '    </div>' +
      '    <div class="rk-name-row">' +
      '      <label class="rk-field-label" for="rk-client-name-input">お客様のお名前（任意）</label>' +
      activeClientHint +
      '    </div>' +
      '    <input id="rk-client-name-input" class="rk-input" type="text" placeholder="例：佐藤 美咲 様" value="' +
      esc(state.clientNameInput) +
      '" autocomplete="off" />' +
      '    <div class="rk-step-heading"><span class="rk-step-title">お試しプリセット</span><span class="rk-step-hint">1タップ反映</span></div>' +
      '    <div class="rk-presets">' +
      presetsHtml +
      '</div>' +
      '    <div class="rk-step-heading"><span class="rk-step-title"><span class="rk-step-num">01</span>気になる場所</span><span class="rk-step-hint">複数選択OK</span></div>' +
      '    <div class="rk-chip-grid">' +
      areasHtml +
      '</div>' +
      '    <div class="rk-step-heading"><span class="rk-step-title"><span class="rk-step-num">02</span>日常のクセ・動き</span><span class="rk-step-hint">複数選択OK</span></div>' +
      '    <div class="rk-chip-grid rk-chip-grid--habits">' +
      habitsHtml +
      '</div>' +
      '  </section>' +
      '  <section class="rk-card">' +
      '    <div class="rk-card-head">' +
      '      <div>' +
      '        <h2 class="rk-title">' +
      headingPrefix +
      '体のクセ3選（説明の順番）</h2>' +
      '        <p class="rk-subtitle">' +
      (rec.isDefault
        ? '上のチップを選ぶと全30動作から自動で最適化されます。'
        : '土台 → 連動 → 負担集中の流れで、納得感高く説明できる3動作を選びました。') +
      '</p>' +
      '      </div>' +
      '    </div>' +
      '    <div class="rk-chain-banner">' +
      '      <div class="rk-chain-kicker">筋膜つながりストーリー</div>' +
      '      <div class="rk-chain-flow">' +
      esc(rec.chainLabel) +
      '</div>' +
      '    </div>' +
      '    <div class="rk-rec-list">' +
      cardsHtml +
      '</div>' +
      '    <div class="rk-actions-stack">' +
      '      <button type="button" class="rk-btn rk-btn-primary" data-rk-action="start-guided">' +
      ICON_PLAY +
      '        <span>この3動作で説明スタート（1/3 → 3/3）</span>' +
      '      </button>' +
      '      <div class="rk-actions-row">' +
      '        <button type="button" class="rk-btn rk-btn-forest" data-rk-action="open-qr-rec">' +
      ICON_QR +
      '<span>QR説明書を作成</span></button>' +
      '        <button type="button" class="rk-btn" data-rk-action="save-rec-karte">' +
      ICON_BOOKMARK +
      '<span>カルテに保存</span></button>' +
      '      </div>' +
      '    </div>' +
      lockHint +
      '  </section>' +
      '</div>'
    );
  }

  function renderMetricsBlock(posture) {
    if (!posture) return '';
    var b = posture.beforeMetrics || {};
    var a = posture.afterMetrics || {};
    var rows = [
      { label: a.primaryLabel || b.primaryLabel, bv: b.primaryVal, av: a.primaryVal },
      { label: a.secondaryLabel || b.secondaryLabel, bv: b.secondaryVal, av: a.secondaryVal },
      { label: a.tertiaryLabel || b.tertiaryLabel, bv: b.tertiaryVal, av: a.tertiaryVal },
    ].filter(function (r) {
      return r.label || r.bv || r.av;
    });
    if (!rows.length) return '';

    return (
      '<div class="rk-metrics-table">' +
      rows
        .map(function (r) {
          var valText =
            r.bv && r.av
              ? esc(r.bv) + ' → ' + esc(r.av)
              : esc(r.av || r.bv || '-');
          return (
            '<div class="rk-metric-row">' +
            '<span>' +
            esc(r.label || '角度指標') +
            '</span>' +
            '<span class="rk-metric-vals">' +
            valText +
            '</span>' +
            '</div>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function renderClientDetail(client) {
    if (!client) {
      return (
        '<section class="rk-card rk-empty">' +
        '一覧からお客様を選ぶと、これまでの姿勢変化・説明した3動作・メモをひと目で確認できます。' +
        '</section>'
      );
    }

    var hl = getPostureSummaryHighlight(client);
    var highlightHtml = '';
    if (hl) {
      if (hl.mode === 'compare') {
        highlightHtml =
          '<div class="rk-highlight-box">' +
          '  <div class="rk-chain-kicker">前回 vs 今回の変化ハイライト（' +
          esc(hl.label) +
          '）</div>' +
          '  <div class="rk-hl-grid">' +
          '    <div class="rk-hl-col">' +
          '      <div class="rk-hl-col-label">前回（' +
          esc(normalizeIsoDate(hl.prevDate)) +
          '）</div>' +
          '      <div class="rk-hl-val">' +
          esc(hl.prevBeforeVal) +
          ' → ' +
          esc(hl.prevAfterVal) +
          '</div>' +
          '    </div>' +
          '    <div class="rk-hl-col">' +
          '      <div class="rk-hl-col-label">今回（' +
          esc(normalizeIsoDate(hl.latestDate)) +
          '）</div>' +
          '      <div class="rk-hl-val">' +
          esc(hl.latestBeforeVal) +
          ' → ' +
          esc(hl.latestAfterVal) +
          '</div>' +
          '    </div>' +
          '  </div>' +
          '  <div class="rk-hl-footer">' +
          (hl.totalDeltaText
            ? '<span class="rk-hl-delta">トータル変化 ' + esc(hl.totalDeltaText) + '</span>'
            : '') +
          (hl.arrivalDeltaText
            ? '<span class="rk-hl-subdelta">来院時の定着差 ' + esc(hl.arrivalDeltaText) + '</span>'
            : '') +
          '  </div>' +
          '</div>';
      } else {
        highlightHtml =
          '<div class="rk-highlight-box">' +
          '  <div class="rk-chain-kicker">最新チェックの変化（' +
          esc(hl.label) +
          ' / ' +
          esc(normalizeIsoDate(hl.latestDate)) +
          '）</div>' +
          '  <div class="rk-hl-val" style="margin-top:4px;">ケア前 ' +
          esc(hl.latestBeforeVal) +
          ' → ケア後 ' +
          esc(hl.latestAfterVal) +
          '</div>' +
          (hl.sessionDeltaText
            ? '<div class="rk-hl-footer"><span class="rk-hl-delta">前後の変化 ' + esc(hl.sessionDeltaText) + '</span></div>'
            : '') +
          '</div>';
      }
    }

    var editMemoFormHtml = state.showEditMemoForm
      ? '<form class="rk-form-box" data-rk-form="edit-memo">' +
        '  <div><label class="rk-field-label" for="rk-edit-name">お名前</label>' +
        '    <input id="rk-edit-name" class="rk-input" name="name" type="text" required value="' +
        esc(client.name) +
        '" /></div>' +
        '  <div><label class="rk-field-label" for="rk-edit-tags">タグ（読点・スペース区切り）</label>' +
        '    <input id="rk-edit-tags" class="rk-input" name="tags" type="text" value="' +
        esc((client.tags || []).join('、')) +
        '" /></div>' +
        '  <div><label class="rk-field-label" for="rk-edit-memo">基本メモ</label>' +
        '    <textarea id="rk-edit-memo" class="rk-textarea" name="memo">' +
        esc(client.memo || '') +
        '</textarea></div>' +
        '  <div class="rk-actions-row">' +
        '    <button type="submit" class="rk-btn rk-btn-primary rk-btn-sm">更新を保存</button>' +
        '    <button type="button" class="rk-btn rk-btn-sm" data-rk-action="toggle-edit-memo">キャンセル</button>' +
        '  </div>' +
        '</form>'
      : '';

    var addVisitFormHtml = '';
    if (state.showAddVisitForm) {
      var order = getScenarioOrder();
      var motionPickers = order
        .map(function (k) {
          var info = getScenarioInfo(k);
          var picked = state.visitDraftMotions.indexOf(k) !== -1;
          return (
            '<button type="button" class="rk-chip rk-chip--picker' +
            (picked ? ' is-selected' : '') +
            '" data-rk-action="toggle-draft-motion" data-key="' +
            esc(k) +
            '"><span class="rk-chip-check">' +
            ICON_CHECK_SM +
            '</span><span class="rk-chip-text">' +
            esc(info.name) +
            '</span></button>'
          );
        })
        .join('');

      addVisitFormHtml =
        '<form class="rk-form-box" data-rk-form="add-visit">' +
        '  <div class="rk-step-title">新しい来店メモを追加</div>' +
        '  <div><label class="rk-field-label" for="rk-visit-date">日付</label>' +
        '    <input id="rk-visit-date" class="rk-input" name="date" type="date" value="' +
        esc(fmtDate(new Date())) +
        '" /></div>' +
        '  <div><label class="rk-field-label">関連する3D動作（最大3つ）</label>' +
        '    <div class="rk-chip-grid" style="max-height:164px;overflow-y:auto;padding:2px 0;">' +
        motionPickers +
        '</div></div>' +
        '  <div><label class="rk-field-label" for="rk-visit-note">担当メモ・宿題</label>' +
        '    <textarea id="rk-visit-note" class="rk-textarea" name="note" placeholder="例：鎖骨下をゆるめると首の前傾がすっきり。次回は肋骨の動きを確認。"></textarea></div>' +
        '  <div class="rk-actions-row">' +
        '    <button type="submit" class="rk-btn rk-btn-primary rk-btn-sm">来店記録を保存</button>' +
        '    <button type="button" class="rk-btn rk-btn-sm" data-rk-action="toggle-add-visit">閉じる</button>' +
        '  </div>' +
        '</form>';
    }

    var visits = sortVisitsDesc(client.visits || []);
    var typeLabelMap = {
      posture: '姿勢チェック',
      counseling: 'カウンセリング提案',
      motion: '動作メモ',
    };

    var visitsHtml = visits.length
      ? visits
          .map(function (v) {
            var normVisitDate = v.date ? normalizeIsoDate(v.date) : '-';
            var motionChips = (v.motions || [])
              .map(function (mk) {
                var info = getScenarioInfo(mk);
                return (
                  '<button type="button" class="rk-motion-chip" data-rk-action="jump-motion" data-key="' +
                  esc(mk) +
                  '">' +
                  ICON_PLAY +
                  '<span>' +
                  esc(info.name) +
                  '</span>' +
                  (info.tier === 'pro'
                    ? '<span class="rk-pro-badge" style="font-size:9px;padding:1px 6px;">PRO</span>'
                    : '') +
                  '</button>'
                );
              })
              .join('');

            var bThumb =
              v.posture &&
              (v.posture.beforeThumb ||
                (client.isSample && v.id === 'vis_sample_2' ? SAMPLE_BEFORE_THUMB : ''));
            var aThumb =
              v.posture &&
              (v.posture.afterThumb ||
                (client.isSample && v.id === 'vis_sample_2' ? SAMPLE_AFTER_THUMB : ''));

            var photosHtml = '';
            if (bThumb || aThumb) {
              photosHtml =
                '<div class="rk-photo-pair">' +
                (bThumb
                  ? '<button type="button" class="rk-photo-box" data-rk-action="open-lightbox" data-src="' +
                    esc(bThumb) +
                    '" data-cap="' +
                    esc(normVisitDate + ' ケア前') +
                    '"><img src="' +
                    esc(bThumb) +
                    '" alt="ケア前" loading="lazy" /><div class="rk-photo-cap"><span>ケア前</span>' +
                    ICON_EXPAND +
                    '</div></button>'
                  : '') +
                (aThumb
                  ? '<button type="button" class="rk-photo-box" data-rk-action="open-lightbox" data-src="' +
                    esc(aThumb) +
                    '" data-cap="' +
                    esc(normVisitDate + ' ケア後') +
                    '"><img src="' +
                    esc(aThumb) +
                    '" alt="ケア後" loading="lazy" /><div class="rk-photo-cap rk-photo-cap-after"><span>ケア後</span>' +
                    ICON_EXPAND +
                    '</div></button>'
                  : '') +
                '</div>';
            }

            return (
              '<article class="rk-visit-card">' +
              '  <div class="rk-visit-head">' +
              '    <div style="display:flex;align-items:center;gap:7px;">' +
              '      <span class="rk-visit-date">' +
              esc(normVisitDate) +
              '</span>' +
              '      <span class="rk-visit-type">' +
              esc(typeLabelMap[v.type] || '来店記録') +
              '</span>' +
              '    </div>' +
              '    <button type="button" class="rk-clear-btn" data-rk-action="delete-visit" data-visit-id="' +
              esc(v.id) +
              '">削除</button>' +
              '  </div>' +
              (motionChips ? '<div class="rk-motion-chips">' + motionChips + '</div>' : '') +
              photosHtml +
              renderMetricsBlock(v.posture) +
              (v.note ? '<div class="rk-note-text">' + esc(v.note) + '</div>' : '') +
              '</article>'
            );
          })
          .join('')
      : '<div class="rk-empty">まだ来店記録がありません。「新しい来店メモ」または「姿勢チェック」から記録できます。</div>';

    var deleteControl =
      state.confirmDeleteClientId === client.id
        ? '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="rk-btn rk-btn-danger rk-btn-sm" data-rk-action="confirm-delete-client" data-id="' +
          esc(client.id) +
          '">本当に削除</button>' +
          '<button type="button" class="rk-btn rk-btn-sm" data-rk-action="cancel-delete-client">やめる</button>' +
          '</div>'
        : '<button type="button" class="rk-clear-btn" data-rk-action="ask-delete-client" data-id="' +
          esc(client.id) +
          '">削除</button>';

    return (
      '<section class="rk-card">' +
      '  <div class="rk-mobile-only" style="margin-bottom:10px;">' +
      '    <button type="button" class="rk-clear-btn" data-rk-action="back-to-list">' +
      ICON_ARROW_LEFT +
      '<span>お客様一覧へ戻る</span></button>' +
      '  </div>' +
      '  <div class="rk-card-head">' +
      '    <div>' +
      '      <div class="rk-client-name">' +
      '        <span>' +
      esc(client.name) +
      ' 様</span>' +
      (client.isSample ? '<span class="rk-pill-sample">サンプル</span>' : '') +
      '        <span class="rk-pill-selected">選択中</span>' +
      '      </div>' +
      (client.kana
        ? '<div class="rk-subtitle" style="margin-top:2px;">' + esc(client.kana) + '</div>'
        : '') +
      '    </div>' +
      '    <div style="display:flex;gap:6px;align-items:center;">' +
      '      <button type="button" class="rk-clear-btn" data-rk-action="toggle-edit-memo">編集</button>' +
      deleteControl +
      '    </div>' +
      '  </div>' +
      (client.memo ? '<div class="rk-note-text" style="margin-bottom:8px;">' + esc(client.memo) + '</div>' : '') +
      (client.tags && client.tags.length
        ? '<div class="rk-tags-row">' +
          client.tags
            .map(function (t) {
              return '<span class="rk-tag">' + esc(t) + '</span>';
            })
            .join('') +
          '</div>'
        : '') +
      editMemoFormHtml +
      highlightHtml +
      '  <div class="rk-actions-stack" style="margin:12px 0;">' +
      '    <button type="button" class="rk-btn rk-btn-primary" data-rk-action="open-posture-client">' +
      ICON_CAMERA +
      '<span>このお客様で姿勢チェック</span></button>' +
      '    <div class="rk-actions-row">' +
      '      <button type="button" class="rk-btn rk-btn-forest rk-btn-sm" data-rk-action="open-qr-client">' +
      ICON_QR +
      '<span>QR説明書を作成</span></button>' +
      '      <button type="button" class="rk-btn rk-btn-sm" data-rk-action="toggle-add-visit">' +
      ICON_PLUS +
      '<span>新しい来店メモ</span></button>' +
      '    </div>' +
      '  </div>' +
      addVisitFormHtml +
      '  <div class="rk-step-heading"><span class="rk-step-title">来店タイムライン（新しい順）</span><span class="rk-step-hint">' +
      visits.length +
      '件</span></div>' +
      visitsHtml +
      '  <div class="rk-footnote">※ お客様カルテはこの端末内だけに保存（外部サーバー送信ゼロ）</div>' +
      '</section>'
    );
  }

  function renderClientsView() {
    var q = state.searchQuery.trim().toLowerCase();
    var filtered = state.clients.filter(function (c) {
      if (!q) return true;
      var hay = [c.name, c.kana, c.memo, (c.tags || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    var selectedClient =
      state.clients.find(function (c) {
        return c.id === state.selectedClientId;
      }) || null;

    var newClientFormHtml = state.showNewClientForm
      ? '<form class="rk-form-box" data-rk-form="new-client">' +
        '  <div class="rk-step-title">新規お客様を登録</div>' +
        '  <div><label class="rk-field-label" for="rk-new-name">お名前（必須）</label>' +
        '    <input id="rk-new-name" class="rk-input" name="name" type="text" required placeholder="例：佐藤 美咲" /></div>' +
        '  <div><label class="rk-field-label" for="rk-new-kana">よみがな（任意）</label>' +
        '    <input id="rk-new-kana" class="rk-input" name="kana" type="text" placeholder="例：さとう みさき" /></div>' +
        '  <div><label class="rk-field-label" for="rk-new-tags">気になる部位・クセ（任意）</label>' +
        '    <input id="rk-new-tags" class="rk-input" name="tags" type="text" placeholder="例：首・肩、デスクワーク" /></div>' +
        '  <div><label class="rk-field-label" for="rk-new-memo">ひとことメモ（任意）</label>' +
        '    <textarea id="rk-new-memo" class="rk-textarea" name="memo" placeholder="初回時の様子や生活リズムなど"></textarea></div>' +
        '  <div class="rk-actions-row">' +
        '    <button type="submit" class="rk-btn rk-btn-primary rk-btn-sm">登録する</button>' +
        '    <button type="button" class="rk-btn rk-btn-sm" data-rk-action="toggle-new-client">キャンセル</button>' +
        '  </div>' +
        '</form>'
      : '';

    var listHtml = filtered.length
      ? '<div class="rk-client-list">' +
        filtered
          .map(function (c) {
            var isSelected = selectedClient && selectedClient.id === c.id;
            var isActive = state.activeClient && state.activeClient.id === c.id;
            var visitCount = (c.visits || []).length;
            var latestDate =
              visitCount > 0 ? sortVisitsDesc(c.visits)[0].date : c.updatedAt || c.createdAt;
            var hl = getPostureSummaryHighlight(c);
            var hasPhotos = (c.visits || []).some(function (v) {
              return (
                v &&
                v.posture &&
                (v.posture.beforeThumb ||
                  v.posture.afterThumb ||
                  (c.isSample && v.id === 'vis_sample_2'))
              );
            });
            var angleSummary = hl
              ? '<div class="rk-client-stat-row">' +
                '<div class="rk-angle-mini">' +
                esc(hl.label) +
                ' ' +
                esc(hl.latestBeforeVal) +
                ' → ' +
                esc(hl.latestAfterVal) +
                (hl.sessionDeltaText ? ' (' + esc(hl.sessionDeltaText) + ')' : '') +
                '</div>' +
                (hasPhotos
                  ? '<span class="rk-photo-indicator">' + ICON_CAMERA + '<span>比較写真</span></span>'
                  : '') +
                '</div>'
              : '';

            return (
              '<button type="button" class="rk-client-item' +
              (isSelected ? ' is-active' : '') +
              '" data-rk-action="select-client" data-id="' +
              esc(c.id) +
              '">' +
              '  <div class="rk-client-row">' +
              '    <span class="rk-client-name">' +
              '      <span>' +
              esc(c.name) +
              ' 様</span>' +
              (c.isSample ? '<span class="rk-pill-sample">サンプル</span>' : '') +
              (isActive ? '<span class="rk-pill-selected">選択中</span>' : '') +
              '    </span>' +
              '    <span class="rk-client-open"><span>開く</span>' +
              ICON_CHEVRON_RIGHT +
              '</span>' +
              '  </div>' +
              '  <div class="rk-client-meta">来店 ' +
              visitCount +
              '回 ・ 最終 ' +
              esc(latestDate ? normalizeIsoDate(latestDate) : '-') +
              '</div>' +
              angleSummary +
              (c.tags && c.tags.length
                ? '<div class="rk-tags-row">' +
                  c.tags
                    .slice(0, 3)
                    .map(function (t) {
                      return '<span class="rk-tag">' + esc(t) + '</span>';
                    })
                    .join('') +
                  '</div>'
                : '') +
              '</button>'
            );
          })
          .join('') +
        '</div>'
      : '<div class="rk-empty">該当するお客様が見つかりませんでした。</div>';

    var privacyBadgeHtml =
      '<div class="rk-privacy-badge">' +
      ICON_SHIELD +
      '  <span>お客様カルテはこの端末内だけに保存（外部サーバー送信ゼロ）</span>' +
      '</div>';

    var listPaneHtml =
      '<section class="rk-card">' +
      privacyBadgeHtml +
      '  <div class="rk-toolbar">' +
      '    <div class="rk-search-wrap">' +
      ICON_SEARCH +
      '      <input id="rk-client-search" class="rk-input" type="search" placeholder="お名前・メモ・タグで検索..." value="' +
      esc(state.searchQuery) +
      '" />' +
      '    </div>' +
      '    <div class="rk-toolbar-btns">' +
      '      <button type="button" class="rk-btn rk-btn-forest rk-btn-sm" data-rk-action="toggle-new-client">' +
      ICON_PLUS +
      '<span>新規お客様</span></button>' +
      '      <button type="button" class="rk-btn rk-btn-sm" data-rk-action="export-backup">' +
      ICON_DOWNLOAD +
      '<span>JSON保存</span></button>' +
      '      <button type="button" class="rk-btn rk-btn-sm" data-rk-action="trigger-import">' +
      ICON_UPLOAD +
      '<span>復元</span></button>' +
      '    </div>' +
      '    <input id="rk-import-file" type="file" accept="application/json,.json" style="display:none;" />' +
      '  </div>' +
      newClientFormHtml +
      listHtml +
      '</section>';

    // モバイルでは詳細選択時に詳細だけを表示（戻るボタンで一覧へ）
    var isDesktop = typeof global.innerWidth === 'number' && global.innerWidth >= 820;
    if (!isDesktop && selectedClient) {
      return renderClientDetail(selectedClient);
    }

    return (
      '<div class="rk-clients-split">' +
      listPaneHtml +
      (isDesktop ? renderClientDetail(selectedClient) : '') +
      '</div>'
    );
  }

  function renderToast() {
    if (typeof document === 'undefined') return;
    removeToastNodes();
    if (!state.toastText) return;

    var host = document.body || state.container;
    if (!host) return;

    var toastEl = document.createElement('div');
    toastEl.className = 'rk-toast';
    toastEl.setAttribute('role', 'status');
    toastEl.setAttribute('aria-live', 'polite');
    toastEl.innerHTML =
      '<span class="rk-toast-dot" aria-hidden="true"></span>' +
      '<span class="rk-toast-msg">' +
      esc(state.toastText) +
      '</span>' +
      (state.toastActionLabel
        ? '<button type="button" class="rk-toast-btn" data-rk-action="toast-cta">' +
          esc(state.toastActionLabel) +
          '</button>'
        : '') +
      '<button type="button" class="rk-toast-close" data-rk-action="toast-close" aria-label="通知を閉じる">' +
      ICON_CLOSE +
      '</button>';

    var ctaBtn = toastEl.querySelector('[data-rk-action="toast-cta"]');
    if (ctaBtn) {
      ctaBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var fn = state.toastActionFn;
        dismissToast();
        if (typeof fn === 'function') fn();
      });
    }
    var closeBtn = toastEl.querySelector('[data-rk-action="toast-close"]');
    if (closeBtn) {
      closeBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        dismissToast();
      });
    }

    host.appendChild(toastEl);
  }

  function renderLightbox() {
    if (!state.lightboxImgUrl) return '';
    return (
      '<div class="rk-lightbox" data-rk-action="close-lightbox">' +
      '  <img src="' +
      esc(state.lightboxImgUrl) +
      '" alt="' +
      esc(state.lightboxCaption) +
      '" />' +
      '  <div class="rk-lightbox-cap">' +
      esc(state.lightboxCaption) +
      '</div>' +
      '  <button type="button" class="rk-btn rk-btn-sm" data-rk-action="close-lightbox">' +
      ICON_CLOSE +
      '<span>閉じる</span></button>' +
      '</div>'
    );
  }

  function renderAll() {
    if (!state.container) return;
    var focusEl = document.activeElement;
    var focusId = focusEl && focusEl.id ? focusEl.id : null;
    var selStart = focusEl && typeof focusEl.selectionStart === 'number' ? focusEl.selectionStart : null;

    var html =
      '<div class="rk-root">' +
      '  <nav class="rk-subtabs" aria-label="カウンセリングとカルテ切替">' +
      '    <button type="button" class="rk-subtab' +
      (state.subTab === 'counseling' ? ' is-active' : '') +
      '" data-rk-action="subtab" data-tab="counseling">' +
      ICON_CLIPBOARD +
      '<span>30秒カウンセリング</span></button>' +
      '    <button type="button" class="rk-subtab' +
      (state.subTab === 'clients' ? ' is-active' : '') +
      '" data-rk-action="subtab" data-tab="clients">' +
      ICON_USERS +
      '      <span>お客様カルテ履歴</span>' +
      '      <span class="rk-count-badge">' +
      state.clients.length +
      '</span>' +
      '    </button>' +
      '  </nav>' +
      (state.subTab === 'counseling' ? renderCounselingView() : renderClientsView()) +
      renderLightbox() +
      '</div>';

    state.container.innerHTML = html;
    renderToast();

    if (focusId) {
      var restored = state.container.querySelector('#' + focusId);
      if (restored) {
        restored.focus();
        if (selStart !== null && typeof restored.setSelectionRange === 'function') {
          try {
            restored.setSelectionRange(selStart, selStart);
          } catch (_e) {
            // type="search" 等で無視
          }
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     9. イベントハンドラ（イベント委譲でメモリリークゼロ）
     ------------------------------------------------------------------------ */
  function bindEvents(container) {
    if (container.__rkBound) return;
    container.__rkBound = true;

    container.addEventListener('click', function (evt) {
      var target = evt.target.closest('[data-rk-action]');
      if (!target) return;
      var action = target.getAttribute('data-rk-action');
      handleAction(action, target);
    });

    container.addEventListener('input', function (evt) {
      var t = evt.target;
      if (!t) return;
      if (t.id === 'rk-client-name-input') {
        state.clientNameInput = t.value;
        // 見出しだけ軽量更新（フォーカス維持）
        var heading = state.container.querySelector('.rk-split-grid section:nth-child(2) .rk-title');
        if (heading) {
          var dn = normalizeClientName(state.clientNameInput);
          heading.textContent = (dn ? dn + ' 様だけの' : 'おすすめの') + '体のクセ3選（説明の順番）';
        }
      } else if (t.id === 'rk-client-search') {
        state.searchQuery = t.value;
        renderAll();
      }
    });

    container.addEventListener('change', function (evt) {
      var t = evt.target;
      if (t && t.id === 'rk-import-file' && t.files && t.files[0]) {
        handleImportBackupFile(t.files[0]);
        t.value = '';
      }
    });

    container.addEventListener('submit', function (evt) {
      var form = evt.target;
      if (!form || !form.getAttribute) return;
      var formType = form.getAttribute('data-rk-form');
      if (!formType) return;
      evt.preventDefault();
      handleFormSubmit(formType, form);
    });
  }

  function handleAction(action, el) {
    var b = getBridge();

    if (action === 'subtab') {
      var nextTab = el.getAttribute('data-tab');
      if (nextTab === 'counseling' || nextTab === 'clients') {
        state.subTab = nextTab;
        renderAll();
      }
      return;
    }

    if (action === 'toast-cta') {
      if (typeof state.toastActionFn === 'function') {
        var fn = state.toastActionFn;
        dismissToast();
        fn();
      }
      return;
    }

    if (action === 'toast-close') {
      dismissToast();
      return;
    }

    if (action === 'preset') {
      applyPresetInternal(el.getAttribute('data-preset'));
      return;
    }

    if (action === 'toggle-area') {
      var aId = el.getAttribute('data-id');
      var aIdx = state.selectedAreas.indexOf(aId);
      if (aIdx >= 0) state.selectedAreas.splice(aIdx, 1);
      else state.selectedAreas.push(aId);
      state.activePresetId = null;
      renderAll();
      return;
    }

    if (action === 'toggle-habit') {
      var hId = el.getAttribute('data-id');
      var hIdx = state.selectedHabits.indexOf(hId);
      if (hIdx >= 0) state.selectedHabits.splice(hIdx, 1);
      else state.selectedHabits.push(hId);
      state.activePresetId = null;
      renderAll();
      return;
    }

    if (action === 'clear-counseling') {
      state.selectedAreas = [];
      state.selectedHabits = [];
      state.activePresetId = null;
      renderAll();
      return;
    }

    if (action === 'fill-active-client') {
      if (state.activeClient) {
        state.clientNameInput = normalizeClientName(state.activeClient.name);
        renderAll();
      }
      return;
    }

    if (action === 'preview-motion' || action === 'jump-motion') {
      var mKey = el.getAttribute('data-key');
      var info = getScenarioInfo(mKey);
      if (info.tier === 'pro' && !requirePro('pro_motion')) return;
      if (typeof b.selectScenarioAndShowDemo === 'function') {
        b.selectScenarioAndShowDemo(mKey);
      }
      if (typeof b.setViewTab === 'function') {
        b.setViewTab('demo');
      }
      return;
    }

    if (action === 'start-guided') {
      if (!requirePro('pro_counseling')) return;
      var rec = state.lastRecommendation || computeRecommendation(state.selectedAreas, state.selectedHabits);
      if (!rec || !rec.keys.length) return;
      var cName = normalizeClientName(state.clientNameInput) || (state.activeClient ? state.activeClient.name : '');
      if (typeof b.onGuidedCounselingChange === 'function') {
        b.onGuidedCounselingChange({
          clientName: cName,
          keys: rec.keys.slice(0, 3),
          reasons: rec.reasons.slice(0, 3),
          chainLabel: rec.chainLabel,
          index: 0,
        });
      }
      if (typeof b.selectScenarioAndShowDemo === 'function') {
        b.selectScenarioAndShowDemo(rec.keys[0]);
      }
      if (typeof b.setViewTab === 'function') {
        b.setViewTab('demo');
      }
      return;
    }

    if (action === 'open-qr-rec') {
      if (!requirePro('pro_counseling')) return;
      var recQr = state.lastRecommendation || computeRecommendation(state.selectedAreas, state.selectedHabits);
      var nameForQr = normalizeClientName(state.clientNameInput) || (state.activeClient ? state.activeClient.name : '');
      if (typeof b.openQrWithMotions === 'function') {
        b.openQrWithMotions(recQr.keys.slice(0, 3), nameForQr);
      }
      return;
    }

    if (action === 'save-rec-karte') {
      if (!requirePro('pro_counseling')) return;
      saveCurrentRecommendationToKarte();
      return;
    }

    if (action === 'select-client') {
      var cid = el.getAttribute('data-id');
      var found = state.clients.find(function (c) {
        return c.id === cid;
      });
      if (found) {
        state.selectedClientId = found.id;
        state.confirmDeleteClientId = null;
        state.showEditMemoForm = false;
        state.showAddVisitForm = false;
        syncActiveClient(found);
        renderAll();
      }
      return;
    }

    if (action === 'back-to-list') {
      state.selectedClientId = null;
      state.confirmDeleteClientId = null;
      renderAll();
      return;
    }

    if (action === 'toggle-new-client') {
      if (!state.showNewClientForm && !requirePro('pro_karte')) return;
      state.showNewClientForm = !state.showNewClientForm;
      renderAll();
      return;
    }

    if (action === 'toggle-edit-memo') {
      if (!state.showEditMemoForm && !requirePro('pro_karte')) return;
      state.showEditMemoForm = !state.showEditMemoForm;
      renderAll();
      return;
    }

    if (action === 'toggle-add-visit') {
      if (!state.showAddVisitForm && !requirePro('pro_karte')) return;
      state.showAddVisitForm = !state.showAddVisitForm;
      if (state.showAddVisitForm) {
        var cur = state.clients.find(function (c) {
          return c.id === state.selectedClientId;
        });
        state.visitDraftMotions = getClientLatestMotions(cur).slice(0, 3);
      }
      renderAll();
      return;
    }

    if (action === 'toggle-draft-motion') {
      var dk = el.getAttribute('data-key');
      var idx = state.visitDraftMotions.indexOf(dk);
      if (idx >= 0) {
        state.visitDraftMotions.splice(idx, 1);
      } else {
        if (state.visitDraftMotions.length >= 3) {
          state.visitDraftMotions.shift();
        }
        state.visitDraftMotions.push(dk);
      }
      renderAll();
      return;
    }

    if (action === 'ask-delete-client') {
      if (!requirePro('pro_karte')) return;
      state.confirmDeleteClientId = el.getAttribute('data-id');
      renderAll();
      return;
    }

    if (action === 'cancel-delete-client') {
      state.confirmDeleteClientId = null;
      renderAll();
      return;
    }

    if (action === 'confirm-delete-client') {
      if (!requirePro('pro_karte')) return;
      var delId = el.getAttribute('data-id');
      KarteDB.remove(delId).then(function () {
        return KarteDB.getAll().then(function (all) {
          state.clients = all;
          if (state.selectedClientId === delId) {
            state.selectedClientId = all.length ? all[0].id : null;
          }
          if (state.activeClient && state.activeClient.id === delId) {
            syncActiveClient(null);
          }
          state.confirmDeleteClientId = null;
          renderAll();
          showToast('カルテを削除しました');
        });
      });
      return;
    }

    if (action === 'delete-visit') {
      if (!requirePro('pro_karte')) return;
      var vid = el.getAttribute('data-visit-id');
      var targetCli = state.clients.find(function (c) {
        return c.id === state.selectedClientId;
      });
      if (!targetCli) return;
      var updatedClient = Object.assign({}, targetCli, {
        updatedAt: fmtDate(new Date()),
        visits: (targetCli.visits || []).filter(function (v) {
          return v.id !== vid;
        }),
      });
      KarteDB.put(updatedClient).then(function () {
        return KarteDB.getAll().then(function (all) {
          state.clients = all;
          syncActiveClient(updatedClient);
          renderAll();
          showToast('来店記録を削除しました');
        });
      });
      return;
    }

    if (action === 'open-posture-client') {
      var cliP = state.clients.find(function (c) {
        return c.id === state.selectedClientId;
      });
      if (!cliP) return;
      syncActiveClient(cliP);
      if (global.RootonPosture && typeof global.RootonPosture.openForClient === 'function') {
        global.RootonPosture.openForClient(cliP);
      } else if (typeof b.setViewTab === 'function') {
        b.setViewTab('posture');
      }
      return;
    }

    if (action === 'open-qr-client') {
      if (!requirePro('pro_qr')) return;
      var cliQ = state.clients.find(function (c) {
        return c.id === state.selectedClientId;
      });
      if (!cliQ) return;
      var keys = getClientLatestMotions(cliQ);
      if (typeof b.openQrWithMotions === 'function') {
        b.openQrWithMotions(keys, cliQ.name);
      }
      return;
    }

    if (action === 'export-backup') {
      if (!requirePro('pro_karte')) return;
      exportBackupJson();
      return;
    }

    if (action === 'trigger-import') {
      if (!requirePro('pro_karte')) return;
      var fileInput = state.container && state.container.querySelector('#rk-import-file');
      if (fileInput) fileInput.click();
      return;
    }

    if (action === 'open-lightbox') {
      state.lightboxImgUrl = el.getAttribute('data-src') || '';
      state.lightboxCaption = el.getAttribute('data-cap') || '';
      renderAll();
      return;
    }

    if (action === 'close-lightbox') {
      state.lightboxImgUrl = '';
      state.lightboxCaption = '';
      renderAll();
    }
  }

  function handleFormSubmit(formType, form) {
    if (!requirePro('pro_karte')) return;
    var fd = new FormData(form);
    var today = fmtDate(new Date());

    if (formType === 'new-client') {
      var name = normalizeClientName(fd.get('name'));
      if (!name) return;
      var kana = String(fd.get('kana') || '').trim();
      var tagsStr = String(fd.get('tags') || '').trim();
      var tags = tagsStr
        ? tagsStr
            .split(/[、,，\s　]+/)
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean)
            .slice(0, 6)
        : [];
      var memo = String(fd.get('memo') || '').trim();

      var newCli = {
        id: genId('cli'),
        name: name,
        kana: kana,
        tags: tags,
        memo: memo,
        isSample: false,
        createdAt: today,
        updatedAt: today,
        visits: [],
      };
      KarteDB.put(newCli).then(function (saved) {
        return KarteDB.getAll().then(function (all) {
          state.clients = all;
          state.selectedClientId = saved.id;
          state.showNewClientForm = false;
          syncActiveClient(saved);
          renderAll();
          showToast(saved.name + ' 様のカルテを作成しました');
        });
      });
      return;
    }

    if (formType === 'edit-memo') {
      var cur = state.clients.find(function (c) {
        return c.id === state.selectedClientId;
      });
      if (!cur) return;
      var nextName = normalizeClientName(fd.get('name')) || cur.name;
      var nextTagsStr = String(fd.get('tags') || '').trim();
      var nextTags = nextTagsStr
        ? nextTagsStr
            .split(/[、,，\s　]+/)
            .map(function (s) {
              return s.trim();
            })
            .filter(Boolean)
            .slice(0, 6)
        : [];
      var nextMemo = String(fd.get('memo') || '').trim();

      var edited = Object.assign({}, cur, {
        name: nextName,
        tags: nextTags,
        memo: nextMemo,
        updatedAt: today,
      });
      KarteDB.put(edited).then(function (saved) {
        return KarteDB.getAll().then(function (all) {
          state.clients = all;
          state.showEditMemoForm = false;
          syncActiveClient(saved);
          renderAll();
          showToast('基本情報を更新しました');
        });
      });
      return;
    }

    if (formType === 'add-visit') {
      var target = state.clients.find(function (c) {
        return c.id === state.selectedClientId;
      });
      if (!target) return;
      var visitDate = normalizeIsoDate(fd.get('date') || today);
      var note = String(fd.get('note') || '').trim();
      var visit = {
        id: genId('vis'),
        date: visitDate,
        type: 'motion',
        motions: state.visitDraftMotions.slice(0, 3),
        note: note || '3D動作を使って体の連動を共有しました。',
      };
      state.showAddVisitForm = false;
      appendVisitToClient(target, visit).then(function () {
        showToast('来店メモを保存しました');
      });
    }
  }

  function saveCurrentRecommendationToKarte() {
    var rec = state.lastRecommendation || computeRecommendation(state.selectedAreas, state.selectedHabits);
    var selectedTags = [];
    state.selectedAreas.forEach(function (id) {
      var o = AREA_OPTIONS.find(function (x) {
        return x.id === id;
      });
      if (o) selectedTags.push(o.shortLabel);
    });
    state.selectedHabits.forEach(function (id) {
      var o = HABIT_OPTIONS.find(function (x) {
        return x.id === id;
      });
      if (o) selectedTags.push(o.shortLabel);
    });

    var clientTarget = normalizeClientName(state.clientNameInput) || (state.activeClient ? state.activeClient.id : '');
    var memoSummary = '【30秒カウンセリング提案】' + rec.chainLabel;
    var noteDetail =
      '筋膜のつながり：' +
      rec.chainLabel +
      '\n' +
      rec.items
        .map(function (it) {
          return it.stepMeta.badge + '：' + it.info.name;
        })
        .join(' / ');

    return ensureClientRecord(clientTarget, selectedTags, memoSummary).then(function (client) {
      // タグを重複なく追加
      var mergedTags = (client.tags || []).slice();
      selectedTags.forEach(function (t) {
        if (mergedTags.indexOf(t) === -1 && mergedTags.length < 6) {
          mergedTags.push(t);
        }
      });
      var enrichedClient = Object.assign({}, client, { tags: mergedTags });

      var visit = {
        id: genId('vis'),
        date: fmtDate(new Date()),
        type: 'counseling',
        motions: rec.keys.slice(0, 3),
        note: noteDetail,
      };
      return appendVisitToClient(enrichedClient, visit).then(function (res) {
        state.subTab = 'clients';
        state.selectedClientId = res.client.id;
        renderAll();
        showToast(res.client.name + ' 様のカルテに保存しました');
        return res;
      });
    });
  }

  function sanitizeImportedThumb(url) {
    if (typeof url !== 'string') return '';
    var trimmed = url.trim();
    if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(trimmed)) return trimmed;
    if (/^\.\/images\/[a-z0-9_.-]+\.(webp|png|jpg|jpeg)(\?v=[a-z0-9_.-]+)?$/i.test(trimmed)) return trimmed;
    return '';
  }

  function handleImportBackupFile(file) {
    if (!requireProKarte()) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(String(reader.result || ''));
        var incoming = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.clients) ? parsed.clients : null;
        if (!incoming) {
          showToast('バックアップJSONの形式を確認してください');
          return;
        }
        var validList = incoming.filter(function (c) {
          return c && typeof c === 'object' && c.id && c.name;
        });
        if (!validList.length) {
          showToast('復元できるお客様データが見つかりませんでした');
          return;
        }

        // 既存データと安全マージ
        Promise.all(
          validList.map(function (cli) {
            var safeVisits = (Array.isArray(cli.visits) ? cli.visits : []).map(function (v) {
              if (!v || typeof v !== 'object') return null;
              var nextV = Object.assign({}, v);
              if (nextV.date) nextV.date = normalizeIsoDate(nextV.date);
              if (nextV.beforeThumb) nextV.beforeThumb = sanitizeImportedThumb(nextV.beforeThumb);
              if (nextV.afterThumb) nextV.afterThumb = sanitizeImportedThumb(nextV.afterThumb);
              return nextV;
            }).filter(Boolean);
            var clean = {
              id: String(cli.id),
              name: String(cli.name),
              kana: String(cli.kana || ''),
              tags: Array.isArray(cli.tags) ? cli.tags : [],
              memo: String(cli.memo || ''),
              isSample: !!cli.isSample,
              createdAt: normalizeIsoDate(cli.createdAt || fmtDate(new Date())),
              updatedAt: normalizeIsoDate(cli.updatedAt || fmtDate(new Date())),
              visits: safeVisits,
            };
            return KarteDB.put(clean);
          })
        ).then(function () {
          return KarteDB.getAll().then(function (all) {
            state.clients = all;
            renderAll();
            showToast(validList.length + '件のお客様カルテを復元しました');
          });
        });
      } catch (_err) {
        showToast('JSONファイルの読み込みに失敗しました');
      }
    };
    reader.readAsText(file);
  }

  function applyPresetInternal(presetId) {
    var key = String(presetId || '').toLowerCase();
    var preset = PRESETS.find(function (p) {
      return p.id === key || (p.aliases && p.aliases.indexOf(key) !== -1);
    });
    if (!preset) preset = PRESETS[0];
    state.selectedAreas = preset.areas.slice();
    state.selectedHabits = preset.habits.slice();
    state.activePresetId = preset.id;
    state.subTab = 'counseling';
    renderAll();
    return state.lastRecommendation;
  }

  /* ------------------------------------------------------------------------
     10. 公開API実装 (window.RootonKarte)
     ------------------------------------------------------------------------ */
  function mount(containerEl, bridge) {
    if (!containerEl) return;
    injectStyles();
    state.container = containerEl;
    state.bridge = bridge || {};
    state.tier = getTier();

    if (typeof state.bridge.getActiveClient === 'function') {
      state.activeClient = state.bridge.getActiveClient() || null;
    }
    if (typeof state.bridge.onTierChange === 'function') {
      state.bridge.onTierChange(function (nextTier) {
        state.tier = nextTier === 'pro' ? 'pro' : 'free';
        renderAll();
      });
    }

    bindEvents(containerEl);

    // 初期描画後、IndexedDBから読み込み完了次第リフレッシュ
    renderAll();
    KarteDB.getAll().then(function (all) {
      state.clients = all;
      if (state.activeClient) {
        var matched = all.find(function (c) {
          return c.id === state.activeClient.id;
        });
        if (matched) state.selectedClientId = matched.id;
      } else if (typeof global.innerWidth === 'number' && global.innerWidth >= 820 && all.length) {
        state.selectedClientId = all[0].id;
      }
      renderAll();
    });
  }

  function openSubTab(subTab) {
    if (subTab === 'counseling' || subTab === 'clients') {
      state.subTab = subTab;
      if (subTab === 'clients') {
        KarteDB.getAll().then(function (all) {
          state.clients = all;
          renderAll();
        });
      } else {
        renderAll();
      }
    }
  }

  function getClients() {
    return KarteDB.getAll().then(function (all) {
      state.clients = all;
      return all;
    });
  }

  function getActiveClient() {
    if (state.bridge && typeof state.bridge.getActiveClient === 'function') {
      return state.bridge.getActiveClient() || state.activeClient;
    }
    return state.activeClient;
  }

  function normalizePostureMetricsFromItems(items, which) {
    if (!Array.isArray(items) || !items.length) return null;
    var pick = function (idx) {
      var it = items[idx];
      if (!it) return { label: '', val: '' };
      var v = which === 'after' ? it.after : it.before;
      return {
        label: it.label || '',
        val: typeof v === 'number' ? v.toFixed(1) + (it.unit || '') : String(v || ''),
      };
    };
    var a = pick(0), b = pick(1), c = pick(2);
    return {
      primaryLabel: a.label,
      primaryVal: a.val,
      secondaryLabel: b.label,
      secondaryVal: b.val,
      tertiaryLabel: c.label,
      tertiaryVal: c.val,
    };
  }

  function savePostureVisit(clientNameOrId, posturePayload) {
    var payload = posturePayload || {};
    var motions = Array.isArray(payload.motions)
      ? payload.motions.filter(Boolean).slice(0, 3)
      : (payload.motionKey ? [String(payload.motionKey)] : []);
    var resolvedMode = (payload.mode === 'front' || payload.viewType === 'front') ? 'front' : 'side';
    var beforeMetrics = payload.beforeMetrics
      || (payload.metrics && payload.metrics.hasBefore !== false ? normalizePostureMetricsFromItems(payload.metrics.items, 'before') : null);
    var afterMetrics = payload.afterMetrics
      || (payload.metrics && payload.metrics.hasAfter !== false ? normalizePostureMetricsFromItems(payload.metrics.items, 'after') : null);
    var resolvedNote = String(payload.note || payload.memo || '').trim();

    return Promise.all([
      compressDataUrlIfNeeded(payload.beforeThumb || ''),
      compressDataUrlIfNeeded(payload.afterThumb || ''),
    ]).then(function (thumbs) {
      return ensureClientRecord(clientNameOrId, ['姿勢チェック'], '').then(function (client) {
        var visit = {
          id: genId('vis'),
          date: payload.date ? normalizeIsoDate(payload.date) : fmtDate(new Date()),
          type: 'posture',
          motions: motions,
          posture: {
            mode: resolvedMode,
            beforeMetrics: beforeMetrics,
            afterMetrics: afterMetrics,
            beforeThumb: thumbs[0] || '',
            afterThumb: thumbs[1] || '',
          },
          note: resolvedNote,
        };
        return appendVisitToClient(client, visit).then(function (res) {
          showToast(res.client.name + ' 様の姿勢チェックをカルテへ保存しました', 'カルテを見る', function () {
            state.subTab = 'clients';
            state.selectedClientId = res.client.id;
            var b = getBridge();
            if (typeof b.setViewTab === 'function') b.setViewTab('karte');
            renderAll();
          });
          return res;
        });
      });
    });
  }

  function saveMotionVisit(clientNameOrId, motionKeys, note) {
    var keys = Array.isArray(motionKeys)
      ? motionKeys.filter(Boolean).slice(0, 3)
      : motionKeys
        ? [String(motionKeys)]
        : [];
    return ensureClientRecord(clientNameOrId, [], '').then(function (client) {
      var visit = {
        id: genId('vis'),
        date: fmtDate(new Date()),
        type: 'motion',
        motions: keys,
        note: String(note || '').trim() || '3D動作を使って体のつながりを確認しました。',
      };
      return appendVisitToClient(client, visit).then(function (res) {
        showToast(res.client.name + ' 様のカルテへ動作を記録しました');
        return res;
      });
    });
  }

  function applyPreset(presetId) {
    return applyPresetInternal(presetId);
  }

  function exportBackupJson() {
    return KarteDB.getAll().then(function (all) {
      state.clients = all;
      var payload = {
        app: 'RootonProKarte',
        version: 1,
        exportedAt: new Date().toISOString(),
        clients: all,
      };
      var jsonStr = JSON.stringify(payload, null, 2);

      if (typeof document !== 'undefined' && typeof Blob !== 'undefined' && global.URL && global.URL.createObjectURL) {
        try {
          var blob = new Blob([jsonStr], { type: 'application/json' });
          var url = global.URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'rooton-karte-backup-' + fmtDate(new Date()) + '.json';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () {
            global.URL.revokeObjectURL(url);
          }, 1500);
          showToast('カルテのJSONバックアップを保存しました');
        } catch (_e) {
          // テスト環境等でダウンロード不可でも文字列は返す
        }
      }
      return jsonStr;
    });
  }

  /* ウィンドウリサイズでPC/モバイル2ペイン切替を自然追従 */
  if (typeof global.addEventListener === 'function') {
    var resizeTimer = null;
    global.addEventListener('resize', function () {
      if (!state.container || state.subTab !== 'clients') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        renderAll();
      }, 180);
    });
  }

  function setActiveClientExternal(clientOrNull) {
    state.activeClient = clientOrNull || null;
    if (!clientOrNull) {
      state.selectedClientId = null;
    } else if (clientOrNull.id) {
      state.selectedClientId = clientOrNull.id;
    }
    if (state.container) renderAll();
  }

  global.RootonKarte = {
    mount: mount,
    openSubTab: openSubTab,
    getClients: getClients,
    getActiveClient: getActiveClient,
    setActiveClient: setActiveClientExternal,
    savePostureVisit: savePostureVisit,
    saveMotionVisit: saveMotionVisit,
    applyPreset: applyPreset,
    exportBackupJson: exportBackupJson,
  };
})(window);
