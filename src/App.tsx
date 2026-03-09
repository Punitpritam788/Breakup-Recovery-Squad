import React, { useState } from 'react';
import { Heart, Sparkles, Layout, BarChart2, Image as ImageIcon } from 'lucide-react';
import RecoveryPlan from './components/RecoveryPlan';
import FutureVision from './components/FutureVision';
import MoodTracker from './components/MoodTracker';

export default function App() {
  const [activeTab, setActiveTab] = useState<'recovery' | 'vision' | 'mood'>('recovery');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600 p-2 rounded-xl">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                Breakup Recovery Squad
              </h1>
            </div>
            
            <nav className="hidden md:flex items-center gap-1">
              <TabButton 
                active={activeTab === 'recovery'} 
                onClick={() => setActiveTab('recovery')}
                icon={<Layout className="w-4 h-4" />}
                label="Recovery Plan"
              />
              <TabButton 
                active={activeTab === 'mood'} 
                onClick={() => setActiveTab('mood')}
                icon={<BarChart2 className="w-4 h-4" />}
                label="Mood Tracker"
              />
              <TabButton 
                active={activeTab === 'vision'} 
                onClick={() => setActiveTab('vision')}
                icon={<ImageIcon className="w-4 h-4" />}
                label="Image Editor"
              />
            </nav>
          </div>
        </div>
      </header>

      {/* Mobile Nav */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex justify-around">
        <button onClick={() => setActiveTab('recovery')} className={`p-2 ${activeTab === 'recovery' ? 'text-indigo-600' : 'text-slate-400'}`}><Layout /></button>
        <button onClick={() => setActiveTab('mood')} className={`p-2 ${activeTab === 'mood' ? 'text-indigo-600' : 'text-slate-400'}`}><BarChart2 /></button>
        <button onClick={() => setActiveTab('vision')} className={`p-2 ${activeTab === 'vision' ? 'text-indigo-600' : 'text-slate-400'}`}><ImageIcon /></button>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
            Healing isn't linear, but you don't have to do it alone.
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Your AI-powered support team is here to provide empathy, closure, and a path forward.
          </p>
        </div>

        {activeTab === 'recovery' && <RecoveryPlan />}
        {activeTab === 'mood' && <MoodTracker />}
        {activeTab === 'vision' && <FutureVision />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            <span className="font-semibold text-slate-900">Breakup Recovery Squad</span>
          </div>
          <p className="text-slate-500 text-sm">
            Made with ❤️ to help you heal. Remember to be kind to yourself.
          </p>
        </div>
      </footer>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
        active 
          ? 'bg-indigo-50 text-indigo-700' 
          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
