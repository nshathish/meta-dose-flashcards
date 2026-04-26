import type { ClassCode, ClassOption, DrugClassOption } from '@/types/drugs';

export const CLASS_FILTERS: ClassOption[] = [
  { code: 'all', label: 'All' },
  { code: '1a', label: 'Class 1a' },
  { code: '1b', label: 'Class 1b' },
  { code: '1c', label: 'Class 1c' },
  { code: '2', label: 'Class 2 \u03b2' },
  { code: '3', label: 'Class 3 K\u207A' },
  { code: '4', label: 'Class 4 Ca\u00B2\u207A' },
  { code: 'other', label: 'Others' },
];

export const DRUG_CLASS_OPTIONS: DrugClassOption[] = [
  {
    code: '1a',
    label: 'Class 1a \u00b7 Na\u207A blocker (intermediate)',
    color: '#f59e0b',
  },
  {
    code: '1b',
    label: 'Class 1b \u00b7 Na\u207A blocker (fast)',
    color: '#22c55e',
  },
  {
    code: '1c',
    label: 'Class 1c \u00b7 Na\u207A blocker (slow)',
    color: '#38bdf8',
  },
  { code: '2', label: 'Class 2 \u00b7 Beta blocker', color: '#a855f7' },
  { code: '3', label: 'Class 3 \u00b7 K\u207A blocker', color: '#8b5cf6' },
  {
    code: '4',
    label: 'Class 4 \u00b7 Ca\u00B2\u207A blocker',
    color: '#22c55e',
  },
  { code: 'other', label: 'Other', color: '#ec4899' },
];

export const CLASS_NAME_MAP: Record<ClassCode, string> = {
  '1a': 'Class 1a',
  '1b': 'Class 1b',
  '1c': 'Class 1c',
  '2': 'Class 2',
  '3': 'Class 3',
  '4': 'Class 4',
  other: 'Other',
};

export const CLASS_FULL_MAP: Record<ClassCode, string> = {
  '1a': 'Class 1a \u00b7 Sodium channel blocker (intermediate)',
  '1b': 'Class 1b \u00b7 Sodium channel blocker (fast on-off)',
  '1c': 'Class 1c \u00b7 Sodium channel blocker (slow on-off)',
  '2': 'Class 2 \u00b7 Beta blocker',
  '3': 'Class 3 \u00b7 Potassium channel blocker',
  '4': 'Class 4 \u00b7 Calcium channel blocker',
  other: 'Other \u00b7 Anti-dysrhythmic',
};

