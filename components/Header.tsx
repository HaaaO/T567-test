import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-primary-700 text-white shadow-lg no-print sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif tracking-wide font-bold">Co-Lab Course Architect</h1>
            <p className="text-sm text-primary-100 uppercase tracking-wider font-medium">Human-AI Collaboration Demo</p>
          </div>
        </div>
        <div className="text-base text-primary-100 hidden sm:block font-medium">
          AI Literacy Initiative
        </div>
      </div>
    </header>
  );
};