/**
 * Real-time 360° Interactive 3D Muscle, Skeleton & Anatomy Trains Fascia Analyzer
 * Uses Meshopt-compressed Z-Anatomy GLBs (177 muscles + 242 bones) + posture360 GPU rig.
 * Museum Dark Studio aesthetic (#0C1411 obsidian backdrop, AgX tone mapping, dry matte terracotta).
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import * as posture from './posture360.js?v=20270101jaw360b';
import {
  MOTIONS_3D,
  MESH_SOLVER_MAP,
  SUPERFICIAL_FADE_SET,
  MERIDIAN_PATHS_3D,
} from './poses30.js?v=20270101jaw360b';

// Verified exact GLB alignment constants from dist/js/viewer.js
const MUSCLE_TF = { center: [-0.6569976806640625, -97.01134777069092, 816.8721876144409], scale: 0.004 };
const SKELETON_TF = { center: [-0.667999267578125, -109.74665069580078, 817.0244853496552], scale: 0.0025 };
const SKELETON_SCALE = MUSCLE_TF.scale / SKELETON_TF.scale; // 1.6
const SKELETON_OFFSET = new THREE.Vector3(
  (SKELETON_TF.center[0] - MUSCLE_TF.center[0]) * MUSCLE_TF.scale,
  (SKELETON_TF.center[2] - MUSCLE_TF.center[2]) * MUSCLE_TF.scale,
  -(SKELETON_TF.center[1] - MUSCLE_TF.center[1]) * MUSCLE_TF.scale,
);

const BAND_MODE_CODE = {
  none: 0,
  trapezius: 1, // upper / middle / lower by rest Y
  deltoid: 2,   // anterior / middle / posterior by rest Z
  lat: 3,       // upper / lower by rest Y
  oblique: 4,   // anterior / lateral by |rest X|
  pec: 5,       // clavicular / sternal by rest Y
  erector: 6,   // thoracic / lumbar by rest Y
};

const POSE_KEYS_ALL = [
  'trunkFlex', 'headForward', 'shoulderIn', 'pelvisTilt',
  'trunkRotate', 'sideBend', 'hipShift', 'armsFold',
  'sit', 'prone', 'headPitch', 'legSpread',
  'hipHinge', 'kneeBend', 'armRaiseL', 'armRaiseR',
  'armSpreadL', 'armSpreadR', 'elFlexL', 'elFlexR',
  'foreYawL', 'foreYawR', 'legSwingL', 'legSwingR',
  'pronateL', 'pronateR', 'wristExtL', 'wristExtR',
  'legAdductL', 'legAdductR', 'lieSide', 'floorSit',
  'ankleFlexL', 'ankleFlexR', 'toeRise',
  'jawClench', 'chinTuck',
];

const MERIDIAN_COLORS = {
  SBL: 0xE5C882,
  SFL: 0xE8CF90,
  LL:  0xDDBD72,
  SPL: 0xF0D284,
  DFL: 0xF2CA68,
  BFL: 0xE5C06A,
  FFL: 0xECCB7A,
};

function lerpVal(a, b, t) { return a + (b - a) * t; }
function lerpPose(pA, pB, t) {
  const out = {};
  for (const k of POSE_KEYS_ALL) {
    const a = pA?.[k] || 0;
    const b = pB?.[k] || 0;
    const v = lerpVal(a, b, t);
    if (Math.abs(v) > 1e-5) out[k] = v;
  }
  return out;
}

function strainColorHex(pct) {
  if (pct <= -1.8) return '#DC3834';
  if (pct >= 1.8) return '#3B82D6';
  return '#C9A89B';
}

function patchMuscleMaterial(mat, meshName, meta) {
  const bandCode = BAND_MODE_CODE[meta?.bandMode || 'none'] || 0;
  const jawRole = meta?.jawRole || 0.0;
  const rigRole = posture.getRigRole(meshName, 'muscle');
  const u = {
    uStrainL: { value: 0.0 },
    uStrainR: { value: 0.0 },
    uStrain2L: { value: 0.0 },
    uStrain2R: { value: 0.0 },
    uStrain3L: { value: 0.0 },
    uStrain3R: { value: 0.0 },
    uEccL: { value: 0.0 },
    uEccR: { value: 0.0 },
    uBandMode: { value: bandCode },
    uHighlight: { value: 0.0 },
    uTime: { value: 0.0 },
  };
  mat.userData.strainUniforms = u;
  mat.customProgramCacheKey = () => 'mbh_muscle_360_v1';
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    posture.injectPose(shader, rigRole, jawRole);

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vRestPos;
varying vec3 vRestNrm;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vRestPos = (modelMatrix * vec4(position, 1.0)).xyz;
vRestNrm = normalize(mat3(modelMatrix) * normal);`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uStrainL;
uniform float uStrainR;
uniform float uStrain2L;
uniform float uStrain2R;
uniform float uStrain3L;
uniform float uStrain3R;
uniform float uEccL;
uniform float uEccR;
uniform float uBandMode;
uniform float uHighlight;
uniform float uTime;
varying vec3 vRestPos;
varying vec3 vRestNrm;`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  // Bilateral anatomical split (+X = Left, -X = Right)
  float sideT = smoothstep(-0.015, 0.015, vRestPos.x);
  float sVal = mix(uStrainR, uStrainL, sideT);
  float eccV = mix(uEccR, uEccL, sideT);

  if (uBandMode > 0.5 && uBandMode < 1.5) {
    // trapezius: upper (y>1.84), middle (1.55..1.84), lower (<1.55)
    float wU = smoothstep(1.78, 1.94, vRestPos.y);
    float wL = 1.0 - smoothstep(1.48, 1.66, vRestPos.y);
    float wM = max(0.0, 1.0 - wU - wL);
    float bU = mix(uStrainR, uStrainL, sideT);
    float bM = mix(uStrain2R, uStrain2L, sideT);
    float bL = mix(uStrain3R, uStrain3L, sideT);
    sVal = (bU * wU + bM * wM + bL * wL) / max(0.001, wU + wM + wL);
  } else if (uBandMode > 1.5 && uBandMode < 2.5) {
    // deltoid: anterior (z>0.05), middle (-0.06..0.05), posterior (z<-0.06)
    float wA = smoothstep(0.02, 0.14, vRestPos.z);
    float wP = 1.0 - smoothstep(-0.14, -0.02, vRestPos.z);
    float wM = max(0.0, 1.0 - wA - wP);
    sVal = (mix(uStrainR, uStrainL, sideT) * wA + mix(uStrain2R, uStrain2L, sideT) * wM + mix(uStrain3R, uStrain3L, sideT) * wP) / max(0.001, wA + wM + wP);
  } else if (uBandMode > 2.5 && uBandMode < 3.5) {
    // latissimus-dorsi: upper (y>1.08) vs lower
    float wU = smoothstep(0.95, 1.25, vRestPos.y);
    sVal = mix(mix(uStrain2R, uStrain2L, sideT), mix(uStrainR, uStrainL, sideT), wU);
  } else if (uBandMode > 3.5 && uBandMode < 4.5) {
    // external-oblique: anterior (|x|<0.26) vs lateral (|x|>=0.26)
    float wLat = smoothstep(0.20, 0.34, abs(vRestPos.x));
    sVal = mix(mix(uStrainR, uStrainL, sideT), mix(uStrain2R, uStrain2L, sideT), wLat);
  } else if (uBandMode > 4.5 && uBandMode < 5.5) {
    // pectoralis-major: clavicular (y>1.58) vs sternal
    float wCl = smoothstep(1.50, 1.66, vRestPos.y);
    sVal = mix(mix(uStrain2R, uStrain2L, sideT), mix(uStrainR, uStrainL, sideT), wCl);
  } else if (uBandMode > 5.5 && uBandMode < 6.5) {
    // erector spinae: thoracic (y>1.05) vs lumbar
    float wTh = smoothstep(0.92, 1.18, vRestPos.y);
    sVal = mix(mix(uStrain2R, uStrain2L, sideT), mix(uStrainR, uStrainL, sideT), wTh);
  }

  // Subtle sculpted fiber striation for museum-grade dry Italian terracotta
  float fiber = sin(vRestPos.y * 125.0 + vRestPos.x * 78.0 + sin(vRestPos.z * 32.0) * 1.4) * 0.5 + 0.5;
  float fiberFine = sin(vRestPos.x * 210.0 - vRestPos.y * 92.0) * 0.5 + 0.5;
  float grain = mix(0.89, 1.07, fiber * 0.72 + fiberFine * 0.28);

  // Neutral terracotta base (rich dry matte Italian museum clay, Zero-Salmon)
  vec3 baseCol = vec3(0.32, 0.086, 0.054) * grain;

  // Museum matte crimson (shortened/RED) and deep cobalt slate blue (lengthened/BLUE)
  vec3 redCol  = vec3(0.84, 0.032, 0.030) * mix(0.86, 1.12, fiber);
  vec3 blueCol = vec3(0.022, 0.26, 0.84) * mix(0.88, 1.12, fiber);

  // Neutral deadband keeps mild (<3.2%) stabilizer drift warm terracotta
  float tRed  = smoothstep(3.0, 12.5, -sVal);
  float tBlue = smoothstep(3.0, 12.5,  sVal);
  vec3 col = baseCol;
  col = mix(col, redCol,  tRed * 0.94);
  col = mix(col, blueCol, tBlue * 0.94);

  // Subtle animated golden rim pulse on eccentric braking muscles (伸びながらブレーキ)
  if (eccV > 0.35 && sVal > 2.2) {
    float pulse = 0.52 + 0.48 * sin(uTime * 3.1 - vRestPos.y * 4.5);
    float eAmt = smoothstep(2.2, 12.0, sVal) * eccV;
    vec3 goldCol = vec3(0.96, 0.74, 0.22);
    col = mix(col, goldCol, eAmt * (0.28 + 0.30 * pulse));
  }

  // Click/selection soft ivory highlight
  col = mix(col, vec3(0.95, 0.88, 0.70), uHighlight * 0.36);

  diffuseColor.rgb = col;
}`
      );
  };
}

function patchBoneMaterial(mat, meshName) {
  const isMandible = meshName === 'mandible';
  const rigRole = posture.getRigRole(meshName, 'bone');
  mat.customProgramCacheKey = () => 'mbh_bone_360_v1';
  mat.onBeforeCompile = (shader) => {
    posture.injectPose(shader, rigRole, isMandible ? 1.0 : 0.0);
  };
}

export class Anatomy360Viewer {
  constructor(container, opts = {}) {
    this.container = container;
    this.onMuscleSelect = opts.onMuscleSelect || null;
    this.onReady = opts.onReady || null;
    this.summary = opts.summary || null;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0C1411);
    this.scene.fog = new THREE.Fog(0x0C1411, 13, 28);

    const w = Math.max(container.clientWidth || 640, 320);
    const h = Math.max(container.clientHeight || 480, 240);
    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.08, 60);
    this.camera.position.set(0.0, 0.55, 7.6);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 0.98;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 0.65;
    this.controls.maxDistance = 14.0;
    this.controls.target.set(0.0, 0.25, 0.0);
    this.controls.update();

    this._setupStudioLights();

    this.muscleGroup = new THREE.Group();
    this.boneGroup = new THREE.Group();
    this.boneGroup.scale.setScalar(SKELETON_SCALE);
    this.boneGroup.position.copy(SKELETON_OFFSET);
    this.fasciaGroup = new THREE.Group();

    this.scene.add(this.boneGroup);
    this.scene.add(this.muscleGroup);
    this.scene.add(this.fasciaGroup);

    this.muscleMeshes = [];
    this.boneMeshes = [];
    this.loaded = false;

    this.currentMotionId = 'jaw_breath';
    this.currentPhase = 1.0; // start at peak pose so action is immediately unmistakable
    this.overrides = {};
    this.layerMode = 'full'; // 'full' | 'xray' | 'skeleton'
    this.showFascia = true;
    this.selectedMesh = null;
    this.lastPoseObj = {};
    this.lastFasciaPoseKey = '';
    this.camTween = null;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this._bindPointer();
    this._bindResize();

    this.clock = new THREE.Clock();
    this._raf = 0;
    this._animate();
    this._loadModels();
  }

  _setupStudioLights() {
    const hemi = new THREE.HemisphereLight(0xf3ece0, 0x1a2621, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e0, 2.25);
    key.position.set(4.5, 6.2, 6.0);
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xd9e4ee, 0.72);
    fill.position.set(-5.0, 2.0, 4.0);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xe5c882, 1.15);
    rim.position.set(-2.8, 3.8, -5.5);
    this.scene.add(rim);

    const backFill = new THREE.DirectionalLight(0xb8d4e8, 0.95);
    backFill.position.set(3.2, 2.2, -5.2);
    this.scene.add(backFill);

    // Subtle dark museum pedestal floor disc & gold hairline ring
    const floorGeo = new THREE.CircleGeometry(3.8, 72);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x101916,
      roughness: 0.92,
      metalness: 0.05,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.68;
    this.scene.add(floor);

    const ringGeo = new THREE.RingGeometry(1.55, 1.575, 96);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xE5C882, transparent: true, opacity: 0.28, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -2.675;
    this.scene.add(ring);

    const ringGeo2 = new THREE.RingGeometry(0.95, 0.962, 72);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xE5C882, transparent: true, opacity: 0.14, side: THREE.DoubleSide });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 2;
    ring2.position.y = -2.674;
    this.scene.add(ring2);
  }

  async _loadModels() {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);
    const loadGltf = (url) => new Promise((res, rej) => loader.load(url, res, undefined, rej));

    const [musGltf, boneGltf] = await Promise.all([
      loadGltf('./models/muscles.glb?v=20270101jaw360'),
      loadGltf('./models/skeleton.glb?v=20270101jaw360'),
    ]);

    musGltf.scene.traverse((obj) => {
      if (!obj.isMesh) return;
      const mName = obj.name || obj.parent?.name || '';
      // Hide paper-thin scalp/neck sheets so ivory cranium, fan-shaped temporalis, masseter, digastric & SCM gleam cleanly
      if (mName === 'platysma' || mName === 'epicranial-aponeurosis' || mName === 'temporoparietalis' || mName === 'occipitalis' || mName === 'frontalis') {
        obj.visible = false;
        return;
      }
      const meta = MESH_SOLVER_MAP[mName] || { ja: mName };
      const mat = new THREE.MeshStandardMaterial({
        color: 0xa8604c,
        roughness: 0.72,
        metalness: 0.02,
        side: THREE.DoubleSide,
        transparent: false,
        opacity: 1.0,
      });
      patchMuscleMaterial(mat, mName, meta);
      obj.material = mat;
      obj.userData.muscleId = mName;
      obj.userData.meta = meta;
      obj.frustumCulled = false;
      this.muscleMeshes.push(obj);
    });
    this.muscleGroup.add(musGltf.scene);

    boneGltf.scene.traverse((obj) => {
      if (!obj.isMesh) return;
      const bName = obj.name || obj.parent?.name || '';
      const isTeethOrSkull = /mandible|maxilla|occip|frontal|parietal|temporal|zygoma|nasal/.test(bName);
      const mat = new THREE.MeshStandardMaterial({
        color: isTeethOrSkull ? 0xeae1cf : 0xe3d8c4,
        roughness: 0.56,
        metalness: 0.03,
        side: THREE.DoubleSide,
      });
      patchBoneMaterial(mat, bName);
      obj.material = mat;
      obj.userData.boneId = bName;
      obj.frustumCulled = false;
      this.boneMeshes.push(obj);
    });
    this.boneGroup.add(boneGltf.scene);

    this.loaded = true;
    this.applyMotionState(this.currentMotionId, this.currentPhase, true);
    this.applyLayerMode();
    if (this.onReady) this.onReady({ muscles: this.muscleMeshes.length, bones: this.boneMeshes.length });
  }

  _bindPointer() {
    let downX = 0, downY = 0;
    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
    el.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      if (!this.loaded || this.layerMode === 'skeleton') return;
      const rect = el.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.muscleMeshes, false);
      if (this.selectedMesh) {
        this.selectedMesh.material.userData.strainUniforms.uHighlight.value = 0.0;
        this.selectedMesh = null;
      }
      if (hits.length && this.onMuscleSelect) {
        const hit = hits[0];
        const mesh = hit.object;
        // Hide selection if layer X-ray faded this outer mesh behind deeper target
        this.selectedMesh = mesh;
        mesh.material.userData.strainUniforms.uHighlight.value = 1.0;
        const side = hit.point.x >= 0 ? 'L' : 'R';
        const info = this._describeMesh(mesh.userData.muscleId, side, hit.point.y);
        this.onMuscleSelect(info);
      } else if (this.onMuscleSelect) {
        this.onMuscleSelect(null);
      }
    });
  }

  _describeMesh(mName, side, hitY) {
    const meta = MESH_SOLVER_MAP[mName] || { ja: mName };
    let solverBase = meta.solver || '';
    if (meta.bandMode === 'trapezius') solverBase = hitY > 1.84 ? 'trapezius_upper' : hitY < 1.55 ? 'trapezius_lower' : 'trapezius_middle';
    else if (meta.bandMode === 'deltoid') solverBase = 'deltoid_middle';
    else if (meta.bandMode === 'lat') solverBase = hitY > 1.08 ? 'latissimus_dorsi_upper' : 'latissimus_dorsi_lower';
    else if (meta.bandMode === 'oblique') solverBase = 'external_oblique_lateral';
    else if (meta.bandMode === 'pec') solverBase = hitY > 1.58 ? 'pectoralis_major_clavicular' : 'pectoralis_major_sternal';
    else if (meta.bandMode === 'erector') solverBase = hitY > 1.05 ? 'erector_spinae_thoracic' : 'erector_spinae_lumbar';
    const key = solverBase ? `${solverBase}_${side}` : '';
    const pct = key ? this._getStrain(key) : 0;
    const isEcc = this._isEccentric(key);
    const sideJa = side === 'L' ? '左' : '右';
    const state = pct <= -1.8 ? '短くなり緊張（赤）' : pct >= 1.8 ? (isEcc ? '伸ばされながらブレーキ（青＋金）' : '引き伸ばされ（青）') : 'ほぼ中立';
    return { meshId: mName, key, label: `${sideJa} ${meta.ja}`, pct, state, color: strainColorHex(pct), isEcc };
  }

  _bindResize() {
    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(this.container);
  }

  resize() {
    const w = Math.max(this.container.clientWidth || 640, 200);
    const h = Math.max(this.container.clientHeight || 480, 200);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  setSummary(summary) {
    this.summary = summary;
    if (this.loaded) this.applyMotionState(this.currentMotionId, this.currentPhase, false);
  }

  setOverrides(ov) {
    this.overrides = ov || {};
    if (this.loaded) this._updateMuscleColors();
  }

  _getStrain(key) {
    if (!this.summary || !key) return 0;
    const m = this.summary.motions[this.currentMotionId];
    if (!m || !m.muscles || !m.muscles[key]) return 0;
    const phis = m.phis;
    const arr = m.muscles[key].strain_pct;
    const phi = this.currentPhase;
    let raw = arr[arr.length - 1];
    if (phi <= phis[0]) raw = arr[0];
    else if (phi < phis[phis.length - 1]) {
      for (let i = 0; i < phis.length - 1; i++) {
        if (phi >= phis[i] && phi <= phis[i + 1]) {
          const u = (phi - phis[i]) / Math.max(1e-6, phis[i + 1] - phis[i]);
          raw = arr[i] + (arr[i + 1] - arr[i]) * u;
          break;
        }
      }
    }
    // Live override from Lab color editor
    const ov = this.overrides[key];
    if (ov === 'red') return -Math.max(12.0, Math.abs(raw));
    if (ov === 'blue') return Math.max(12.0, Math.abs(raw));
    if (ov === 'neutral') return 0.0;
    return raw;
  }

  _isEccentric(key) {
    if (!this.summary || !key) return 0.0;
    const m = this.summary.motions[this.currentMotionId];
    if (!m || !m.eccentric_muscles) return 0.0;
    return m.eccentric_muscles.includes(key) ? 1.0 : 0.0;
  }

  applyMotionState(motionId, phase = 1.0, moveCamera = false) {
    this.currentMotionId = motionId;
    this.currentPhase = phase;
    const spec = MOTIONS_3D[motionId] || MOTIONS_3D.desk;

    let poseObj = {};
    if (spec.twoPhase) {
      if (phase <= 1.0) {
        poseObj = lerpPose(spec.startPose, spec.phase1Pose, Math.max(0, Math.min(1, phase)));
      } else {
        poseObj = lerpPose(spec.phase1Pose, spec.phase2Pose, Math.max(0, Math.min(1, phase - 1.0)));
      }
    } else {
      poseObj = lerpPose(spec.startPose, spec.peakPose, Math.max(0, Math.min(1, phase)));
    }
    this.lastPoseObj = poseObj;
    posture.setPoseImmediate(poseObj);

    if (this.loaded) {
      this._updateMuscleColors();
      this._rebuildFasciaLines();
    }
    if (moveCamera && spec.camera) {
      this._tweenCamera(spec.camera.pos, spec.camera.target, true);
    }
  }

  _updateMuscleColors() {
    for (const mesh of this.muscleMeshes) {
      const u = mesh.material.userData.strainUniforms;
      const meta = mesh.userData.meta;
      if (!u || !meta) continue;
      if (meta.bandMode === 'trapezius') {
        u.uStrainL.value = this._getStrain('trapezius_upper_L');
        u.uStrainR.value = this._getStrain('trapezius_upper_R');
        u.uStrain2L.value = this._getStrain('trapezius_middle_L');
        u.uStrain2R.value = this._getStrain('trapezius_middle_R');
        u.uStrain3L.value = this._getStrain('trapezius_lower_L');
        u.uStrain3R.value = this._getStrain('trapezius_lower_R');
        u.uEccL.value = this._isEccentric('trapezius_upper_L') || this._isEccentric('trapezius_middle_L');
        u.uEccR.value = this._isEccentric('trapezius_upper_R') || this._isEccentric('trapezius_middle_R');
      } else if (meta.bandMode === 'deltoid') {
        u.uStrainL.value = this._getStrain('deltoid_anterior_L');
        u.uStrainR.value = this._getStrain('deltoid_anterior_R');
        u.uStrain2L.value = this._getStrain('deltoid_middle_L');
        u.uStrain2R.value = this._getStrain('deltoid_middle_R');
        u.uStrain3L.value = this._getStrain('deltoid_posterior_L');
        u.uStrain3R.value = this._getStrain('deltoid_posterior_R');
      } else if (meta.bandMode === 'lat') {
        u.uStrainL.value = this._getStrain('latissimus_dorsi_upper_L');
        u.uStrainR.value = this._getStrain('latissimus_dorsi_upper_R');
        u.uStrain2L.value = this._getStrain('latissimus_dorsi_lower_L');
        u.uStrain2R.value = this._getStrain('latissimus_dorsi_lower_R');
        u.uEccL.value = this._isEccentric('latissimus_dorsi_lower_L') || this._isEccentric('latissimus_dorsi_upper_L');
        u.uEccR.value = this._isEccentric('latissimus_dorsi_lower_R') || this._isEccentric('latissimus_dorsi_upper_R');
      } else if (meta.bandMode === 'oblique') {
        u.uStrainL.value = this._getStrain('external_oblique_anterior_L');
        u.uStrainR.value = this._getStrain('external_oblique_anterior_R');
        u.uStrain2L.value = this._getStrain('external_oblique_lateral_L');
        u.uStrain2R.value = this._getStrain('external_oblique_lateral_R');
        u.uEccL.value = this._isEccentric('external_oblique_lateral_L');
        u.uEccR.value = this._isEccentric('external_oblique_lateral_R');
      } else if (meta.bandMode === 'pec') {
        u.uStrainL.value = this._getStrain('pectoralis_major_clavicular_L');
        u.uStrainR.value = this._getStrain('pectoralis_major_clavicular_R');
        u.uStrain2L.value = this._getStrain('pectoralis_major_sternal_L');
        u.uStrain2R.value = this._getStrain('pectoralis_major_sternal_R');
      } else if (meta.bandMode === 'erector') {
        u.uStrainL.value = this._getStrain('erector_spinae_thoracic_L');
        u.uStrainR.value = this._getStrain('erector_spinae_thoracic_R');
        u.uStrain2L.value = this._getStrain('erector_spinae_lumbar_L');
        u.uStrain2R.value = this._getStrain('erector_spinae_lumbar_R');
        u.uEccL.value = this._isEccentric('erector_spinae_lumbar_L');
        u.uEccR.value = this._isEccentric('erector_spinae_lumbar_R');
      } else if (meta.solver) {
        u.uStrainL.value = this._getStrain(`${meta.solver}_L`);
        u.uStrainR.value = this._getStrain(`${meta.solver}_R`);
        u.uEccL.value = this._isEccentric(`${meta.solver}_L`);
        u.uEccR.value = this._isEccentric(`${meta.solver}_R`);
      } else {
        u.uStrainL.value = 0;
        u.uStrainR.value = 0;
        u.uEccL.value = 0;
        u.uEccR.value = 0;
      }
    }
  }

  _rebuildFasciaLines() {
    while (this.fasciaGroup.children.length) {
      const ch = this.fasciaGroup.children.pop();
      if (ch.geometry) ch.geometry.dispose();
      if (ch.material) ch.material.dispose();
    }
    this.fasciaGroup.visible = this.showFascia;
    if (!this.showFascia) return;

    const spec = MOTIONS_3D[this.currentMotionId] || MOTIONS_3D.desk;
    const mers = spec.topMeridians || ['SBL'];

    for (const mk of mers) {
      const basePts = MERIDIAN_PATHS_3D[mk];
      if (!basePts || basePts.length < 2) continue;
      // Draw both Left and Right symmetric golden tension lines for bilateral clarity
      const sides = (mk === 'SPL' || mk === 'BFL' || mk === 'FFL') ? [1, -1] : [1, -1];
      for (const sgn of sides) {
        const deformedPts = basePts.map(([x, y, z]) => {
          const rest = new THREE.Vector3(x * sgn, y, z);
          const role = y > 2.45 ? new THREE.Vector4(3, 0, 0, 0) : new THREE.Vector4(-1, -1, -1, -1);
          const dp = posture.deformPoint(rest, role, false);
          // Offset outward so luminous gold fascia filament glides cleanly over muscle belly
          const norm = new THREE.Vector3(rest.x * 0.50, 0, rest.z * 0.72).normalize();
          dp.addScaledVector(norm, this.currentMotionId === 'jaw_breath' ? 0.030 : 0.072);
          return dp;
        });
        const curve = new THREE.CatmullRomCurve3(deformedPts);
        const radius = this.currentMotionId === 'jaw_breath' ? 0.010 : 0.017;
        const tubeGeo = new THREE.TubeGeometry(curve, 36, radius, 7, false);
        const tubeMat = new THREE.MeshStandardMaterial({
          color: MERIDIAN_COLORS[mk] || 0xE5C882,
          emissive: MERIDIAN_COLORS[mk] || 0xE5C882,
          emissiveIntensity: 0.88,
          roughness: 0.22,
          metalness: 0.50,
          transparent: true,
          opacity: 0.94,
        });
        this.fasciaGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

        for (const dp of deformedPts) {
          const spGeo = new THREE.SphereGeometry(radius * 2.05, 10, 10);
          const spMat = new THREE.MeshBasicMaterial({ color: 0xF7DF9B, transparent: true, opacity: 0.92 });
          const sp = new THREE.Mesh(spGeo, spMat);
          sp.position.copy(dp);
          this.fasciaGroup.add(sp);
        }
      }
    }
  }

  setLayerMode(mode) {
    this.layerMode = mode;
    this.applyLayerMode();
  }

  applyLayerMode() {
    const showMuscles = this.layerMode !== 'skeleton';
    this.muscleGroup.visible = showMuscles;
    this.boneGroup.visible = true;
    const isXray = this.layerMode === 'xray';
    for (const mesh of this.muscleMeshes) {
      const mName = mesh.userData.muscleId;
      const isOuter = SUPERFICIAL_FADE_SET.has(mName);
      if (isXray && isOuter) {
        mesh.material.transparent = true;
        mesh.material.opacity = 0.18;
        mesh.material.depthWrite = false;
      } else {
        mesh.material.transparent = false;
        mesh.material.opacity = 1.0;
        mesh.material.depthWrite = true;
      }
      mesh.material.needsUpdate = true;
    }
  }

  setShowFascia(flag) {
    this.showFascia = !!flag;
    if (this.loaded) this._rebuildFasciaLines();
  }

  _tweenCamera(posArr, tgtArr, instant = false) {
    const toPos = new THREE.Vector3(...posArr);
    const toTgt = new THREE.Vector3(...tgtArr);
    if (instant) {
      this.camTween = null;
      this.camera.position.copy(toPos);
      this.controls.target.copy(toTgt);
      this.controls.update();
      return;
    }
    this.camTween = {
      t: 0,
      dur: 0.42,
      fromPos: this.camera.position.clone(),
      toPos,
      fromTgt: this.controls.target.clone(),
      toTgt,
    };
  }

  setCameraPreset(preset, instant = false) {
    const spec = MOTIONS_3D[this.currentMotionId] || MOTIONS_3D.desk;
    const isJaw = this.currentMotionId === 'jaw_breath';
    const baseT = isJaw ? [0.0, 2.58, 0.02] : [0.0, 0.22, 0.0];
    const dist = isJaw ? 2.18 : 10.6;
    if (preset === 'focus' && spec.camera) {
      this._tweenCamera(spec.camera.pos, spec.camera.target, instant);
    } else if (preset === 'front') {
      this._tweenCamera([baseT[0], baseT[1] + (isJaw ? 0.08 : 0.32), baseT[2] + dist], baseT, instant);
    } else if (preset === 'back') {
      this._tweenCamera([baseT[0], baseT[1] + (isJaw ? 0.08 : 0.32), baseT[2] - dist], baseT, instant);
    } else if (preset === 'right') {
      this._tweenCamera([baseT[0] - dist, baseT[1] + (isJaw ? 0.06 : 0.25), baseT[2]], baseT, instant);
    } else if (preset === 'left') {
      this._tweenCamera([baseT[0] + dist, baseT[1] + (isJaw ? 0.06 : 0.25), baseT[2]], baseT, instant);
    } else if (preset === 'top') {
      this._tweenCamera([baseT[0], baseT[1] + dist * 0.92, baseT[2] + (isJaw ? 0.72 : 1.75)], baseT, instant);
    }
  }

  getDebugState() {
    const off = this.camera.position.clone().sub(this.controls.target);
    const azimuthDeg = Math.round(Math.atan2(off.x, off.z) * 180 / Math.PI * 10) / 10;
    const activeRed = [];
    const activeBlue = [];
    for (const m of this.muscleMeshes) {
      const u = m.material.userData.strainUniforms;
      if (!u) continue;
      if (u.uStrainL.value < -3.0 || u.uStrainR.value < -3.0) activeRed.push(m.userData.muscleId);
      if (u.uStrainL.value > 3.0 || u.uStrainR.value > 3.0) activeBlue.push(m.userData.muscleId);
    }
    return {
      loaded: this.loaded,
      motionId: this.currentMotionId,
      phase: this.currentPhase,
      musclesCount: this.muscleMeshes.length,
      bonesCount: this.boneMeshes.length,
      layerMode: this.layerMode,
      showFascia: this.showFascia,
      azimuthDeg,
      camDist: Math.round(off.length() * 100) / 100,
      activeRed: [...new Set(activeRed)].slice(0, 12),
      activeBlue: [...new Set(activeBlue)].slice(0, 12),
      fasciaChildren: this.fasciaGroup.children.length,
      chinTuck: Math.round((this.lastPoseObj.chinTuck || 0) * 100) / 100,
      jawClench: Math.round((this.lastPoseObj.jawClench || 0) * 100) / 100,
    };
  }

  _animate() {
    this._raf = requestAnimationFrame(() => this._animate());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;
    if (this.camTween) {
      this.camTween.t = Math.min(1, this.camTween.t + dt / this.camTween.dur);
      const e = 1 - Math.pow(1 - this.camTween.t, 3);
      this.camera.position.lerpVectors(this.camTween.fromPos, this.camTween.toPos, e);
      this.controls.target.lerpVectors(this.camTween.fromTgt, this.camTween.toTgt, e);
      if (this.camTween.t >= 1) this.camTween = null;
    }
    if (this.loaded) {
      for (const m of this.muscleMeshes) {
        if (m.material.userData.strainUniforms) {
          m.material.userData.strainUniforms.uTime.value = elapsed;
        }
      }
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
