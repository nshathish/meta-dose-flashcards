export type ClassCode = '1a' | '1b' | '1c' | '2' | '3' | '4' | 'other';

export interface Drug {
  id: string;
  name: string;
  classCode: ClassCode;
  className: string;
  fullClass: string;
  moa: string;
  image: string;
  hint: string;
  sub: string;
  cue?: string;
  color: string;
  emoji?: string;
  userAdded?: boolean;
  createdAt?: string;
}

export const BUILTIN_DRUGS: Drug[] = [
  {
    id: 'disopyramide',
    name: 'Disopyramide',
    classCode: '1a',
    className: 'Class 1a',
    fullClass: 'Class 1a \u00b7 Sodium channel blocker (intermediate)',
    moa: 'Blocks Na\u207A channels \u00b7 prolongs action potential',
    image:
      'https://images.unsplash.com/photo-1714697337462-73ab38b9142e?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwxfHxweXJhbWlkJTIwZGVzZXJ0fGVufDB8fHx8MTc3NzE0ODQxOXww&ixlib=rb-4.1.0&q=85',
    hint: 'A giant pyramid',
    sub: 'Standing alone in the desert',
    cue: 'DISO-PYRAMID',
    color: '#f59e0b',
  },
  {
    id: 'lidocaine',
    name: 'Lidocaine',
    classCode: '1b',
    className: 'Class 1b',
    fullClass: 'Class 1b \u00b7 Sodium channel blocker (fast on-off)',
    moa: 'Blocks Na\u207A channels \u00b7 shortens action potential',
    image:
      'https://images.pexels.com/photos/7789686/pexels-photo-7789686.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    hint: 'Numb at the dentist',
    sub: 'The classic local anesthetic',
    cue: 'Local anesthetic = the dentist\u2019s drug',
    color: '#22c55e',
  },
  {
    id: 'flecainide',
    name: 'Flecainide',
    classCode: '1c',
    className: 'Class 1c',
    fullClass: 'Class 1c \u00b7 Sodium channel blocker (slow on-off)',
    moa: 'Strongly blocks Na\u207A channels \u00b7 little effect on AP duration',
    image:
      'https://images.pexels.com/photos/36069718/pexels-photo-36069718.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    hint: 'Snowflakes falling',
    sub: 'Tiny white specks in the air',
    cue: 'FLECks of snow',
    color: '#38bdf8',
  },
  {
    id: 'propranolol',
    name: 'Propranolol',
    classCode: '2',
    className: 'Class 2',
    fullClass: 'Class 2 \u00b7 Beta blocker (non-selective)',
    moa: 'Blocks \u03B2\u2081 & \u03B2\u2082 \u00b7 slows SA/AV node',
    image:
      'https://images.unsplash.com/photo-1774967550635-182fb37cf31f?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA3MDR8MHwxfHNlYXJjaHwxfHx0aGVhdGVyJTIwc3BvdGxpZ2h0fGVufDB8fHx8MTc3NzE0ODQzMnww&ixlib=rb-4.1.0&q=85',
    hint: 'Spotlight on the stage',
    sub: 'The performer\u2019s secret for stage fright',
    cue: 'PRO performer \u00b7 stage fright',
    color: '#a855f7',
  },
  {
    id: 'metoprolol',
    name: 'Metoprolol',
    classCode: '2',
    className: 'Class 2',
    fullClass: 'Class 2 \u00b7 Beta blocker (\u03B2\u2081-selective)',
    moa: 'Selectively blocks \u03B2\u2081 \u00b7 slows heart rate',
    image:
      'https://images.unsplash.com/photo-1665892460007-b90f0fe4d6cf?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NjZ8MHwxfHNlYXJjaHwyfHxzdWJ3YXklMjBtZXRyb3xlbnwwfHx8fDE3NzcxNDg0MzZ8MA&ixlib=rb-4.1.0&q=85',
    hint: 'Subway slowing into the station',
    sub: 'A train pulling onto the heart line',
    cue: 'METRO train \u2192 cardio-selective',
    color: '#a855f7',
  },
  {
    id: 'amiodarone',
    name: 'Amiodarone',
    classCode: '3',
    className: 'Class 3',
    fullClass: 'Class 3 \u00b7 Potassium channel blocker',
    moa: 'Blocks K\u207A channels \u00b7 prolongs repolarization & QT',
    image:
      'https://images.pexels.com/photos/32292065/pexels-photo-32292065.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    hint: 'A thyroid-shaped butterfly',
    sub: 'Iodine-rich wings \u2192 thyroid trouble',
    cue: 'I-ODINE in the name',
    color: '#8b5cf6',
  },
  {
    id: 'sotalol',
    name: 'Sotalol',
    classCode: '3',
    className: 'Class 3',
    fullClass: 'Class 3 \u00b7 K\u207A blocker + non-selective \u03B2-blocker',
    moa: 'Blocks K\u207A channels & \u03B2-receptors',
    image:
      'https://images.unsplash.com/photo-1559142843-9626389c6438?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1Nzd8MHwxfHNlYXJjaHwyfHxnaXJhZmZlJTIwdGFsbHxlbnwwfHx8fDE3NzcxNDg0NDV8MA&ixlib=rb-4.1.0&q=85',
    hint: 'A towering giraffe',
    sub: 'Standing tall on the savanna',
    cue: 'SO-TALL giraffe',
    color: '#8b5cf6',
  },
  {
    id: 'verapamil',
    name: 'Verapamil',
    classCode: '4',
    className: 'Class 4',
    fullClass: 'Class 4 \u00b7 Calcium channel blocker (non-dihydropyridine)',
    moa: 'Blocks Ca\u00B2\u207A channels \u00b7 slows AV node',
    image:
      'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAxODF8MHwxfHNlYXJjaHwyfHxhbG9lJTIwdmVyYSUyMHBsYW50fGVufDB8fHx8MTc3NzE0ODQ0OXww&ixlib=rb-4.1.0&q=85',
    hint: 'Aloe vera leaves',
    sub: 'A soothing green succulent',
    cue: 'Aloe VERA \u2192 verapamil',
    color: '#22c55e',
  },
  {
    id: 'diltiazem',
    name: 'Diltiazem',
    classCode: '4',
    className: 'Class 4',
    fullClass: 'Class 4 \u00b7 Calcium channel blocker (non-dihydropyridine)',
    moa: 'Blocks Ca\u00B2\u207A channels \u00b7 slows AV node',
    image:
      'https://images.pexels.com/photos/13513581/pexels-photo-13513581.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    hint: 'A sparkling diamond',
    sub: 'A crystal of pure carbon',
    cue: 'Diamond crystal \u2192 calcium crystal',
    color: '#22c55e',
  },
  {
    id: 'digoxin',
    name: 'Digoxin',
    classCode: 'other',
    className: 'Other',
    fullClass: 'Other \u00b7 Cardiac glycoside',
    moa: 'Blocks Na\u207A/K\u207A-ATPase \u2192 \u2191 intracellular Ca\u00B2\u207A',
    image:
      'https://images.pexels.com/photos/17969539/pexels-photo-17969539.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940',
    hint: 'Foxglove flowers',
    sub: 'Purple bells from the forest floor',
    cue: 'Digitalis purpurea \u2192 dig it up',
    color: '#ec4899',
  },
];

export interface ClassOption {
  code: ClassCode | 'all';
  label: string;
}

export const CLASS_FILTERS: ClassOption[] = [
  { code: 'all', label: 'All' },
  { code: '1a', label: 'Class 1a' },
  { code: '1b', label: 'Class 1b' },
  { code: '1c', label: 'Class 1c' },
  { code: '2', label: 'Class 2 \u03B2' },
  { code: '3', label: 'Class 3 K\u207A' },
  { code: '4', label: 'Class 4 Ca\u00B2\u207A' },
  { code: 'other', label: 'Others' },
];
