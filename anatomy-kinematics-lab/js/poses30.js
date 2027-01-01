/**
 * All 30 motions pose presets, camera framing, 177 Z-Anatomy muscle -> 100-muscle solver mapping,
 * Japanese display labels (0 banned words), and Anatomy Trains 3D meridian anchors.
 */

export const CAMERA_BODY_FRONT = { pos: [0.0, 0.55, 10.6], target: [0.0, 0.22, 0.0] };
export const CAMERA_BODY_3Q    = { pos: [4.2, 1.05, 9.6], target: [0.0, 0.22, 0.0] };
export const CAMERA_UPPER_3Q   = { pos: [2.8, 2.05, 4.9], target: [0.0, 1.65, 0.0] };
export const CAMERA_UPPER_BACK = { pos: [-2.6, 2.05, -4.9], target: [0.0, 1.65, 0.0] };
export const CAMERA_SIDE_R     = { pos: [-8.6, 0.75, 1.6], target: [0.0, 0.25, 0.0] };
export const CAMERA_SIDE_L     = { pos: [8.6, 0.75, 1.6], target: [0.0, 0.25, 0.0] };
export const CAMERA_JAW_3Q     = { pos: [-1.42, 2.74, 1.62], target: [0.0, 2.58, 0.02] };
export const CAMERA_LOWER_3Q   = { pos: [3.2, -0.55, 6.2], target: [0.0, -0.85, 0.0] };
export const CAMERA_FOOT_3Q    = { pos: [2.2, -1.65, 3.8], target: [0.0, -2.05, 0.0] };
export const CAMERA_PELVIS_BK  = { pos: [1.8, 0.25, -4.8], target: [0.0, -0.05, 0.0] };

