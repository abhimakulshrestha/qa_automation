import React, { createContext, useContext, useState, ReactNode } from 'react';
import { AppState, DocumentFile, TestCase, Page } from '../types';

interface AppContextType extends AppState {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  addDocument: (file: File) => Promise<void>;
  setHtmlFile: (file: File | null) => Promise<void>;
  removeDocument: (id: string) => void;
  buildKnowledgeBase: () => void;
  setTestCases: (cases: TestCase[]) => void;
  updateTestCaseScript: (id: string, script: string) => void;
  selectTestCase: (id: string | null) => void;
  reset: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<Page>(Page.INGESTION);
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [htmlFile, setHtmlFileState] = useState<DocumentFile | null>(null);
  const [isKnowledgeBaseBuilt, setIsKnowledgeBaseBuilt] = useState(false);
  const [testCases, setTestCasesState] = useState<TestCase[]>([]);
  const [selectedTestCaseId, setSelectedTestCaseId] = useState<string | null>(null);

  const addDocument = async (file: File) => {
    try {
      const content = await readFileAsText(file);
      const newDoc: DocumentFile = {
        id: Math.random().toString(36).substring(7),
        name: file.name,
        content,
        type: 'support'
      };
      setDocuments(prev => [...prev, newDoc]);
    } catch (e) {
      console.error("Failed to read file", e);
    }
  };

  const setHtmlFile = async (file: File | null) => {
    if (!file) {
      setHtmlFileState(null);
      return;
    }
    try {
      const content = await readFileAsText(file);
      const newDoc: DocumentFile = {
        id: 'html-target',
        name: file.name,
        content,
        type: 'html'
      };
      setHtmlFileState(newDoc);
    } catch (e) {
      console.error("Failed to read HTML file", e);
    }
  };

  const removeDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const buildKnowledgeBase = () => {
    // Simulating vector DB ingestion latency
    setTimeout(() => {
      setIsKnowledgeBaseBuilt(true);
      setCurrentPage(Page.TEST_GENERATION);
    }, 1500);
  };

  const setTestCases = (cases: TestCase[]) => {
    setTestCasesState(cases);
  };

  const updateTestCaseScript = (id: string, script: string) => {
    setTestCasesState(prev => prev.map(tc => tc.id === id ? { ...tc, script } : tc));
  };

  const selectTestCase = (id: string | null) => {
    setSelectedTestCaseId(id);
  };

  const reset = () => {
    setDocuments([]);
    setHtmlFileState(null);
    setIsKnowledgeBaseBuilt(false);
    setTestCasesState([]);
    setSelectedTestCaseId(null);
    setCurrentPage(Page.INGESTION);
  };

  return (
    <AppContext.Provider value={{
      currentPage,
      setCurrentPage,
      documents,
      htmlFile,
      isKnowledgeBaseBuilt,
      testCases,
      selectedTestCaseId,
      addDocument,
      setHtmlFile,
      removeDocument,
      buildKnowledgeBase,
      setTestCases,
      updateTestCaseScript,
      selectTestCase,
      reset
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within an AppProvider");
  return context;
};
