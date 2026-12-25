export type GestureCategory = 'alphabet' | 'vocabulary';

export type LandmarkPoint = [number, number];

export interface GestureSpec {
  id: string;
  label: string;
  category: GestureCategory;
  postureNote: string;
  motionCaveat?: string;
  depthNote?: string;
  points: LandmarkPoint[];
  /** Edge indices (from HAND_CONNECTIONS) partially tucked/occluded behind fingers in 2D projection */
  occludedSegments?: number[];
  fingerSummary: {
    thumb: string;
    index: string;
    middle: string;
    ring: string;
    pinky: string;
  };
}

export interface HeroPresetMeta {
  id: string;
  sampleAnglesDeg: [string, number][];
  sampleDistancesNorm: [string, number][];
  illustrativeScores: { label: string; score: number }[];
}

export interface TechnicalStat {
  value: string;
  label: string;
  detail: string;
}

export interface SimpleStage {
  number: string;
  verb: string;
  title: string;
  summary: string;
  technicalChip: string;
}

export interface PipelineDetailStage {
  step: string;
  title: string;
  shortLabel: string;
  summary: string;
  specBadge: string;
}

export interface EngineeringItem {
  id: string;
  title: string;
  metric: string;
  description: string;
}

/** MediaPipe 21-landmark bone edges */
export const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],         // 0..3 Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],         // 4..7 Index
  [0, 9], [9, 10], [10, 11], [11, 12],    // 8..11 Middle
  [0, 13], [13, 14], [14, 15], [15, 16],  // 12..15 Ring
  [0, 17], [17, 18], [18, 19], [19, 20],  // 16..19 Pinky
  [5, 9], [9, 13], [13, 17],              // 20..22 Palm arch
];

export const SIGNSPEAK_STATS: TechnicalStat[] = [
  {
    value: '28',
    label: 'Trained gesture classes',
    detail: '26 ASL alphabet classes (A–Z) plus THANK YOU and I LOVE YOU',
  },
  {
    value: '4,093',
    label: 'Custom dataset samples',
    detail: 'Collected landmark-derived feature rows across all 28 classes',
  },
  {
    value: '21',
    label: '3D hand landmarks',
    detail: 'Single-hand MediaPipe tracking from wrist (0) to fingertips',
  },
  {
    value: '35',
    label: 'Geometric features',
    detail: '15 finger joint angles paired with 20 normalized palm distances',
  },
  {
    value: '400',
    label: 'Decision trees',
    detail: 'Balanced Random Forest (max depth 18, min leaf 2, 80:20 split)',
  },
];

export const PLAIN_THREE_STAGES: SimpleStage[] = [
  {
    number: '01',
    verb: 'Capture',
    title: 'Detect the hand through webcam input',
    summary: 'Your browser captures single-hand webcam frames and sends them cleanly over HTTP without requiring special hardware.',
    technicalChip: 'HTML5 Video + Canvas',
  },
  {
    number: '02',
    verb: 'Process',
    title: 'Extract landmarks and geometric features',
    summary: 'MediaPipe locates 21 3D hand coordinates, converting them into 15 joint angles and 20 palm-normalized distances.',
    technicalChip: '21 Landmarks → 35-D Vector',
  },
  {
    number: '03',
    verb: 'Recognise',
    title: 'Classify and smooth the gesture',
    summary: 'A custom 400-tree Random Forest scores all 28 trained classes, stabilized by a 7-prediction majority buffer.',
    technicalChip: 'Random Forest · 7-Vote Buffer',
  },
];