export const MOTIONS_3D = {
  desk: {
    startPose: {},
    peakPose: { headForward: 0.92, headPitch: 0.14, trunkFlex: 0.24, shoulderIn: 0.40 },
    camera: { pos: [2.7, 2.05, 2.6], target: [0.0, 1.65, 0.0] },
    focusPreset: { pos: [1.9, 2.25, 1.8], target: [0.0, 2.05, 0.05] },
    topMeridians: ['SBL', 'SFL'],
  },
  rounded_shoulder: {
    startPose: {},
    peakPose: { shoulderIn: 0.95, trunkFlex: 0.36, headForward: 0.45, armRaiseL: 0.12, armRaiseR: 0.12 },
    camera: CAMERA_UPPER_3Q,
    focusPreset: { pos: [2.0, 1.65, 2.8], target: [0.0, 1.38, 0.0] },
    topMeridians: ['FFL', 'SBL'],
  },
  neck_crick: {
    startPose: {},
    peakPose: { sideBend: -0.22, trunkRotate: -0.28, headPitch: 0.14, shoulderIn: 0.22 },
    camera: { pos: [-1.45, 2.38, 1.95], target: [0.0, 2.05, 0.0] },
    focusPreset: { pos: [-1.15, 2.38, 1.55], target: [0.0, 2.15, 0.0] },
    topMeridians: ['LL', 'SPL'],
  },
  // Redesigned: axial chin tuck + hard jaw clench, shoulders & chest 100% relaxed & stationary!
  jaw_breath: {
    startPose: {},
    peakPose: { chinTuck: 0.95, jawClench: 1.0 },
    camera: CAMERA_JAW_3Q,
    focusPreset: { pos: [-1.05, 2.48, 0.95], target: [0.0, 2.38, 0.04] },
    topMeridians: ['DFL', 'SBL'],
  },
  rib_flare: {
    startPose: {},
    peakPose: { pelvisTilt: -0.58, trunkFlex: -0.45, headForward: 0.22 },
    camera: { pos: [3.3, 1.1, 3.0], target: [0.0, 0.85, 0.0] },
    focusPreset: { pos: [2.8, 1.0, 2.2], target: [0.0, 0.9, 0.0] },
    topMeridians: ['SFL', 'SBL'],
  },
  frozen_shoulder: {
    startPose: {},
    peakPose: { armRaiseR: 1.35, armSpreadR: 0.65, elFlexR: 0.45, sideBend: 0.18 },
    camera: { pos: [-2.8, 1.6, 3.9], target: [-0.2, 1.35, 0.0] },
    focusPreset: { pos: [-2.0, 1.8, 2.6], target: [-0.4, 1.55, 0.0] },
    topMeridians: ['LL', 'BFL'],
  },
  back_hand: {
    startPose: {},
    peakPose: { armRaiseR: -0.55, armSpreadR: -0.35, elFlexR: 1.35, foreYawR: 0.85, shoulderIn: 0.40 },
    camera: { pos: [-2.2, 1.4, -3.8], target: [-0.15, 1.15, 0.0] },
    focusPreset: { pos: [-1.5, 1.35, -2.5], target: [-0.25, 1.1, -0.1] },
    topMeridians: ['BFL', 'FFL'],
  },
  overhead_arch: {
    startPose: {},
    peakPose: { armRaiseL: 2.35, armRaiseR: 2.35, trunkFlex: -0.42, pelvisTilt: -0.50 },
    camera: { pos: [3.6, 1.2, 5.2], target: [0.0, 0.95, 0.0] },
    focusPreset: { pos: [2.8, 1.3, 3.4], target: [0.0, 1.0, 0.0] },
    topMeridians: ['SFL', 'SBL'],
  },
  wrist_forearm: {
    startPose: {},
    peakPose: { armRaiseL: 0.95, armRaiseR: 0.95, elFlexL: 1.25, elFlexR: 1.25, pronateL: 0.88, pronateR: 0.88, wristExtL: -0.62, wristExtR: -0.62 },
    camera: { pos: [2.2, 1.2, 3.1], target: [0.0, 1.0, 0.45] },
    focusPreset: { pos: [1.4, 1.25, 2.0], target: [0.2, 1.0, 0.65] },
    topMeridians: ['SFL', 'SBL'],
  },
  side_sleep: {
    startPose: {},
    peakPose: { lieSide: 0.95, shoulderIn: 0.55, elFlexL: 1.0, kneeBend: 0.45, hipHinge: 0.35 },
    camera: { pos: [2.4, 2.2, 5.2], target: [0.0, 0.25, 0.0] },
    focusPreset: { pos: [1.8, 1.8, 3.2], target: [0.0, 0.55, 0.0] },
    topMeridians: ['LL', 'SPL'],
  },
  swayback: {
    startPose: {},
    peakPose: { pelvisTilt: -0.82, trunkFlex: -0.28, hipShift: 0.0 },
    camera: CAMERA_SIDE_L,
    focusPreset: { pos: [3.6, 0.35, 0.8], target: [0.0, 0.25, 0.0] },
    topMeridians: ['SFL', 'SBL'],
  },
  forward_bend: {
    startPose: {},
    peakPose: { hipHinge: 0.92, trunkFlex: 0.58, headPitch: -0.18, kneeBend: 0.14 },
    camera: { pos: [4.6, 0.8, 2.8], target: [0.0, 0.45, 0.2] },
    focusPreset: { pos: [3.4, 0.85, 1.8], target: [0.0, 0.55, 0.1] },
    topMeridians: ['SBL', 'SFL'],
  },
  heavy_lift: {
    startPose: {},
    peakPose: { hipHinge: 0.88, kneeBend: 0.72, trunkFlex: 0.52, armRaiseL: 0.95, armRaiseR: 0.95, elFlexL: 0.35, elFlexR: 0.35 },
    camera: { pos: [4.5, 0.55, 4.1], target: [0.0, 0.15, 0.1] },
    focusPreset: { pos: [3.1, 0.55, 2.8], target: [0.0, 0.25, 0.0] },
    topMeridians: ['SBL', 'DFL'],
  },
  supine_gap: {
    startPose: {},
    peakPose: { prone: 0.0, pelvisTilt: -0.88, trunkFlex: -0.22 },
    camera: CAMERA_SIDE_L,
    focusPreset: { pos: [3.2, 0.25, 0.8], target: [0.0, 0.2, 0.0] },
    topMeridians: ['DFL', 'SBL'],
  },
  side_carry: {
    startPose: {},
    peakPose: { sideBend: -0.62, hipShift: 0.52, armRaiseR: 0.32, elFlexR: 1.25, shoulderIn: 0.25 },
    camera: { pos: [0.2, 0.75, 6.6], target: [0.0, 0.45, 0.0] },
    focusPreset: { pos: [0.3, 0.7, 3.8], target: [0.0, 0.5, 0.0] },
    topMeridians: ['LL', 'SPL'],
  },
  sofa_slouch: {
    startPose: {},
    peakPose: { sit: 0.85, pelvisTilt: 0.85, trunkFlex: 0.72, headForward: 0.65, headPitch: 0.18, kneeBend: 0.85 },
    camera: { pos: [4.4, 0.75, 3.2], target: [0.0, 0.35, 0.0] },
    focusPreset: { pos: [3.1, 0.75, 2.2], target: [0.0, 0.45, 0.0] },
    topMeridians: ['SBL', 'SFL'],
  },
  sitting: {
    startPose: {},
    peakPose: { sit: 0.9, legAdductR: 0.85, legSwingR: 0.45, sideBend: -0.24, trunkRotate: 0.22, pelvisTilt: 0.32 },
    camera: { pos: [-2.6, 0.35, 5.2], target: [0.0, -0.05, 0.0] },
    focusPreset: { pos: [-2.0, 0.15, 3.2], target: [0.0, -0.1, 0.0] },
    topMeridians: ['SPL', 'LL'],
  },
  chair_stand: {
    startPose: { sit: 0.85, hipHinge: 0.48, kneeBend: 0.95, trunkFlex: 0.25 },
    peakPose: { sit: 0.0, hipHinge: 0.12, kneeBend: 0.08, trunkFlex: 0.05 },
    camera: { pos: [4.3, 0.4, 3.6], target: [0.0, 0.05, 0.0] },
    focusPreset: { pos: [3.1, 0.2, 2.4], target: [0.0, -0.15, 0.0] },
    topMeridians: ['SFL', 'SBL'],
  },
  agura_hip: {
    startPose: {},
    peakPose: { floorSit: 0.92, legSpread: 0.75, sideBend: 0.35, trunkFlex: 0.35, pelvisTilt: 0.45 },
    camera: { pos: [2.8, 0.55, 5.0], target: [0.0, -0.45, 0.0] },
    focusPreset: { pos: [2.0, 0.3, 3.2], target: [0.0, -0.45, 0.0] },
    topMeridians: ['LL', 'DFL'],
  },
  sciatica: {
    startPose: {},
    peakPose: { hipShift: 0.88, sideBend: -0.42, legAdductL: 0.12 },
    camera: CAMERA_PELVIS_BK,
    focusPreset: { pos: [1.3, 0.1, -3.1], target: [0.0, -0.1, 0.0] },
    topMeridians: ['LL', 'SBL'],
  },
  hip_pinch: {
    startPose: {},
    peakPose: { legSwingR: 0.95, kneeBend: 0.55, hipHinge: 0.28 },
    camera: { pos: [-3.8, 0.15, 3.6], target: [0.0, -0.35, 0.0] },
    focusPreset: { pos: [-2.6, 0.05, 2.5], target: [0.0, -0.25, 0.0] },
    topMeridians: ['DFL', 'SFL'],
  },
  golf_swing: {
    twoPhase: true,
    startPose: { hipHinge: 0.42, kneeBend: 0.24, armRaiseL: 0.65, armRaiseR: 0.65, elFlexL: 0.22, elFlexR: 0.25, headPitch: 0.32 },
    phase1Pose: { hipHinge: 0.42, kneeBend: 0.24, trunkRotate: -0.82, sideBend: -0.28, armRaiseL: 1.55, armRaiseR: 1.25, armSpreadR: 0.45, elFlexR: 0.95, headPitch: 0.28 },
    phase2Pose: { hipHinge: 0.38, kneeBend: 0.22, trunkRotate: 0.68, sideBend: 0.36, hipShift: 0.42, armRaiseL: 0.72, armRaiseR: 0.82, elFlexL: 0.28, elFlexR: 0.22, headPitch: 0.24 },
    camera: CAMERA_BODY_3Q,
    focusPreset: { pos: [-2.6, 0.85, 4.4], target: [0.0, 0.55, 0.0] },
    topMeridians: ['SPL', 'BFL'],
  },
  trunk_twist: {
    twoPhase: true,
    startPose: { armSpreadL: 0.25, armSpreadR: 0.25, elFlexL: 1.15, elFlexR: 1.15 },
    phase1Pose: { trunkRotate: -0.88, sideBend: -0.10, armSpreadL: 0.25, armSpreadR: 0.25, elFlexL: 1.15, elFlexR: 1.15 },
    phase2Pose: { trunkRotate: 0.88, sideBend: 0.10, armSpreadL: 0.25, armSpreadR: 0.25, elFlexL: 1.15, elFlexR: 1.15 },
    camera: CAMERA_BODY_FRONT,
    focusPreset: { pos: [2.2, 0.9, 4.2], target: [0.0, 0.7, 0.0] },
    topMeridians: ['SPL', 'LL'],
  },
  squat_valgus: {
    startPose: { legSpread: 0.35 },
    peakPose: { hipHinge: 0.68, kneeBend: 0.92, legAdductL: 0.38, legAdductR: 0.38, armRaiseL: 0.95, armRaiseR: 0.95, elFlexL: 0.85, elFlexR: 0.85 },
    camera: { pos: [2.1, 0.15, 6.0], target: [0.0, -0.35, 0.0] },
    focusPreset: { pos: [1.5, -0.5, 3.8], target: [0.0, -0.65, 0.0] },
    topMeridians: ['SBL', 'LL'],
  },
  runner_knee: {
    startPose: {},
    peakPose: { legSwingR: 0.72, legSwingL: -0.58, kneeBend: 0.42, hipHinge: 0.24, armRaiseL: 0.72, armRaiseR: -0.45, elFlexL: 1.15, elFlexR: 1.05, ankleFlexL: -0.45 },
    camera: { pos: [-5.8, 0.45, 8.2], target: [0.0, 0.15, 0.0] },
    focusPreset: { pos: [-3.2, -0.45, 4.4], target: [0.0, -0.65, 0.0] },
    topMeridians: ['SBL', 'LL'],
  },
  knee_in: {
    startPose: {},
    peakPose: { legSwingR: 0.82, legSwingL: -0.35, kneeBend: 0.68, legAdductR: 0.32, hipHinge: 0.32, toeRise: 0.25 },
    camera: { pos: [-3.2, -0.25, 4.8], target: [0.0, -0.65, 0.0] },
    focusPreset: { pos: [-2.1, -0.7, 3.0], target: [0.0, -0.85, 0.0] },
    topMeridians: ['LL', 'SBL'],
  },
  o_x_leg: {
    startPose: {},
    peakPose: { legSpread: 0.42, legAdductL: 0.42, legAdductR: 0.42, kneeBend: 0.22 },
    camera: CAMERA_LOWER_3Q,
    focusPreset: { pos: [1.4, -0.95, 3.2], target: [0.0, -1.05, 0.0] },
    topMeridians: ['LL', 'DFL'],
  },
  cramp: {
    startPose: {},
    peakPose: { ankleFlexL: -0.82, kneeBend: 0.38, toeRise: 0.42 },
    camera: { pos: [2.3, -1.25, -3.6], target: [0.0, -1.55, 0.0] },
    focusPreset: { pos: [1.4, -1.45, -2.5], target: [0.2, -1.65, 0.0] },
    topMeridians: ['SBL', 'DFL'],
  },
  flat_foot: {
    startPose: {},
    peakPose: { ankleFlexL: 0.48, ankleFlexR: 0.48, legAdductL: 0.16, legAdductR: 0.16 },
    camera: CAMERA_FOOT_3Q,
    focusPreset: { pos: [1.3, -1.85, 2.3], target: [0.0, -2.15, 0.0] },
    topMeridians: ['LL', 'SBL'],
  },
  heel_toe: {
    startPose: {},
    peakPose: { toeRise: 0.92, ankleFlexL: -0.62, ankleFlexR: -0.62 },
    camera: { pos: [3.2, -1.15, 3.2], target: [0.0, -1.65, 0.0] },
    focusPreset: { pos: [2.0, -1.45, 2.2], target: [0.0, -1.75, 0.0] },
    topMeridians: ['SBL', 'SFL'],
  },
};

