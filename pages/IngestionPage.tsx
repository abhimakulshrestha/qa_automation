import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

const FileCard: React.FC<{ name: string; type: string; onRemove: () => void }> = ({ name, type, onRemove }) => (
  <div className="flex items-center justify-between bg-white p-3 rounded border border-gray-200 shadow-sm animate-in fade-in slide-in-from-bottom-2 duration-300">
    <div className="flex items-center gap-3">
      <div className={`p-2 rounded ${type === 'html' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900 truncate max-w-[200px]">{name}</p>
        <p className="text-xs text-gray-500 uppercase">{type}</p>
      </div>
    </div>
    <button onClick={onRemove} className="text-gray-400 hover:text-red-500 transition-colors p-1">
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </button>
  </div>
);

export const IngestionPage: React.FC = () => {
  const { documents, htmlFile, addDocument, setHtmlFile, removeDocument, buildKnowledgeBase, isKnowledgeBaseBuilt } = useApp();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      addDocument(e.target.files[0]);
    }
    // Reset value to allow re-uploading same file if needed
    e.target.value = '';
  };

  const handleHtmlUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setHtmlFile(e.target.files[0]);
    }
    e.target.value = '';
  };

  const handleBuild = () => {
    setIsProcessing(true);
    // Simulate processing time
    setTimeout(() => {
      buildKnowledgeBase();
      setIsProcessing(false);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Knowledge Base Ingestion</h1>
        <p className="text-gray-600 mt-2">Upload your project documentation and target HTML to build the testing context.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Support Documents Section */}
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-indigo-500 transition-colors bg-white">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Support Documents</h3>
            <p className="text-sm text-gray-500 mb-4">Upload MD, TXT, JSON spec files</p>
            <label className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer">
              Select Files
              <input type="file" className="hidden" accept=".md,.txt,.json" onChange={handleDocUpload} />
            </label>
          </div>

          <div className="space-y-2">
            {documents.length > 0 && <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Uploaded Documents</p>}
            {documents.map(doc => (
              <FileCard key={doc.id} name={doc.name} type="Spec" onRemove={() => removeDocument(doc.id)} />
            ))}
          </div>
        </div>

        {/* HTML Target Section */}
        <div className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-orange-500 transition-colors bg-white">
            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Target Application</h3>
            <p className="text-sm text-gray-500 mb-4">Upload checkout.html file</p>
            <label className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-orange-600 hover:bg-orange-700 cursor-pointer">
              Select HTML
              <input type="file" className="hidden" accept=".html,.htm" onChange={handleHtmlUpload} />
            </label>
          </div>

          <div className="space-y-2">
             {htmlFile && (
              <>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Uploaded HTML</p>
                <FileCard name={htmlFile.name} type="html" onRemove={() => setHtmlFile(null)} />
              </>
             )}
          </div>
        </div>
      </div>

      <div className="mt-10 border-t border-gray-200 pt-8 flex flex-col items-center">
        <button
          onClick={handleBuild}
          disabled={documents.length === 0 || !htmlFile || isProcessing}
          className={`
            relative px-8 py-4 rounded-full font-bold text-lg shadow-lg transform transition-all duration-200
            ${(documents.length === 0 || !htmlFile) 
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
              : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:scale-105 hover:shadow-xl'}
          `}
        >
          {isProcessing ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Processing Knowledge Base...
            </span>
          ) : (
            "Build Knowledge Base"
          )}
        </button>
        <p className="mt-4 text-sm text-gray-500">
          {isKnowledgeBaseBuilt ? "Knowledge Base is ready. You can proceed to Test Generation." : "Required: At least 1 Spec Document and 1 HTML file."}
        </p>
      </div>
    </div>
  );
};