export const PIPELINE_STAGES: PipelineDetailStage[] = [
  {
    step: '01',
    title: 'Webcam Input',
    shortLabel: 'Mirrored browser frame',
    summary: 'Captures JPEG frames from the active camera stream on a configurable interval (200–2000 ms, default 500 ms).',
    specBadge: 'Base64 JPEG',
  },
  {
    step: '02',
    title: 'MediaPipe Hand Tracking',
    shortLabel: '21 × 3D coordinates',
    summary: 'Tracks one hand (max_num_hands = 1) and outputs 21 spatial landmarks covering wrist, knuckles, and fingertips.',
    specBadge: '21 Landmarks',
  },
  {
    step: '03',
    title: 'Geometric Feature Extraction',
    shortLabel: '15 angles + 20 distances',
    summary: 'Computes 15 inter-joint angles and 20 wrist-to-landmark distances scaled by maximum palm span—avoiding raw pixel classification.',
    specBadge: '35-D Vector',
  },
  {
    step: '04',
    title: 'Random Forest Classification',
    shortLabel: '400 trees · depth 18',
    summary: 'A Joblib-serialized scikit-learn ensemble (400 trees, balanced class weights, min_samples_leaf=2) outputs class probabilities.',
    specBadge: '28 Classes',
  },
  {
    step: '05',
    title: 'Majority-Vote Smoothing',
    shortLabel: '7-prediction window',
    summary: 'Buffers seven recent predictions in the standalone script to suppress frame-level pose jitter during live signing.',
    specBadge: '7-Vote Buffer',
  },
];

export const ENGINEERING_ITEMS: EngineeringItem[] = [
  {
    id: 'dataset',
    title: 'Custom Dataset Collection',
    metric: '4,093 samples',
    description: 'Recorded structured landmark-derived feature rows via OpenCV and MediaPipe across all 28 classes.',
  },
  {
    id: 'mediapipe',
    title: 'MediaPipe Hand Tracking',
    metric: '21 3D points · 1 hand',
    description: 'Isolates skeletal hand coordinates before classification instead of feeding raw webcam RGB crops to a model.',
  },
  {
    id: 'features',
    title: 'Geometric Feature Engineering',
    metric: '15 angles + 20 distances',
    description: 'Normalized distances and joint angles reduce sensitivity to hand distance and position, though full viewpoint invariance is not guaranteed.',
  },
  {
    id: 'forest',
    title: 'Random Forest Architecture',
    metric: '400 trees · max_depth 18',
    description: 'Trained with class_weight="balanced", min_samples_leaf=2, and an 80:20 stratified split; serialized with Joblib.',
  },
  {
    id: 'smoothing',
    title: 'Prediction Smoothing',
    metric: '7-prediction buffer',
    description: 'Stabilizes frame-by-frame pose outputs via majority vote; does not implement temporal trajectory tracking.',
  },
  {
    id: 'fastapi',
    title: 'FastAPI Integration',
    metric: 'POST /predict · GET /health',
    description: 'Stateless JSON inference endpoint decodes base64 webcam frames and returns predicted class plus confidence.',
  },
];

export const QUALIFIED_EVALUATION = {
  score: '99.88%',
  headline: 'Controlled holdout split result (80:20 stratified)',
  note: 'Measured in a reproduced training experiment on a random 80:20 stratified holdout split of the 4,093-sample dataset. Independent cross-user and real-world accuracy across unseen signers, backgrounds, lighting, and camera viewpoints has not been established.',
};

export const TECH_STACK = [
  'React',
  'TypeScript',
  'Python',
  'FastAPI',
  'MediaPipe',
  'OpenCV',
  'Scikit-learn',
  'NumPy',
  'Pandas',
  'Joblib',
  'Vercel',
];

