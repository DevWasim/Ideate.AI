import { useState, useEffect } from 'react';
import { Settings, RefreshCw, ChevronRight, X, TrendingUp, Users, DollarSign, Clock, AlertTriangle } from 'lucide-react';

function App() {
  const [ideas, setIdeas] = useState([]);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [scenario, setScenario] = useState('best'); // 'best' or 'worst'

  const [keys, setKeys] = useState({
    openAIKey: '',
    anthropicKey: ''
  });

  // Load keys from localStorage on mount
  useEffect(() => {
    const savedOpenAI = localStorage.getItem('openAIKey');
    const savedAnthropic = localStorage.getItem('anthropicKey');
    if (savedOpenAI) setKeys(k => ({ ...k, openAIKey: savedOpenAI }));
    if (savedAnthropic) setKeys(k => ({ ...k, anthropicKey: savedAnthropic }));
  }, []);

  const saveKeys = () => {
    localStorage.setItem('openAIKey', keys.openAIKey);
    localStorage.setItem('anthropicKey', keys.anthropicKey);
    setShowSettings(false);
  };

  const generateIdeas = async () => {
    setLoading(true);
    setError(null);
    setSelectedIdea(null);
    try {
      const response = await fetch('http://localhost:5000/api/generate-ideas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          openAIKey: keys.openAIKey || undefined,
          anthropicKey: keys.anthropicKey || undefined
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate ideas. Ensure the backend is running.');
      }

      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid JSON format received from AI.');
      }

      setIdeas(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-900 text-white font-sans selection:bg-pink-500/30 overflow-hidden flex flex-col">
      {/* Navigation Bar */}
      <nav className="h-16 border-b border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-pink-500 to-indigo-500 flex items-center justify-center font-bold text-lg shadow-lg shadow-pink-500/20">
            i
          </div>
          <h1 className="text-xl font-bold tracking-tight">Ideate.AI</h1>
        </div>
        <button
          onClick={() => setShowSettings(true)}
          className="p-2 rounded-full hover:bg-white/10 transition-colors border border-transparent hover:border-white/10"
        >
          <Settings className="w-5 h-5 text-white/80" />
        </button>
      </nav>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden p-6 gap-6 max-w-7xl w-full mx-auto">

        {/* Left Column: Idea List */}
        <div className="w-1/3 flex flex-col gap-4 h-full">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white/90">Startup Ideas</h2>
            <button
              onClick={generateIdeas}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl backdrop-blur-sm border border-white/10 transition-all text-sm font-medium"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Reroll
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm backdrop-blur-md">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-4 text-white/50">
                <RefreshCw className="w-8 h-8 animate-spin text-pink-400" />
                <p>Generating concepts...</p>
              </div>
            ) : ideas.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-white/40 text-center border border-dashed border-white/10 rounded-2xl bg-white/5">
                <p>Click Reroll to generate new ideas</p>
              </div>
            ) : (
              ideas.map((idea) => (
                <div
                  key={idea.id || idea.title}
                  onClick={() => {
                    setSelectedIdea(idea);
                    setScenario('best');
                  }}
                  className={`cursor-pointer p-5 rounded-2xl backdrop-blur-md border transition-all duration-300 ${
                    selectedIdea?.id === idea.id
                      ? 'bg-white/15 border-pink-400/50 shadow-lg shadow-pink-500/10 scale-[1.02]'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <h3 className="font-bold text-lg mb-2 text-white">{idea.title}</h3>
                  <p className="text-white/60 text-sm line-clamp-2 leading-relaxed">{idea.description}</p>
                  <div className="mt-4 flex items-center text-pink-400 text-sm font-medium group">
                    Analyze Scenario
                    <ChevronRight className="w-4 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Simulation Panel */}
        <div className="w-2/3 h-full">
          {selectedIdea ? (
            <div className="h-full flex flex-col bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-2xl relative">
              {/* Header */}
              <div className="p-8 border-b border-white/10 bg-white/5">
                <h2 className="text-3xl font-bold text-white mb-3">{selectedIdea.title}</h2>
                <p className="text-white/70 leading-relaxed max-w-2xl">{selectedIdea.description}</p>
              </div>

              {/* Scenario Toggle */}
              <div className="p-8 flex justify-center border-b border-white/5">
                <div className="flex p-1 bg-black/20 rounded-2xl border border-white/10 backdrop-blur-md inline-flex">
                  <button
                    onClick={() => setScenario('best')}
                    className={`px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${
                      scenario === 'best'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
                        : 'text-white/50 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4" />
                    Best Case
                  </button>
                  <button
                    onClick={() => setScenario('worst')}
                    className={`px-8 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 ${
                      scenario === 'worst'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-[0_0_15px_rgba(225,29,72,0.2)]'
                        : 'text-white/50 hover:text-white hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4" />
                    Worst Case
                  </button>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="p-8 flex-1 overflow-y-auto">
                <div className="grid grid-cols-2 gap-6">
                  <MetricCard
                    icon={<DollarSign className="w-5 h-5" />}
                    title="Projected Revenue"
                    value={scenario === 'best' ? selectedIdea.bestCase.revenue : selectedIdea.worstCase.revenue}
                    scenario={scenario}
                  />
                  <MetricCard
                    icon={<Users className="w-5 h-5" />}
                    title="Active Users"
                    value={scenario === 'best' ? selectedIdea.bestCase.users : selectedIdea.worstCase.users}
                    scenario={scenario}
                  />
                  <MetricCard
                    icon={<DollarSign className="w-5 h-5" />}
                    title="Capital Required"
                    value={scenario === 'best' ? selectedIdea.bestCase.capital : selectedIdea.worstCase.capital}
                    scenario={scenario}
                  />
                  <MetricCard
                    icon={<Clock className="w-5 h-5" />}
                    title="Time to Market"
                    value={scenario === 'best' ? selectedIdea.bestCase.timeToMarket : selectedIdea.worstCase.timeToMarket}
                    scenario={scenario}
                  />
                </div>

                <div className={`mt-6 p-6 rounded-2xl border backdrop-blur-md ${
                  scenario === 'best'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-50'
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-50'
                }`}>
                  <h4 className="text-sm font-bold uppercase tracking-wider mb-2 opacity-70">Projected Outcome</h4>
                  <p className="text-lg leading-relaxed">
                    {scenario === 'best' ? selectedIdea.bestCase.outcome : selectedIdea.worstCase.outcome}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl">
              <div className="text-center text-white/40">
                <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 opacity-50" />
                </div>
                <p className="text-lg">Select an idea to run simulation</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* BYOK Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900/80 backdrop-blur-xl border border-white/10 p-8 rounded-3xl w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setShowSettings(false)}
              className="absolute top-6 right-6 p-1 rounded-full hover:bg-white/10 text-white/50 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Settings className="w-6 h-6 text-pink-400" />
              API Settings
            </h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">OpenAI API Key</label>
                <input
                  type="password"
                  value={keys.openAIKey}
                  onChange={e => setKeys(k => ({...k, openAIKey: e.target.value}))}
                  placeholder="sk-..."
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">Anthropic API Key</label>
                <input
                  type="password"
                  value={keys.anthropicKey}
                  onChange={e => setKeys(k => ({...k, anthropicKey: e.target.value}))}
                  placeholder="sk-ant-..."
                  className="w-full bg-black/30 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
                />
              </div>
              <p className="text-xs text-white/40 leading-relaxed">
                Keys are stored locally in your browser. If no keys are provided, the system will attempt to use a local Ollama instance.
              </p>
              <button
                onClick={saveKeys}
                className="w-full bg-gradient-to-r from-pink-500 to-indigo-500 hover:from-pink-400 hover:to-indigo-400 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-pink-500/20 transition-all active:scale-[0.98]"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global CSS for scrollbar inside the component to ensure it's loaded */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}} />
    </div>
  );
}

function MetricCard({ icon, title, value, scenario }) {
  return (
    <div className="bg-black/20 border border-white/5 rounded-2xl p-6 flex flex-col justify-between backdrop-blur-sm">
      <div className="flex items-center gap-3 text-white/60 mb-4">
        <div className={`p-2 rounded-lg ${
          scenario === 'best' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
        }`}>
          {icon}
        </div>
        <span className="text-sm font-medium">{title}</span>
      </div>
      <div className="text-2xl font-bold text-white tracking-tight">
        {value}
      </div>
    </div>
  );
}

export default App;