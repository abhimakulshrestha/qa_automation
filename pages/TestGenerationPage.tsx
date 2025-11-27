import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateTestCases } from '../services/geminiService';
import { Page } from '../types';

export const TestGenerationPage: React.FC = () => {
  const { documents, htmlFile, setTestCases, testCases, setCurrentPage, selectTestCase } = useApp();
  const [prompt, setPrompt] = useState("Generate all positive and negative test cases for the discount code feature.");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!htmlFile) return;
    setIsLoading(true);
    setError(null);
    try {
      const results = await generateTestCases(documents, htmlFile, prompt);
      setTestCases(results);
    } catch (err: any) {
      setError(err.message || "Failed to generate test cases. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-4rem)] flex flex-col">
      <div className="mb-6 shrink-0">
        <h1 className="text-3xl font-bold text-gray-900">Test Case Agent</h1>
        <p className="text-gray-600 mt-1">Ask the agent to generate test scenarios based on the ingested knowledge base.</p>
      </div>

      {/* Input Area */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6 shrink-0">
        <div className="flex gap-4">
          <div className="grow">
            <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">Agent Prompt</label>
            <input
              id="prompt"
              type="text"
              className="w-full rounded-lg border-gray-300 border p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-shadow"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="E.g., Generate boundary value tests for the payment form..."
              disabled={isLoading}
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className={`
                px-6 py-3 rounded-lg font-semibold text-white shadow-md transition-all
                ${isLoading || !prompt.trim() ? 'bg-indigo-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:scale-105 active:scale-95'}
              `}
            >
              {isLoading ? 'Thinking...' : 'Generate Test Cases'}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-3 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
            {error}
          </div>
        )}
      </div>

      {/* Results Area */}
      <div className="flex-1 min-h-0 bg-gray-50 rounded-xl border border-gray-200 overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-white flex justify-between items-center shrink-0">
          <h3 className="font-semibold text-gray-800">Generated Test Plan</h3>
          <span className="text-xs font-medium bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">
            {testCases.length} Cases
          </span>
        </div>
        
        <div className="overflow-auto p-4 custom-scrollbar">
          {testCases.length === 0 && !isLoading ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400">
              <svg className="w-16 h-16 mb-4 opacity-20" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p>No test cases generated yet. Enter a prompt above.</p>
            </div>
          ) : (
            <div className="grid gap-4 grid-cols-1">
              {testCases.map((tc) => (
                <div key={tc.id} className="bg-white p-5 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all duration-200 group">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded font-mono text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {tc.id}
                      </span>
                      <span className="text-xs text-gray-500 flex items-center gap-1 bg-gray-100 px-2 py-0.5 rounded-full">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        {tc.groundedIn}
                      </span>
                    </div>
                    {tc.script && (
                      <span className="flex items-center gap-1 text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full border border-green-100">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                        Script Ready
                      </span>
                    )}
                  </div>
                  
                  <h4 className="text-lg font-semibold text-gray-900 mb-1">{tc.feature}</h4>
                  <p className="text-gray-600 mb-4 text-sm leading-relaxed">{tc.scenario}</p>
                  
                  <div className="bg-gray-50 p-3 rounded-lg text-sm border border-gray-100 mb-4">
                    <span className="font-semibold text-gray-900 block mb-1">Expected Result:</span>
                    <span className="text-gray-700">{tc.expectedResult}</span>
                  </div>

                  <div className="flex justify-end pt-2 border-t border-gray-100">
                    <button
                      onClick={() => {
                        selectTestCase(tc.id);
                        setCurrentPage(Page.SCRIPT_GENERATION);
                      }}
                      className="inline-flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                      </svg>
                      Generate Script
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};