export const GESTURE_CLASSES: GestureSpec[] = [
  {
    id: 'A',
    label: 'A',
    category: 'alphabet',
    postureNote: 'Closed fist with four fingers curled inward and thumb upright along the index knuckle.',
    points: [
      [100, 194],
      [72, 172], [58, 144], [54, 118], [56, 94],
      [82, 120], [82, 142], [82, 162], [84, 176],
      [100, 116], [100, 142], [100, 162], [100, 176],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Up (side)', index: 'Curled', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'B',
    label: 'B',
    category: 'alphabet',
    postureNote: 'Four fingers extended straight upward side-by-side; thumb tucked across the palm.',
    points: [
      [100, 194],
      [76, 174], [84, 152], [102, 142], [120, 138],
      [80, 116], [78, 82], [76, 52], [76, 26],
      [98, 112], [98, 76], [98, 44], [98, 18],
      [116, 116], [118, 82], [118, 50], [118, 24],
      [134, 124], [138, 96], [140, 70], [142, 46],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Extended', middle: 'Extended', ring: 'Extended', pinky: 'Extended' },
  },
  {
    id: 'C',
    label: 'C',
    category: 'alphabet',
    postureNote: 'Thumb and four fingers curved together to form an open C silhouette.',
    points: [
      [96, 194],
      [74, 172], [62, 148], [76, 134], [96, 128],
      [82, 112], [78, 78], [96, 54], [120, 56],
      [98, 108], [96, 74], [114, 52], [136, 56],
      [114, 114], [114, 82], [130, 62], [148, 66],
      [128, 124], [132, 96], [146, 80], [158, 84],
    ],
    fingerSummary: { thumb: 'Curved', index: 'Curved', middle: 'Curved', ring: 'Curved', pinky: 'Curved' },
  },
  {
    id: 'D',
    label: 'D',
    category: 'alphabet',
    postureNote: 'Index extended vertically while thumb meets middle, ring, and pinky tips in a closed loop.',
    points: [
      [100, 194],
      [76, 172], [68, 144], [84, 126], [104, 116],
      [82, 116], [82, 82], [82, 50], [82, 22],
      [102, 112], [108, 94], [108, 108], [104, 118],
      [118, 118], [120, 108], [114, 116], [106, 122],
      [134, 128], [130, 120], [120, 124], [108, 126],
    ],
    fingerSummary: { thumb: 'Pinched', index: 'Extended', middle: 'Loop', ring: 'Loop', pinky: 'Loop' },
  },
  {
    id: 'E',
    label: 'E',
    category: 'alphabet',
    postureNote: 'All four fingers hooked downward onto the tucked thumb along the lower palm.',
    depthNote: 'Thumb tucks inward beneath the four flexed fingertips.',
    occludedSegments: [2, 3],
    points: [
      [100, 194],
      [78, 174], [86, 154], [102, 146], [118, 146],
      [80, 118], [80, 98], [82, 122], [84, 138],
      [98, 114], [98, 94], [100, 120], [102, 138],
      [116, 118], [116, 98], [118, 122], [118, 140],
      [132, 126], [132, 110], [132, 128], [130, 142],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Hooked', middle: 'Hooked', ring: 'Hooked', pinky: 'Hooked' },
  },
  {
    id: 'F',
    label: 'F',
    category: 'alphabet',
    postureNote: 'Thumb and index tips pinch into an O ring while middle, ring, and pinky extend upward.',
    points: [
      [100, 194],
      [74, 172], [64, 144], [68, 116], [76, 98],
      [82, 118], [72, 96], [70, 92], [78, 98],
      [100, 112], [102, 76], [104, 44], [106, 20],
      [118, 116], [122, 82], [126, 50], [130, 26],
      [136, 126], [144, 96], [150, 70], [156, 48],
    ],
    fingerSummary: { thumb: 'Pinched', index: 'Pinched', middle: 'Extended', ring: 'Extended', pinky: 'Extended' },
  },
  {
    id: 'G',
    label: 'G',
    category: 'alphabet',
    postureNote: 'Index and thumb extend horizontally parallel to one another while remaining fingers curl.',
    points: [
      [142, 176],
      [126, 152], [102, 138], [74, 132], [44, 130],
      [106, 112], [78, 108], [52, 106], [26, 106],
      [112, 130], [126, 142], [134, 154], [136, 164],
      [120, 146], [132, 156], [138, 166], [140, 174],
      [128, 160], [138, 168], [142, 176], [144, 182],
    ],
    fingerSummary: { thumb: 'Sideways', index: 'Sideways', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'H',
    label: 'H',
    category: 'alphabet',
    postureNote: 'Index and middle fingers extend horizontally side-by-side; ring, pinky, and thumb remain tucked.',
    points: [
      [146, 178],
      [132, 162], [118, 148], [104, 144], [94, 146],
      [108, 108], [78, 104], [50, 102], [24, 102],
      [110, 126], [80, 124], [52, 122], [26, 122],
      [120, 144], [134, 154], [140, 164], [142, 172],
      [128, 158], [138, 166], [144, 174], [146, 180],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Sideways', middle: 'Sideways', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'I',
    label: 'I',
    category: 'alphabet',
    postureNote: 'Pinky finger extends straight upward; index, middle, and ring curl beneath the thumb.',
    points: [
      [100, 194],
      [74, 174], [78, 150], [98, 138], [114, 138],
      [82, 120], [82, 142], [82, 162], [84, 174],
      [100, 116], [100, 140], [100, 160], [100, 174],
      [118, 120], [118, 142], [118, 162], [118, 174],
      [136, 126], [140, 96], [144, 70], [148, 44],
    ],
    fingerSummary: { thumb: 'Across', index: 'Curled', middle: 'Curled', ring: 'Curled', pinky: 'Extended' },
  },
  {
    id: 'J',
    label: 'J',
    category: 'alphabet',
    postureNote: 'Pinky extended upward pose (standard ASL J traces a downward J curve in motion).',
    motionCaveat: 'Trained as a frame-by-frame pose class; full motion trajectory recognition is not implemented in the supplied recognition script.',
    points: [
      [100, 194],
      [74, 174], [78, 150], [98, 138], [114, 138],
      [82, 120], [82, 142], [82, 162], [84, 174],
      [100, 116], [100, 140], [100, 160], [100, 174],
      [118, 120], [118, 142], [118, 162], [118, 174],
      [136, 126], [142, 98], [148, 72], [154, 48],
    ],
    fingerSummary: { thumb: 'Across', index: 'Curled', middle: 'Curled', ring: 'Curled', pinky: 'Extended' },
  },
  {
    id: 'K',
    label: 'K',
    category: 'alphabet',
    postureNote: 'Index straight upward and middle angled forward in a V; thumb braces against the middle base joint.',
    points: [
      [100, 194],
      [76, 172], [82, 146], [92, 126], [98, 108],
      [82, 118], [80, 82], [78, 50], [76, 22],
      [100, 114], [108, 84], [116, 58], [124, 36],
      [118, 122], [118, 144], [118, 164], [118, 176],
      [134, 130], [134, 150], [132, 166], [130, 176],
    ],
    fingerSummary: { thumb: 'Braced', index: 'Extended', middle: 'Angled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'L',
    label: 'L',
    category: 'alphabet',
    postureNote: 'Index extended vertically and thumb extended horizontally at roughly 90°.',
    points: [
      [100, 194],
      [70, 178], [46, 168], [28, 160], [14, 152],
      [84, 118], [84, 82], [84, 50], [84, 22],
      [102, 118], [102, 142], [102, 162], [102, 176],
      [120, 122], [120, 146], [120, 164], [120, 176],
      [136, 130], [136, 150], [134, 166], [132, 176],
    ],
    fingerSummary: { thumb: 'Out 90°', index: 'Extended', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'M',
    label: 'M',
    category: 'alphabet',
    postureNote: 'Index, middle, and ring fingers fold downward over the tucked thumb; pinky remains curled.',
    depthNote: 'Thumb sits behind the three draped fingers (shown dashed).',
    occludedSegments: [2, 3],
    points: [
      [100, 194],
      [76, 174], [86, 154], [106, 150], [122, 156],
      [80, 118], [82, 138], [84, 158], [86, 172],
      [98, 114], [100, 136], [102, 158], [104, 172],
      [116, 118], [118, 138], [118, 158], [118, 172],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Under 3', index: 'Draped', middle: 'Draped', ring: 'Draped', pinky: 'Curled' },
  },
  {
    id: 'N',
    label: 'N',
    category: 'alphabet',
    postureNote: 'Index and middle fingers fold downward over the tucked thumb; ring and pinky remain curled.',
    depthNote: 'Thumb sits behind the index and middle fingers (shown dashed).',
    occludedSegments: [2, 3],
    points: [
      [100, 194],
      [76, 174], [86, 154], [100, 150], [112, 156],
      [80, 118], [82, 138], [84, 158], [86, 172],
      [98, 114], [100, 136], [102, 158], [104, 172],
      [118, 122], [118, 144], [118, 164], [118, 176],
      [134, 130], [134, 150], [132, 166], [130, 176],
    ],
    fingerSummary: { thumb: 'Under 2', index: 'Draped', middle: 'Draped', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'O',
    label: 'O',
    category: 'alphabet',
    postureNote: 'All four fingertips curve forward to meet the thumb tip in a continuous O loop.',
    points: [
      [100, 194],
      [74, 172], [62, 144], [68, 118], [84, 102],
      [82, 112], [74, 82], [80, 68], [88, 98],
      [100, 108], [94, 78], [98, 66], [94, 98],
      [118, 114], [114, 86], [114, 74], [100, 102],
      [132, 124], [128, 100], [122, 88], [104, 106],
    ],
    fingerSummary: { thumb: 'Touching', index: 'Curved', middle: 'Curved', ring: 'Curved', pinky: 'Curved' },
  },
  {
    id: 'P',
    label: 'P',
    category: 'alphabet',
    postureNote: 'Downward-pitched K posture with index extended forward and middle finger angled downward.',
    points: [
      [128, 56],
      [114, 80], [98, 102], [88, 120], [82, 134],
      [96, 104], [74, 128], [54, 152], [36, 174],
      [112, 114], [108, 144], [104, 172], [100, 196],
      [128, 108], [136, 92], [136, 78], [132, 68],
      [140, 98], [146, 84], [144, 72], [138, 64],
    ],
    fingerSummary: { thumb: 'Braced', index: 'Forward', middle: 'Downward', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'Q',
    label: 'Q',
    category: 'alphabet',
    postureNote: 'Downward-angled G posture with thumb and index pointing straight toward the floor.',
    points: [
      [114, 42],
      [92, 64], [80, 92], [74, 122], [72, 154],
      [108, 104], [104, 134], [102, 162], [100, 188],
      [122, 98], [130, 82], [132, 68], [128, 58],
      [134, 92], [140, 78], [140, 66], [136, 56],
      [144, 86], [148, 74], [146, 62], [142, 54],
    ],
    fingerSummary: { thumb: 'Downward', index: 'Downward', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'R',
    label: 'R',
    category: 'alphabet',
    postureNote: 'Index and middle fingers extend upright and cross over one another; remaining fingers curled.',
    points: [
      [100, 194],
      [74, 174], [82, 150], [98, 138], [112, 140],
      [82, 118], [88, 84], [96, 52], [104, 24],
      [100, 114], [94, 82], [88, 52], [84, 26],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Crossed', middle: 'Crossed', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'S',
    label: 'S',
    category: 'alphabet',
    postureNote: 'Compact closed fist with the thumb wrapped horizontally across the front of the curled fingers.',
    depthNote: 'Thumb crosses in front of index and middle knuckles.',
    points: [
      [100, 194],
      [74, 172], [72, 146], [92, 136], [114, 138],
      [82, 120], [82, 144], [82, 164], [84, 176],
      [100, 116], [100, 142], [100, 162], [100, 176],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Across front', index: 'Curled', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'T',
    label: 'T',
    category: 'alphabet',
    postureNote: 'Closed fist with the thumb tip tucked upward between the index and middle fingers.',
    depthNote: 'Thumb braces behind the index finger and peeks between knuckles.',
    occludedSegments: [2],
    points: [
      [100, 194],
      [76, 174], [84, 150], [90, 132], [90, 112],
      [80, 118], [80, 142], [82, 162], [84, 176],
      [100, 116], [100, 142], [100, 162], [100, 176],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Between 1–2', index: 'Curled', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'U',
    label: 'U',
    category: 'alphabet',
    postureNote: 'Index and middle fingers extend vertically pressed together; ring and pinky remain curled.',
    points: [
      [100, 194],
      [76, 174], [84, 150], [102, 140], [114, 140],
      [86, 116], [86, 82], [86, 50], [86, 22],
      [98, 114], [98, 80], [98, 48], [98, 22],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Up (joined)', middle: 'Up (joined)', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'V',
    label: 'V',
    category: 'alphabet',
    postureNote: 'Index and middle fingers extend vertically and spread apart into a V shape.',
    points: [
      [100, 194],
      [76, 174], [84, 150], [102, 140], [114, 140],
      [84, 116], [78, 82], [72, 50], [66, 22],
      [100, 114], [106, 80], [112, 50], [118, 22],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Spread', middle: 'Spread', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'W',
    label: 'W',
    category: 'alphabet',
    postureNote: 'Index, middle, and ring fingers extend upright and spread; thumb holds the curled pinky.',
    points: [
      [100, 194],
      [76, 174], [88, 152], [108, 142], [126, 142],
      [82, 118], [74, 84], [68, 52], [62, 26],
      [100, 114], [100, 78], [100, 46], [100, 18],
      [118, 118], [124, 84], [130, 54], [136, 28],
      [134, 128], [132, 140], [128, 146], [124, 146],
    ],
    fingerSummary: { thumb: 'Pinched', index: 'Spread', middle: 'Spread', ring: 'Spread', pinky: 'Curled' },
  },
  {
    id: 'X',
    label: 'X',
    category: 'alphabet',
    postureNote: 'Index finger raised and bent into a sharp hook at the middle joint; all other fingers closed.',
    points: [
      [100, 194],
      [74, 174], [76, 148], [94, 138], [110, 140],
      [82, 118], [80, 82], [64, 92], [68, 114],
      [100, 116], [100, 142], [100, 162], [100, 176],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Hooked', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'Y',
    label: 'Y',
    category: 'alphabet',
    postureNote: 'Thumb and pinky extend outward symmetrically while the three middle fingers curl inward.',
    points: [
      [100, 194],
      [72, 176], [52, 152], [36, 130], [22, 110],
      [82, 120], [82, 142], [82, 162], [84, 174],
      [100, 116], [100, 140], [100, 160], [100, 174],
      [118, 120], [118, 142], [118, 162], [118, 174],
      [136, 128], [148, 102], [158, 78], [168, 56],
    ],
    fingerSummary: { thumb: 'Outward', index: 'Curled', middle: 'Curled', ring: 'Curled', pinky: 'Outward' },
  },
  {
    id: 'Z',
    label: 'Z',
    category: 'alphabet',
    postureNote: 'Index extended forward/upward pose (standard ASL Z traces a Z path in space).',
    motionCaveat: 'Trained as a frame-by-frame pose class; full motion trajectory recognition is not implemented in the supplied recognition script.',
    points: [
      [100, 194],
      [74, 174], [80, 150], [96, 138], [110, 140],
      [84, 118], [86, 86], [88, 56], [92, 32],
      [100, 116], [100, 142], [100, 162], [100, 176],
      [118, 120], [118, 144], [118, 164], [118, 176],
      [134, 128], [134, 148], [132, 164], [130, 176],
    ],
    fingerSummary: { thumb: 'Tucked', index: 'Pointing', middle: 'Curled', ring: 'Curled', pinky: 'Curled' },
  },
  {
    id: 'THANK YOU',
    label: 'THANK YOU',
    category: 'vocabulary',
    postureNote: 'Flat open-hand posture (standard ASL THANK YOU moves outward from the chin).',
    motionCaveat: 'Included in the 28-class frame-by-frame model; full dynamic movement recognition is not implemented in the supplied script.',
    points: [
      [100, 194],
      [72, 174], [54, 152], [40, 132], [30, 112],
      [80, 116], [78, 82], [77, 50], [76, 24],
      [98, 112], [98, 76], [98, 42], [98, 16],
      [116, 116], [118, 82], [120, 50], [120, 24],
      [134, 124], [140, 96], [144, 68], [148, 44],
    ],
    fingerSummary: { thumb: 'Open', index: 'Extended', middle: 'Extended', ring: 'Extended', pinky: 'Extended' },
  },
  {
    id: 'I LOVE YOU',
    label: 'I LOVE YOU',
    category: 'vocabulary',
    postureNote: 'Thumb, index, and pinky extended simultaneously while middle and ring fingers curl to palm.',
    points: [
      [100, 194],
      [74, 176], [56, 148], [38, 124], [24, 102],
      [78, 118], [76, 84], [75, 54], [74, 28],
      [98, 115], [99, 136], [100, 156], [100, 170],
      [118, 120], [118, 142], [116, 160], [114, 172],
      [136, 130], [146, 102], [156, 76], [164, 52],
    ],
    fingerSummary: { thumb: 'Outward', index: 'Extended', middle: 'Curled', ring: 'Curled', pinky: 'Extended' },
  },
];

export const HERO_PRESET_DETAILS: HeroPresetMeta[] = [
  {
    id: 'I LOVE YOU',
    sampleAnglesDeg: [
      ['Index PIP (5-6-7)', 176],
      ['Middle PIP (9-10-11)', 34],
      ['Pinky PIP (17-18-19)', 173],
    ],
    sampleDistancesNorm: [
      ['d(0→8) Index tip', 1.00],
      ['d(0→12) Middle tip', 0.28],
      ['d(0→20) Pinky tip', 0.94],
    ],
    illustrativeScores: [
      { label: 'I LOVE YOU', score: 0.96 },
      { label: 'Y', score: 0.03 },
      { label: 'L', score: 0.01 },
    ],
  },
  {
    id: 'A',
    sampleAnglesDeg: [
      ['Thumb IP (2-3-4)', 168],
      ['Index PIP (5-6-7)', 31],
      ['Ring PIP (13-14-15)', 28],
    ],
    sampleDistancesNorm: [
      ['d(0→4) Thumb tip', 1.00],
      ['d(0→8) Index tip', 0.24],
      ['d(0→16) Ring tip', 0.23],
    ],
    illustrativeScores: [
      { label: 'A', score: 0.94 },
      { label: 'S', score: 0.04 },
      { label: 'E', score: 0.02 },
    ],
  },
  {
    id: 'B',
    sampleAnglesDeg: [
      ['Thumb MCP (1-2-3)', 118],
      ['Index PIP (5-6-7)', 177],
      ['Middle PIP (9-10-11)', 178],
    ],
    sampleDistancesNorm: [
      ['d(0→4) Thumb tip', 0.34],
      ['d(0→12) Middle tip', 1.00],
      ['d(0→20) Pinky tip', 0.88],
    ],
    illustrativeScores: [
      { label: 'B', score: 0.95 },
      { label: 'THANK YOU', score: 0.03 },
      { label: 'U', score: 0.02 },
    ],
  },
  {
    id: 'L',
    sampleAnglesDeg: [
      ['Thumb IP (2-3-4)', 175],
      ['Index PIP (5-6-7)', 179],
      ['Middle PIP (9-10-11)', 29],
    ],
    sampleDistancesNorm: [
      ['d(0→4) Thumb tip', 0.56],
      ['d(0→8) Index tip', 1.00],
      ['d(0→12) Middle tip', 0.22],
    ],
    illustrativeScores: [
      { label: 'L', score: 0.97 },
      { label: 'D', score: 0.02 },
      { label: 'I LOVE YOU', score: 0.01 },
    ],
  },
  {
    id: 'THANK YOU',
    sampleAnglesDeg: [
      ['Thumb MCP (1-2-3)', 172],
      ['Index PIP (5-6-7)', 178],
      ['Pinky PIP (17-18-19)', 175],
    ],
    sampleDistancesNorm: [
      ['d(0→4) Thumb tip', 0.62],
      ['d(0→12) Middle tip', 1.00],
      ['d(0→20) Pinky tip', 0.91],
    ],
    illustrativeScores: [
      { label: 'THANK YOU', score: 0.91 },
      { label: 'B', score: 0.07 },
      { label: 'W', score: 0.02 },
    ],
  },
];