/**
 * Maps Z-Anatomy GLB mesh names to solver base IDs (50 bilateral pairs).
 * bandMode: 'trapezius' | 'deltoid' | 'lat' | 'oblique' splits a single mesh into anatomical sub-zones.
 */
export const MESH_SOLVER_MAP = {
  // Head & Jaw
  'masseter':                      { solver: 'masseter', ja: '咬筋（あご横）', jawRole: 2.0 },
  'temporalis':                    { solver: 'temporalis', ja: '側頭筋（こめかみ）', jawRole: 3.0 },
  'medial-pterygoid':              { solver: 'masseter', ja: '内側翼突筋（あご奥）' },
  'lateral-pterygoid':             { solver: 'masseter', ja: '外側翼突筋（あご関節奥）' },
  'digastric':                     { solver: 'suprahyoid', ja: '顎二腹筋（顎の下）' },
  'mylohyoid':                     { solver: 'suprahyoid', ja: '顎舌骨筋（顎の下深層）' },
  'geniohyoid':                    { solver: 'suprahyoid', ja: 'オトガイ舌骨筋（顎下深層）' },
  'stylohyoid':                    { solver: 'suprahyoid', ja: '茎突舌骨筋（顎下）' },
  // Neck anterior & posterior
  'sternocleidomastoid':           { solver: 'sternocleidomastoid', ja: '胸鎖乳突筋（首の横前）' },
  'platysma':                      { solver: 'sternocleidomastoid', ja: '広頚筋（首の表面）' },
  'sternohyoid':                   { solver: 'suprahyoid', ja: '胸骨舌骨筋（首の前）' },
  'omohyoid':                      { solver: 'suprahyoid', ja: '肩甲舌骨筋（首の横前）' },
  'sternothyroid':                 { solver: 'suprahyoid', ja: '胸骨甲状筋（首の前深層）' },
  'thyrohyoid':                    { solver: 'suprahyoid', ja: '甲状舌骨筋（首の前深層）' },
  'longus-colli':                  { solver: 'suprahyoid', ja: '頚長筋（首の奥）' },
  'longus-capitis':                { solver: 'suprahyoid', ja: '頭長筋（首の上部奥）' },
  'scalenus-anterior':             { solver: 'sternocleidomastoid', ja: '前斜角筋（首横深層）' },
  'scalenus-medius':               { solver: 'sternocleidomastoid', ja: '中斜角筋（首横深層）' },
  'scalenus-posterior':            { solver: 'levator_scapulae', ja: '後斜角筋（首後ろ横）' },
  'rectus-capitis-posterior-major':{ solver: 'suboccipitals', ja: '大後頭直筋（首つけ根深層）' },
  'rectus-capitis-posterior-minor':{ solver: 'suboccipitals', ja: '小後頭直筋（首つけ根深層）' },
  'obliquus-capitis-superior':     { solver: 'suboccipitals', ja: '上頭斜筋（首つけ根深層）' },
  'obliquus-capitis-inferior':     { solver: 'suboccipitals', ja: '下頭斜筋（首つけ根深層）' },
  'splenius-capitis':              { solver: 'splenius_capitis', ja: '頭板状筋（首の後ろ）' },
  'splenius-cervicis':             { solver: 'splenius_capitis', ja: '頚板状筋（首の後ろ）' },
  'levator-scapulae':              { solver: 'levator_scapulae', ja: '肩甲挙筋（首〜肩甲骨）' },
  // Back / Shoulder / Chest
  'trapezius':                     { bandMode: 'trapezius', ja: '僧帽筋' },
  'latissimus-dorsi':              { bandMode: 'lat', ja: '広背筋' },
  'rhomboid-major':                { solver: 'rhomboid', ja: '大菱形筋（肩甲骨内側）' },
  'rhomboid-minor':                { solver: 'rhomboid', ja: '小菱形筋（肩甲骨内側）' },
  'serratus-anterior':             { solver: 'serratus_anterior', ja: '前鋸筋（わき下あばら）' },
  'pectoralis-major':              { bandMode: 'pec', ja: '大胸筋' },
  'pectoralis-minor':              { solver: 'pectoralis_minor', ja: '小胸筋（胸の奥）' },
  'deltoid':                       { bandMode: 'deltoid', ja: '三角筋（肩）' },
  'infraspinatus':                 { solver: 'infraspinatus', ja: '棘下筋（肩甲骨うしろ）' },
  'supraspinatus':                 { solver: 'deltoid_middle', ja: '棘上筋（肩の奥）' },
  'teres-minor':                   { solver: 'infraspinatus', ja: '小円筋（肩うしろ）' },
  'teres-major':                   { solver: 'teres_major', ja: '大円筋（わきうしろ）' },
  'subscapularis':                 { solver: 'pectoralis_minor', ja: '肩甲下筋（肩甲骨の内面）' },
  // Spine / Core
  'iliocostalis':                  { bandMode: 'erector', ja: '腸肋筋（背中縦ライン）' },
  'longissimus':                   { bandMode: 'erector', ja: '最長筋（背中縦ライン）' },
  'spinalis':                      { bandMode: 'erector', ja: '棘筋（背骨きわ）' },
  'semispinalis':                  { solver: 'erector_spinae_thoracic', ja: '半棘筋（背骨深層）' },
  'multifidus':                    { solver: 'erector_spinae_lumbar', ja: '多裂筋（腰の深層）' },
  'quadratus-lumborum':            { solver: 'quadratus_lumborum', ja: '腰方形筋（腰わき奥）' },
  'rectus-abdominis':              { solver: 'rectus_abdominis', ja: '腹直筋（おなか中央）' },
  'external-oblique':              { bandMode: 'oblique', ja: '外腹斜筋（わき腹）' },
  'internal-oblique':              { solver: 'internal_oblique', ja: '内腹斜筋（わき腹深層）' },
  'transversus-abdominis':         { solver: 'internal_oblique', ja: '腹横筋（おなか深層）' },
  // Arms
  'biceps-brachii':                { solver: 'biceps_brachii', ja: '上腕二頭筋（力こぶ）' },
  'brachialis':                    { solver: 'biceps_brachii', ja: '上腕筋（腕の前深層）' },
  'coracobrachialis':              { solver: 'biceps_brachii', ja: '烏口腕筋' },
  'triceps-brachii':               { solver: 'triceps_brachii', ja: '上腕三頭筋（二の腕）' },
  'anconeus':                      { solver: 'triceps_brachii', ja: '肘筋' },
  'brachioradialis':               { solver: 'forearm_extensors', ja: '腕橈骨筋（前腕おやゆび側）' },
  'pronator-teres':                { solver: 'forearm_flexors', ja: '円回内筋（前腕内）' },
  'flexor-carpi-radialis':         { solver: 'forearm_flexors', ja: '橈側手根屈筋（前腕前）' },
  'palmaris-longus':               { solver: 'forearm_flexors', ja: '長掌筋（前腕前）' },
  'flexor-carpi-ulnaris':          { solver: 'forearm_flexors', ja: '尺側手根屈筋（前腕前）' },
  'flexor-digitorum-superficialis':{ solver: 'forearm_flexors', ja: '浅指屈筋（前腕前）' },
  'flexor-digitorum-profundus':    { solver: 'forearm_flexors', ja: '深指屈筋（前腕奥）' },
  'flexor-pollicis-longus':        { solver: 'forearm_flexors', ja: '長母指屈筋（前腕奥）' },
  'extensor-carpi-radialis-longus':{ solver: 'forearm_extensors', ja: '長橈側手根伸筋（前腕外）' },
  'extensor-carpi-radialis-brevis':{ solver: 'forearm_extensors', ja: '短橈側手根伸筋（前腕外）' },
  'extensor-digitorum':            { solver: 'forearm_extensors', ja: '総指伸筋（前腕うしろ）' },
  'extensor-carpi-ulnaris':        { solver: 'forearm_extensors', ja: '尺側手根伸筋（前腕外）' },
  // Pelvis / Hip / Thigh
  'psoas-major':                   { solver: 'iliopsoas', ja: '大腰筋（股関節奥）' },
  'iliacus':                       { solver: 'iliopsoas', ja: '腸骨筋（骨盤内側）' },
  'gluteus-maximus':               { solver: 'gluteus_maximus', ja: '大殿筋（おしり全体）' },
  'gluteus-medius':                { solver: 'gluteus_medius', ja: '中殿筋（おしり横）' },
  'gluteus-minimus':               { solver: 'gluteus_medius', ja: '小殿筋（おしり横奥）' },
  'piriformis':                    { solver: 'gluteus_medius', ja: '梨状筋（おしり深層）' },
  'tensor-fasciae-latae':          { solver: 'tfl_itb', ja: '大腿筋膜張筋（骨盤〜外もも）' },
  'rectus-femoris':                { solver: 'rectus_femoris', ja: '大腿直筋（前もも中央）' },
  'vastus-lateralis':              { solver: 'vastus_lateralis', ja: '外側広筋（外前もも）' },
  'vastus-medialis':               { solver: 'vastus_medialis', ja: '内側広筋（内前もも）' },
  'vastus-intermedius':            { solver: 'rectus_femoris', ja: '中間広筋（前もも奥）' },
  'sartorius':                     { solver: 'rectus_femoris', ja: '縫工筋（前もも斜め）' },
  'adductor-longus':               { solver: 'adductor_longus', ja: '長内転筋（内もも）' },
  'adductor-brevis':               { solver: 'adductor_longus', ja: '短内転筋（内もも奥）' },
  'adductor-magnus':               { solver: 'adductor_longus', ja: '大内転筋（内もも）' },
  'pectineus':                     { solver: 'adductor_longus', ja: '恥骨筋（つけ根内）' },
  'gracilis':                      { solver: 'adductor_longus', ja: '薄筋（内もも細筋）' },
  'biceps-femoris':                { solver: 'biceps_femoris', ja: '大腿二頭筋（外もも裏）' },
  'semitendinosus':                { solver: 'semitendinosus', ja: '半腱様筋（内もも裏）' },
  'semimembranosus':               { solver: 'semitendinosus', ja: '半膜様筋（内もも裏奥）' },
  // Lower leg & foot
  'tibialis-anterior':             { solver: 'tibialis_anterior', ja: '前脛骨筋（すね前）' },
  'extensor-digitorum-longus':     { solver: 'tibialis_anterior', ja: '長指伸筋（すね外前）' },
  'extensor-hallucis-longus':      { solver: 'tibialis_anterior', ja: '長母指伸筋（すね前）' },
  'fibularis-longus':              { solver: 'peroneus_longus', ja: '長腓骨筋（すね外側）' },
  'fibularis-brevis':              { solver: 'peroneus_longus', ja: '短腓骨筋（すね外下）' },
  'gastrocnemius':                 { solver: 'gastrocnemius', ja: '腓腹筋（ふくらはぎ表）' },
  'soleus':                        { solver: 'soleus', ja: 'ヒラメ筋（ふくらはぎ深層）' },
  'calcaneal-tendon':              { solver: 'gastrocnemius', ja: 'アキレス腱' },
  'tibialis-posterior':            { solver: 'soleus', ja: '後脛骨筋（ふくらはぎ奥）' },
  'popliteus':                     { solver: 'biceps_femoris', ja: '膝窩筋（ひざ裏深層）' },
};

