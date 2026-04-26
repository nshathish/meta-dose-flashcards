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
