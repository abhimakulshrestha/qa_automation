import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { generateSeleniumScript } from '../services/geminiService';

export const ScriptGenerationPage: React.FC = () => {
  const { testCases, htmlFile, documents, updateTestCaseScript, selectedTestCaseId, selectTestCase } = useApp();
  const [isGenerating, setIsGenerating] = useState(false);

  // Auto-select first test case if none selected
  useEffect(() => {
    if (!selectedTestCaseId && testCases.length > 0) {
      selectTestCase(testCases[0].id);
    }
  }, [selectedTestCaseId, testCases, selectTestCase]);

  const selectedCase = testCases.find(tc => tc.id === selectedTestCaseId);

  const handleGenerateScript = async () => {
    if (!selectedCase || !htmlFile) return;
    setIsGenerating(true);
    try {
      const script = await generateSeleniumScript(selectedCase, htmlFile, documents);
      updateTestCaseScript(selectedCase.id, script);
    } catch (e) {
      console.error("Script Gen Error", e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (selectedCase?.script) {
      navigator.clipboard.writeText(selectedCase.script);
    }
  };

  if (testCases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-500">
        <h2 className="text-xl font-semibold mb-2">No Test Cases Available</h2>
        <p>Please go to the Test Generator and create a test plan first.</p>
      </div>
    );
  }

  return (
    <div className="h-full flex gap-6 max-w-6xl mx-auto overflow-hidden">
      {/* Left Panel: List of Test Cases */}
      <div className="w-1/3 bg-white rounded-xl border border-gray-200 flex flex-col shadow-sm">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-bold text-gray-800">Select Test Case</h2>
        </div>
        <div className="overflow-y-auto p-2 space-y-2 flex-1 custom-scrollbar">
          {testCases.map(tc => (
            <button
              key={tc.id}
              onClick={() => selectTestCase(tc.id)}
              className={`w-full text-left p-3 rounded-lg border transition-all duration-200
                ${selectedTestCaseId === tc.id 
                  ? 'border-indigo-500 bg-indigo-50 shadow-sm' 
                  : 'border-transparent hover:bg-gray-50'}
              `}
            >
              <div className="flex justify-between items-center mb-1">
                <span className={`text-xs font-mono font-bold px-1.5 py-0.5 rounded ${selectedTestCaseId === tc.id ? 'bg-indigo-200 text-indigo-800' : 'bg-gray-200 text-gray-600'}`}>
                  {tc.id}
                </span>
                {tc.script && (
                  <span className="text-[10px] font-semibold text-green-600 bg-green-100 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> Script Ready
                  </span>
                )}
              </div>
              <p className={`text-sm font-medium line-clamp-2 ${selectedTestCaseId === tc.id ? 'text-indigo-900' : 'text-gray-700'}`}>
                {tc.scenario}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Right Panel: Details & Script */}
      <div className="w-2/3 flex flex-col gap-4 h-full overflow-hidden">
        {selectedCase ? (
          <>
            {/* Test Case Details Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm shrink-0">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 flex items-center gap-3">
                    {selectedCase.id}
                    <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {selectedCase.feature}
                    </span>
                  </h2>
                </div>
                <button
                  onClick={handleGenerateScript}
                  disabled={isGenerating}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium shadow transition-colors disabled:bg-indigo-300 flex items-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                         <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                         <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                      {selectedCase.script ? 'Regenerate Script' : 'Generate Script'}
                    </>
                  )}
                </button>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-700"><span className="font-semibold">Scenario:</span> {selectedCase.scenario}</p>
                <p className="text-sm text-gray-700"><span className="font-semibold">Expected Result:</span> {selectedCase.expectedResult}</p>
              </div>
            </div>

            {/* Code Viewer */}
            <div className="flex-1 bg-slate-900 rounded-xl border border-slate-700 shadow-lg overflow-hidden flex flex-col min-h-0">
              <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
                <span className="text-xs font-mono text-slate-400">selenium_test_{selectedCase.id.toLowerCase()}.py</span>
                {selectedCase.script && (
                  <button onClick={handleCopy} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                    Copy
                  </button>
                )}
              </div>
              <div className="flex-1 overflow-auto p-4 custom-scrollbar">
                {selectedCase.script ? (
                  <pre className="font-mono text-sm text-green-400 leading-relaxed whitespace-pre-wrap">
                    {selectedCase.script}
                  </pre>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-slate-600">
                    <svg className="w-12 h-12 mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                    </svg>
                    <p className="text-sm">Click "Generate Script" to build the automation code.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            Select a test case to view details
          </div>
        )}
      </div>
    </div>
  );
};