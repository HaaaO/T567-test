import React, { useState } from 'react';
import { Header } from './components/Header';
import { CoursePaper } from './components/CoursePaper';
import { Controls } from './components/Controls';
import { AppState, CourseData } from './types';
import { initializeCourseGeneration, refineCoursePlan, resetSession } from './services/geminiService';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [courseData, setCourseData] = useState<CourseData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (topic: string) => {
    setAppState(AppState.GENERATING);
    setError(null);
    try {
      const content = await initializeCourseGeneration(topic);
      setCourseData({
        topic,
        content,
        version: 1
      });
      setAppState(AppState.REVIEW);
    } catch (e) {
      setError("Failed to generate course plan. Please check your API key and try again.");
      setAppState(AppState.IDLE);
    }
  };

  const handleRefine = async (feedback: string) => {
    if (!courseData) return;
    
    setAppState(AppState.GENERATING);
    setError(null);
    
    // Optimistic UI update could go here, but we'll wait for the new HTML
    try {
      // We pass the current content (which might include manual edits) to the AI
      const refinedContent = await refineCoursePlan(feedback, courseData.content);
      setCourseData(prev => prev ? ({
        ...prev,
        content: refinedContent,
        version: prev.version + 1
      }) : null);
      setAppState(AppState.REVIEW);
    } catch (e) {
      setError("Failed to refine the plan. Please try again.");
      setAppState(AppState.REVIEW);
    }
  };

  const handleContentChange = (newContent: string) => {
    setCourseData(prev => prev ? {
      ...prev,
      content: newContent
    } : null);
  };

  const handleApprove = () => {
    setAppState(AppState.APPROVED);
  };

  const handleReject = () => {
    // Removed window.confirm to streamline the user experience based on feedback
    resetSession();
    setCourseData(null);
    setAppState(AppState.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans pb-40">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-10 flex flex-col items-center">
        
        {/* Error Notification */}
        {error && (
          <div className="w-full max-w-5xl mb-8 bg-red-50 border-l-4 border-red-600 p-6 rounded shadow-sm flex items-start">
             <svg className="w-6 h-6 text-red-600 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
             <p className="text-red-800 text-lg">{error}</p>
          </div>
        )}

        {/* Dynamic Workflow Visualization */}
        {appState !== AppState.IDLE && (
          <div className="w-full max-w-5xl mb-8 flex items-center justify-center space-x-6 no-print text-base font-semibold text-gray-400">
             <div className={`flex items-center ${appState === AppState.GENERATING ? 'text-primary-600 animate-pulse' : 'text-primary-700'}`}>
               <span className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center mr-2 text-sm">AI</span>
               Generation
             </div>
             <div className="h-0.5 w-16 bg-gray-300"></div>
             <div className={`flex items-center ${appState === AppState.REVIEW ? 'text-primary-700' : ''}`}>
               <span className="w-8 h-8 rounded-full border-2 border-current flex items-center justify-center mr-2 text-sm">H</span>
               Review
             </div>
             <div className="h-0.5 w-16 bg-gray-300"></div>
             <div className={`flex items-center ${appState === AppState.APPROVED ? 'text-green-600' : ''}`}>
               <svg className="w-6 h-6 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" /></svg>
               Final
             </div>
          </div>
        )}

        {/* Document Display */}
        {(appState !== AppState.IDLE || courseData) && (
          <CoursePaper 
            data={courseData} 
            state={appState} 
            onContentChange={handleContentChange}
          />
        )}
      </main>

      {/* Inputs and Controls */}
      <Controls 
        state={appState} 
        onGenerate={handleGenerate} 
        onRefine={handleRefine}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};

export default App;