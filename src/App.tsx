import React, { useState } from 'react';
import { Camera, BookOpen } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import RecognitionView from './components/RecognitionView';
import NotebookView from './components/NotebookView';

export default function App() {
  const [activeTab, setActiveTab] = useState<'recognition' | 'notebook'>('recognition');

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-slate-900 pb-24">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-800">错题举一反三打印机</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-1 bg-amber-50 border border-amber-100 rounded-full">
            <span className="text-[11px] font-bold text-amber-600 flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              本地模式 (无需配置)
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto max-w-4xl pt-24 px-4">
        <AnimatePresence mode="wait">
          {activeTab === 'recognition' ? (
            <motion.div
              key="recognition"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.2 }}
            >
              <RecognitionView onSaveSuccess={() => setActiveTab('notebook')} />
            </motion.div>
          ) : (
            <motion.div
              key="notebook"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <NotebookView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-lg border border-slate-200 px-2 py-2 rounded-2xl shadow-2xl z-50 flex items-center gap-2">
        <button
          onClick={() => setActiveTab('recognition')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'recognition' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <Camera className="w-5 h-5" />
          <span>错题识别</span>
        </button>
        <button
          onClick={() => setActiveTab('notebook')}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all ${
            activeTab === 'notebook' 
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
              : 'text-slate-500 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span>我的错题</span>
        </button>
      </nav>
    </div>
  );
}