export const SUPERFICIAL_FADE_SET = new Set([
  'platysma', 'sternocleidomastoid', 'trapezius', 'latissimus-dorsi',
  'pectoralis-major', 'rectus-abdominis', 'external-oblique',
  'gluteus-maximus', 'rectus-femoris', 'biceps-femoris', 'gastrocnemius',
  'deltoid', 'biceps-brachii', 'triceps-brachii', 'splenius-capitis',
  'frontalis', 'occipitalis', 'epicranial-aponeurosis',
]);

/** Rest-space 3D waypoints (in muscles.glb world coords) for crisp Anatomy Trains golden splines. */
export const MERIDIAN_PATHS_3D = {
  SBL: [
    [0.09, 2.74, -0.24], // occipital ridge
    [0.09, 2.62, -0.22], // suboccipitals
    [0.10, 2.34, -0.28], // splenius
    [0.12, 1.62, -0.34], // thoracic erector
    [0.12, 0.72, -0.26], // lumbar erector
    [0.26, -0.05, -0.42], // gluteus maximus
    [0.26, -0.95, -0.30], // hamstrings
    [0.22, -1.78, -0.28], // gastrocnemius / soleus
    [0.20, -2.58, -0.20], // heel / calcaneus
  ],
  SFL: [
    [0.10, 2.28, 0.14],  // SCM
    [0.12, 1.48, 0.30],  // sternum / pec
    [0.11, 0.72, 0.30],  // rectus abdominis
    [0.25, -0.20, 0.28], // ASIS / rectus femoris
    [0.26, -0.95, 0.26], // quads
    [0.24, -1.85, 0.18], // tibialis anterior
    [0.22, -2.58, 0.32], // dorsum of foot
  ],
  LL: [
    [0.20, 2.48, 0.00],  // mastoid / SCM
    [0.44, 1.15, 0.04],  // lateral ribs
    [0.39, 0.50, 0.06],  // external oblique lateral
    [0.46, 0.02, -0.04], // gluteus medius / iliac crest
    [0.46, -0.82, 0.02], // TFL / IT band
    [0.40, -1.82, 0.06], // fibularis / peroneus
    [0.32, -2.56, 0.06], // lateral ankle
  ],
  SPL: [
    [0.09, 2.58, -0.22], // splenius (L)
    [0.24, 1.62, -0.32], // rhomboid (L)
    [0.38, 0.78, 0.18],  // oblique crossing
    [-0.18, 0.35, 0.28], // opposite iliac crest (R)
    [-0.42, -0.68, 0.10],// opposite TFL (R)
    [-0.34, -1.78, 0.10],// tibialis (R)
  ],
  DFL: [
    [0.28, 2.90, 0.04],  // temporalis (measured y=2.67..3.12)
    [0.25, 2.66, 0.15],  // masseter (measured y=2.54..2.80)
    [0.09, 2.48, 0.21],  // suprahyoid (under chin)
    [0.10, 1.62, 0.08],  // deep core / diaphragm
    [0.14, 0.38, 0.08],  // iliopsoas
    [0.16, -0.78, 0.10], // adductor longus / vastus medialis
    [0.19, -1.85, -0.10],// soleus / deep posterior
  ],
  BFL: [
    [0.40, 1.38, -0.28], // latissimus upper (L)
    [0.24, 0.68, -0.30], // thoracolumbar fascia
    [-0.28, -0.08, -0.42],// opposite gluteus maximus (R)
    [-0.28, -0.95, -0.30],// opposite hamstrings (R)
  ],
  FFL: [
    [0.26, 1.42, 0.30],  // pec major (L)
    [0.09, 0.68, 0.30],  // rectus abdominis
    [-0.18, -0.35, 0.20],// opposite adductor (R)
  ],
};
