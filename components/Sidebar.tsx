import React from 'react';
import { Page } from '../types';
import { useApp } from '../context/AppContext';

const NavItem: React.FC<{ 
  label: string; 
  page: Page; 
  isActive: boolean; 
  disabled: boolean;
  onClick: () => void;
  icon: React.ReactNode;
}> = ({ label, isActive, disabled, onClick, icon }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors duration-200 rounded-lg mb-1
      ${isActive 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' 
        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}
      ${disabled ? 'opacity-50 cursor-not-allowed hover:bg-transparent hover:text-slate-400' : ''}
    `}
  >
    {icon}
    {label}
  </button>
);

export const Sidebar: React.FC = () => {
  const { currentPage, setCurrentPage, isKnowledgeBaseBuilt, testCases } = useApp();

  return (
    <div className="w-64 bg-slate-900 h-full flex flex-col border-r border-slate-800 shrink-0">
      <div className="p-6">
        <div className="flex items-center gap-2 text-indigo-400 mb-8">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
          <span className="text-xl font-bold tracking-tight text-white">AutoQA</span>
        </div>

        <nav className="space-y-1">
          <NavItem 
            label="Knowledge Base" 
            page={Page.INGESTION} 
            isActive={currentPage === Page.INGESTION}
            disabled={false}
            onClick={() => setCurrentPage(Page.INGESTION)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
            }
          />
          <NavItem 
            label="Test Generator" 
            page={Page.TEST_GENERATION} 
            isActive={currentPage === Page.TEST_GENERATION}
            disabled={!isKnowledgeBaseBuilt}
            onClick={() => setCurrentPage(Page.TEST_GENERATION)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            }
          />
          <NavItem 
            label="Script Generator" 
            page={Page.SCRIPT_GENERATION} 
            isActive={currentPage === Page.SCRIPT_GENERATION}
            disabled={testCases.length === 0}
            onClick={() => setCurrentPage(Page.SCRIPT_GENERATION)}
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            }
          />
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded p-3">
          <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">System Status</h4>
          <div className="flex items-center gap-2 mb-1">
            <div className={`w-2 h-2 rounded-full ${isKnowledgeBaseBuilt ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'bg-slate-600'}`}></div>
            <span className="text-xs text-slate-300">Knowledge Base: {isKnowledgeBaseBuilt ? 'Active' : 'Empty'}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${testCases.length > 0 ? 'bg-green-400 shadow-[0_0_8px_rgba(74,222,128,0.5)]' : 'bg-slate-600'}`}></div>
            <span className="text-xs text-slate-300">Test Plans: {testCases.length} Generated</span>
          </div>
        </div>
      </div>
    </div>
  );
};