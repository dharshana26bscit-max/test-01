export const CATEGORIES = [
  {
    id: 'Ramp',
    label: 'Ramp',
    shortLabel: 'Ramp',
    description: 'Curb cuts, wheelchair slopes, handrails',
    color: '#1565C0',
    bg: '#E3F2FD',
    samplePhoto: '/images/issue-ramp.jpg',
  },
  {
    id: 'Road',
    label: 'Road',
    shortLabel: 'Road',
    description: 'Potholes, crossings, curb height, signals',
    color: '#0D47A1',
    bg: '#E8EAF6',
    samplePhoto: '/images/issue-road.jpg',
  },
  {
    id: 'Footpath',
    label: 'Footpath',
    shortLabel: 'Footpath',
    description: 'Broken tiles, obstructions, tactile paving',
    color: '#0277BD',
    bg: '#E1F5FE',
    samplePhoto: '/images/issue-footpath.jpg',
  },
  {
    id: 'Public Toilet',
    label: 'Public Toilet',
    shortLabel: 'Toilet',
    description: 'Accessible stalls, grab bars, door width',
    color: '#00695C',
    bg: '#E0F2F1',
    samplePhoto: '/images/issue-toilet.jpg',
  },
  {
    id: 'Transport',
    label: 'Transport',
    shortLabel: 'Transport',
    description: 'Bus stops, boarding gaps, shelter seating',
    color: '#1E40AF',
    bg: '#DBEAFE',
    samplePhoto: '/images/issue-transport.jpg',
  },
];

export const STATUSES = [
  {
    id: 'Pending',
    label: 'Pending',
    description: 'Reported and awaiting municipal review',
    step: 0,
  },
  {
    id: 'In Progress',
    label: 'In Progress',
    description: 'Assigned to field team; repair underway',
    step: 1,
  },
  {
    id: 'Resolved',
    label: 'Resolved',
    description: 'Fix completed and verified in neighbourhood',
    step: 2,
  },
];

export const URGENCIES = [
  {
    id: 'Low',
    label: 'Low',
    hint: 'Minor inconvenience',
  },
  {
    id: 'Medium',
    label: 'Medium',
    hint: 'Affects daily travel',
  },
  {
    id: 'High',
    label: 'High',
    hint: 'Blocks access',
  },
  {
    id: 'Critical',
    label: 'Critical',
    hint: 'Immediate safety hazard',
  },
];

export const LANDMARK_PRESETS = [
  'MG Road Junction',
  'Green Park Entrance',
  'Central Bus Stop #4',
  'Community Library Gate',
  'Oak Street Market',
  'Station Footbridge East',
];

export const STREET_CHECKLIST = [
  {
    id: 'sidewalk-width',
    group: 'Footpath & Sidewalk',
    category: 'Footpath',
    question: 'Is the footpath wide enough (at least 1.5m) for a wheelchair or stroller?',
    tip: 'Narrow paths force people onto busy roads.',
    recommendation: 'Request footpath widening or removal of encroachments blocking the walking path.',
    reportTitle: 'Narrow footpath obstructing wheelchair access',
  },
  {
    id: 'sidewalk-surface',
    group: 'Footpath & Sidewalk',
    category: 'Footpath',
    question: 'Are paving tiles flat, unbroken, and free of tripping hazards?',
    tip: 'Check for tree-root lifts, loose slabs, and deep cracks.',
    recommendation: 'Log broken slab locations with photos so maintenance crews can re-level the surface.',
    reportTitle: 'Broken and uneven paving tiles on footpath',
  },
  {
    id: 'curb-ramp',
    group: 'Ramps & Crossings',
    category: 'Ramp',
    question: 'Do street corners have gentle, unobstructed curb ramps?',
    tip: 'A smooth lip and slip-resistant slope make crossings safe.',
    recommendation: 'Submit a Ramp report advocating for a flush curb cut at every junction.',
    reportTitle: 'Missing or steep curb ramp at intersection',
  },
  {
    id: 'road-crossing',
    group: 'Ramps & Crossings',
    category: 'Road',
    question: 'Are pedestrian crossings clearly marked with safe crossing time?',
    tip: 'Look for faded zebra paint, potholes, or missing audio beepers.',
    recommendation: 'Request high-visibility crossing repainting and road surface patching.',
    reportTitle: 'Damaged or faded pedestrian road crossing',
  },
  {
    id: 'tactile-paving',
    group: 'Lighting & Wayfinding',
    category: 'Footpath',
    question: 'Is tactile guiding paving present and continuous for visually impaired pedestrians?',
    tip: 'Textured yellow/ridged tiles should guide safely to crossings and stops.',
    recommendation: 'Flag missing tactile strips near junctions and bus shelters.',
    reportTitle: 'Missing tactile paving tiles along street',
  },
  {
    id: 'lighting',
    group: 'Lighting & Wayfinding',
    category: 'Road',
    question: 'Is the street well-lit at night with clear, readable signs?',
    tip: 'Dim crossings increase fall and traffic risks after sunset.',
    recommendation: 'Ask the ward office to repair dark streetlights and clear overhanging branches.',
    reportTitle: 'Poor street lighting near pedestrian walkway',
  },
  {
    id: 'bus-stop',
    group: 'Transit & Public Access',
    category: 'Transport',
    question: 'Does the nearest bus stop have level boarding space and seating?',
    tip: 'Riders should reach the shelter and board without stepping over drains or gaps.',
    recommendation: 'Report uneven boarding zones, blocked shelters, or missing benches.',
    reportTitle: 'Inaccessible bus stop boarding edge',
  },
  {
    id: 'public-toilet',
    group: 'Transit & Public Access',
    category: 'Public Toilet',
    question: 'Is there an accessible public toilet nearby with step-free entry and signage?',
    tip: 'Look for clear blue accessibility symbols, wide doors, and grab rails.',
    recommendation: 'Report locked, poorly signed, or step-blocked accessible restrooms.',
    reportTitle: 'Accessible public toilet needs signage or maintenance',
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
export const STATUS_MAP = Object.fromEntries(STATUSES.map((s) => [s.id, s]));
export const URGENCY_MAP = Object.fromEntries(URGENCIES.map((u) => [u.id, u]));

export const STATUS_ORDER = { Pending: 0, 'In Progress': 1, Resolved: 2 };
export const URGENCY_ORDER = { Critical: 4, High: 3, Medium: 2, Low: 1 };
