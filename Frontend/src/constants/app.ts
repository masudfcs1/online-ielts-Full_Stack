export const APP_NAME = import.meta.env.VITE_APP_NAME || 'ScholarBand IELTS';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const ASSET_BASE_URL = import.meta.env.VITE_ASSET_BASE_URL || '';

export const QUESTION_TYPE_LABELS: Record<string, string> = {
  MULTIPLE_CHOICE: 'Multiple Choice',
  MULTIPLE_SELECTION: 'Multiple Selection',
  TRUE_FALSE_NOT_GIVEN: 'True / False / Not Given',
  YES_NO_NOT_GIVEN: 'Yes / No / Not Given',
  MATCHING_HEADINGS: 'Matching Headings',
  MATCHING_INFORMATION: 'Matching Information',
  MATCHING_FEATURES: 'Matching Features',
  MATCHING_SENTENCE_ENDINGS: 'Matching Sentence Endings',
  SENTENCE_COMPLETION: 'Sentence Completion',
  SUMMARY_COMPLETION: 'Summary Completion',
  NOTE_COMPLETION: 'Note Completion',
  TABLE_COMPLETION: 'Table Completion',
  FLOW_CHART_COMPLETION: 'Flow-chart Completion',
  DIAGRAM_LABEL_COMPLETION: 'Diagram Label Completion',
  SHORT_ANSWER: 'Short Answer Questions',
  LIST_SELECTION: 'List Selection',
  FORM_COMPLETION: 'Form Completion',
  MAP_DIAGRAM_LABELLING: 'Map / Plan / Diagram Labelling',
};

export const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Administrator',
  MANAGER: 'Content Manager',
  EMPLOYEE: 'Staff / Evaluator',
  USER: 'Student',
};

export const OFFICIAL_AI_DISCLAIMER =
  'Illustrative AI estimate aligned with Cambridge IELTS public band descriptors. It is a preparation aid and does not constitute an official IELTS score.';
