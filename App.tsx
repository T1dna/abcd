import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  BarChart3, 
  Utensils, 
  Syringe, 
  History,
  Droplet
} from 'lucide-react';
import { SummaryCard } from './components/SummaryCard';
import { FoodLogger } from './components/FoodLogger';
import { InsulinLogger } from './components/InsulinLogger';
import { HistoryList } from './components/HistoryList';
import { Charts } from './components/Charts';
import { LogEntry, EntryType, FoodEntry, InsulinEntry } from './types';

enum View {
  DASHBOARD = 'DASHBOARD',
  STATS = 'STATS',
  HISTORY = 'HISTORY',
}

const App: React.FC = () => {
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isLogModalOpen, setIsLogModalOpen] = useState<'FOOD' | 'INSULIN' | null>(null);

  // Load from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('glucoTrackEntries');
    if (saved) {
      try {
        setEntries(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse entries", e);
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('glucoTrackEntries', JSON.stringify(entries));
  }, [entries]);

  const addEntry = (entry: LogEntry) => {
    setEntries(prev => [entry, ...prev]);
    setIsLogModalOpen(null);
  };

  const deleteEntry = (id: string) => {
    if(confirm("Are you sure you want to delete this entry?")) {
        setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  // Daily Stats Calculation
  const todayStats = useMemo(() => {
    const today = new Date().toDateString();
    const todaysEntries = entries.filter(e => new Date(e.timestamp).toDateString() === today);
    
    const calories = todaysEntries
      .filter((e): e is FoodEntry => e.type === EntryType.FOOD)
      .reduce((sum, e) => sum + e.calories, 0);
      
    const carbs = todaysEntries
      .filter((e): e is FoodEntry => e.type === EntryType.FOOD)
      .reduce((sum, e) => sum + e.carbs, 0);

    const insulin = todaysEntries
      .filter((e): e is InsulinEntry => e.type === EntryType.INSULIN)
      .reduce((sum, e) => sum + e.units, 0);

    return { calories, carbs, insulin };
  }, [entries]);

  // Main Content Renderer
  const renderContent = () => {
    if (isLogModalOpen === 'FOOD') {
      return <FoodLogger onAddEntry={addEntry} onCancel={() => setIsLogModalOpen(null)} />;
    }
    if (isLogModalOpen === 'INSULIN') {
      return <InsulinLogger onAddEntry={addEntry} onCancel={() => setIsLogModalOpen(null)} />;
    }

    switch (currentView) {
      case View.DASHBOARD:
        return (
          <div className="space-y-8 animate-fade-in">
            {/* Header / Greeting */}
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Today's Overview</h1>
                <p className="text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
              </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SummaryCard 
                title="Calories" 
                value={todayStats.calories} 
                unit="kcal" 
                icon={Utensils} 
                colorClass="text-indigo-600" 
                bgColorClass="bg-indigo-50" 
              />
              <SummaryCard 
                title="Carbohydrates" 
                value={todayStats.carbs} 
                unit="g" 
                icon={BarChart3} 
                colorClass="text-emerald-600" 
                bgColorClass="bg-emerald-50" 
              />
              <SummaryCard 
                title="Insulin" 
                value={todayStats.insulin} 
                unit="units" 
                icon={Droplet} 
                colorClass="text-pink-600" 
                bgColorClass="bg-pink-50" 
              />
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setIsLogModalOpen('FOOD')}
                className="p-4 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 hover:shadow-xl hover:scale-[1.02] transition-all flex flex-col items-center justify-center gap-2 group"
              >
                <div className="p-3 bg-white/20 rounded-full group-hover:bg-white/30 transition-colors">
                  <Utensils className="w-6 h-6" />
                </div>
                <span className="font-semibold">Log Meal</span>
              </button>
              
              <button 
                onClick={() => setIsLogModalOpen('INSULIN')}
                className="p-4 bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-2xl shadow-lg shadow-pink-200 hover:shadow-xl hover:scale-[1.02] transition-all flex flex-col items-center justify-center gap-2 group"
              >
                <div className="p-3 bg-white/20 rounded-full group-hover:bg-white/30 transition-colors">
                   <Syringe className="w-6 h-6" />
                </div>
                <span className="font-semibold">Log Insulin</span>
              </button>
            </div>

            {/* Recent History Preview */}
            <HistoryList entries={entries.slice(0, 5)} onDelete={deleteEntry} />
            {entries.length > 5 && (
              <button 
                onClick={() => setCurrentView(View.HISTORY)}
                className="w-full py-3 text-center text-indigo-600 font-medium hover:bg-indigo-50 rounded-xl transition-colors"
              >
                View all history
              </button>
            )}
          </div>
        );
      case View.STATS:
        return <Charts entries={entries} />;
      case View.HISTORY:
        return <HistoryList entries={entries} onDelete={deleteEntry} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-64">
      {/* Desktop Sidebar / Mobile Hidden */}
      <nav className="hidden md:flex flex-col fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-slate-200 p-6 z-50">
        <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">G</span>
            </div>
            <span className="text-xl font-bold text-slate-800 tracking-tight">GlucoTrack AI</span>
        </div>
        
        <div className="space-y-2 flex-1">
          <NavButton 
            active={currentView === View.DASHBOARD} 
            onClick={() => setCurrentView(View.DASHBOARD)} 
            icon={LayoutDashboard} 
            label="Dashboard" 
          />
          <NavButton 
            active={currentView === View.STATS} 
            onClick={() => setCurrentView(View.STATS)} 
            icon={BarChart3} 
            label="Analytics" 
          />
          <NavButton 
            active={currentView === View.HISTORY} 
            onClick={() => setCurrentView(View.HISTORY)} 
            icon={History} 
            label="History" 
          />
        </div>

        <div className="pt-6 border-t border-slate-100">
           <p className="text-xs text-slate-400 text-center">Powered by Gemini AI</p>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-3xl mx-auto p-4 md:p-8">
        {renderContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      {!isLogModalOpen && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-between items-center z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
           <MobileNavButton 
              active={currentView === View.DASHBOARD} 
              onClick={() => setCurrentView(View.DASHBOARD)} 
              icon={LayoutDashboard} 
           />
           <div className="relative -top-6">
              <button 
                onClick={() => setIsLogModalOpen('FOOD')}
                className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white shadow-lg shadow-indigo-300 active:scale-95 transition-transform"
              >
                <PlusCircle className="w-8 h-8" />
              </button>
           </div>
           <MobileNavButton 
              active={currentView === View.STATS} 
              onClick={() => setCurrentView(View.STATS)} 
              icon={BarChart3} 
           />
        </div>
      )}
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ElementType; label: string }> = ({ active, onClick, icon: Icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${
      active 
        ? 'bg-indigo-50 text-indigo-600' 
        : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
    }`}
  >
    <Icon className="w-5 h-5" />
    {label}
  </button>
);

const MobileNavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ElementType }> = ({ active, onClick, icon: Icon }) => (
    <button 
        onClick={onClick}
        className={`p-2 rounded-xl transition-colors ${active ? 'text-indigo-600 bg-indigo-50' : 'text-slate-400'}`}
    >
        <Icon className="w-6 h-6" />
    </button>
)

export default App;