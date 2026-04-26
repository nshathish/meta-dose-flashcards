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

export interface DrugFormState {
  name: string;
  classCode: ClassCode;
  moa: string;
  image: string;
  hint: string;
  sub: string;
  cue: string;
}

export interface DrugClassOption {
  code: ClassCode;
  label: string;
  color: string;
}

