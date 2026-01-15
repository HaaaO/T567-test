import React, { useState, useEffect } from 'react';
import { AppState } from '../types';

interface ControlsProps {
  state: AppState;
  onGenerate: (topic: string) => void;
  onRefine: (feedback: string) => void;
  onApprove: () => void;
  onReject: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ state, onGenerate, onRefine, onApprove, onReject }) => {
  const [inputText, setInputText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  // Auto-focus logic or scroll logic could go here
  useEffect(() => {
    if (state === AppState.REVIEW) {
      setIsExpanded(true);
    }
  }, [state]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    if (state === AppState.IDLE) {
      onGenerate(inputText);
    } else if (state === AppState.REVIEW) {
      onRefine(inputText);
    }
    setInputText('');
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('course-plan-content');
    if (!element) {
        alert("Could not find course content to print.");
        return;
    }

    setIsDownloading(true);

    try {
        // @ts-ignore
        if (typeof window.html2pdf !== 'undefined') {
            const opt = {
                margin:       [0.5, 0.5], // Top/Bottom, Left/Right (in inches)
                filename:     'Course_Plan.pdf',
                image:        { type: 'jpeg', quality: 0.98 },
                html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
                jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
            };

            // Use html2pdf to generate and save
            // @ts-ignore
            await window.html2pdf().set(opt).from(element).save();
        } else {
            // Fallback to native print if library fails to load
            window.print();
        }
    } catch (err) {
        console.error("PDF Generation failed", err);
        window.print(); // Fallback
    } finally {
        setIsDownloading(false);
    }
  };

  if (state === AppState.APPROVED) {
    return (
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-8 shadow-2xl z-40 no-print">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <h3 className="text-2xl font-bold text-green-700 flex items-center justify-center sm:justify-start">
              <svg className="w-8 h-8 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Course Plan Finalized
            </h3>
            <p className="text-lg text-gray-600 mt-1">The document is ready for export.</p>
          </div>
          <div className="flex gap-4">
             <button 
              onClick={handleDownloadPDF} 
              disabled={isDownloading}
              className={`bg-gray-900 hover:bg-gray-800 text-white font-semibold py-3 px-8 text-lg rounded-lg shadow-sm transition-colors flex items-center ${isDownloading ? 'opacity-75 cursor-wait' : ''}`}
            >
              {isDownloading ? (
                  <>
                     <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                     Generating PDF...
                  </>
              ) : (
                  <>
                     <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
                     Print / Save PDF
                  </>
              )}
            </button>
            <button 
              onClick={onReject} 
              className="bg-white border-2 border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 px-8 text-lg rounded-lg shadow-sm transition-colors"
            >
              Start New
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`fixed bottom-0 left-0 right-0 z-40 transition-transform duration-500 ease-in-out no-print ${state === AppState.IDLE ? 'translate-y-0 relative bg-transparent pointer-events-none' : 'bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]'}`}>
      
      {/* Container */}
      <div className={`${state === AppState.IDLE ? 'pointer-events-auto max-w-3xl mx-auto mt-24 px-4' : 'max-w-5xl mx-auto p-6 sm:p-8'}`}>
        
        {state === AppState.IDLE && (
          <div className="text-center mb-10">
            <h2 className="text-4xl font-serif text-gray-900 mb-4 font-bold">What course would you like to design?</h2>
            <p className="text-xl text-gray-600">Enter a topic, subject, or learning goal to begin.</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative">
          <div className="relative flex items-start gap-4">
            
            {/* Main Input Area */}
            <div className="relative flex-grow shadow-lg rounded-xl bg-white">
               <label htmlFor="input" className="sr-only">{state === AppState.IDLE ? "Course Topic" : "Feedback"}</label>
               {state === AppState.REVIEW && (
                 <span className="absolute -top-8 left-0 text-sm font-bold text-primary-700 uppercase tracking-widest bg-primary-50 px-3 py-1 rounded border border-primary-200">Human Input Loop</span>
               )}
               <textarea
                id="input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={state === AppState.IDLE ? "e.g., Introduction to Climate Science for High Schoolers..." : "Provide feedback to refine the plan (e.g., 'Add a module on renewable energy in week 3')..."}
                className={`w-full bg-white rounded-xl border-gray-300 focus:border-primary-600 focus:ring focus:ring-primary-600 focus:ring-opacity-20 resize-none transition-all text-xl text-gray-900 placeholder-gray-500 ${state === AppState.IDLE ? 'h-24 py-6 px-6' : 'h-32 py-5 px-6'}`}
                disabled={state === AppState.GENERATING}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={!inputText.trim() || state === AppState.GENERATING}
              className={`flex-shrink-0 bg-primary-700 hover:bg-primary-800 text-white font-bold rounded-xl shadow-lg transition-all flex items-center justify-center ${state === AppState.IDLE ? 'h-24 w-24' : 'h-32 w-32'}`}
              title={state === AppState.IDLE ? "Generate Plan" : "Submit Feedback"}
            >
              {state === AppState.GENERATING ? (
                <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <svg className="w-10 h-10 transform rotate-90" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              )}
            </button>
          </div>
        </form>

        {/* Action Buttons (Only visible in REVIEW state) */}
        {state === AppState.REVIEW && (
          <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-6 animate-fade-in-up">
            <div className="text-base text-gray-500 italic">
              Review the plan above. Provide feedback to refine, or decide next steps:
            </div>
            <div className="flex gap-4">
              <button
                onClick={onReject}
                className="px-6 py-3 text-base font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors border border-transparent"
              >
                Reject & Restart
              </button>
              <button
                onClick={onApprove}
                className="px-8 py-3 text-base font-medium text-white bg-green-700 hover:bg-green-800 rounded-lg shadow-sm transition-colors flex items-center"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                Approve Plan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};