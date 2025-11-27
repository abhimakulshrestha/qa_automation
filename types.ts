export enum Page {
  INGESTION = 'INGESTION',
  TEST_GENERATION = 'TEST_GENERATION',
  SCRIPT_GENERATION = 'SCRIPT_GENERATION',
}

export interface DocumentFile {
  id: string;
  name: string;
  content: string;
  type: 'support' | 'html';
}

export interface TestCase {
  id: string;
  feature: string;
  scenario: string;
  expectedResult: string;
  groundedIn: string;
  script?: string; // The generated python script
}

export interface TestPlan {
  testCases: TestCase[];
}

export interface AppState {
  documents: DocumentFile[];
  htmlFile: DocumentFile | null;
  isKnowledgeBaseBuilt: boolean;
  testCases: TestCase[];
  selectedTestCaseId: string | null;
}

export type TestGenStatus = 'idle' | 'generating' | 'complete' | 'error';
export type ScriptGenStatus = 'idle' | 'generating' | 'complete' | 'error';
