
import React, { useState, useEffect } from 'react';
import { NumberBall } from './components/NumberBall';
import { Game, AISuggestion } from './types';
import { getLuckySuggestions } from './geminiService';

const App: React.FC = () => {
  const [userName, setUserName] = useState<string>(localStorage.getItem('userName') || '');
  const [currentSelection, setCurrentSelection] = useState<number[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [aiMessage, setAiMessage] = useState<string | null>(null);
  const [bulkQuantity, setBulkQuantity] = useState<number>(1);

  useEffect(() => {
    const savedGames = localStorage.getItem('megaSenaGames');
    if (savedGames) setGames(JSON.parse(savedGames));
  }, []);

  useEffect(() => {
    localStorage.setItem('megaSenaGames', JSON.stringify(games));
  }, [games]);

  const toggleNumber = (num: number) => {
    if (currentSelection.includes(num)) {
      setCurrentSelection(prev => prev.filter(n => n !== num));
    } else if (currentSelection.length < 6) {
      setCurrentSelection(prev => [...prev, num].sort((a, b) => a - b));
    }
  };

  const addGame = () => {
    if (currentSelection.length !== 6) return;
    const newGame: Game = {
      id: crypto.randomUUID(),
      numbers: [...currentSelection],
      timestamp: Date.now()
    };
    setGames(prev => [newGame, ...prev]);
    setCurrentSelection([]);
  };

  const generateSingleRandomGame = (): number[] => {
    const randoms: number[] = [];
    while (randoms.length < 6) {
      const n = Math.floor(Math.random() * 60) + 1;
      if (!randoms.includes(n)) randoms.push(n);
    }
    return randoms.sort((a, b) => a - b);
  };

  const handleBulkGenerate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const qty = Math.min(Math.max(bulkQuantity, 1), 100);
    const newGames: Game[] = [];
    for (let i = 0; i < qty; i++) {
      newGames.push({
        id: crypto.randomUUID(),
        numbers: generateSingleRandomGame(),
        timestamp: Date.now() + i
      });
    }
    setGames(prev => [...newGames, ...prev]);
  };

  const removeGame = (id: string) => {
    setGames(prev => prev.filter(g => g.id !== id));
  };

  const clearSelection = () => setCurrentSelection([]);

  const handleSurprise = async () => {
    setIsLoadingAI(true);
    setAiMessage(null);
    try {
      const suggestion = await getLuckySuggestions();
      setCurrentSelection(suggestion.numbers.slice(0, 6).sort((a, b) => a - b));
      setAiMessage(suggestion.rationale);
    } catch (error) {
      setCurrentSelection(generateSingleRandomGame());
    } finally {
      setIsLoadingAI(false);
    }
  };

  const exportGames = () => {
    if (games.length === 0) return;
    const headers = "Usuario,Data,Jogo Numero,N1,N2,N3,N4,N5,N6\n";
    const dateStr = new Date().toLocaleString();
    const user = userName || 'Anonimo';
    const content = games.map((g, idx) => {
      const numbers = g.numbers.map(n => n.toString().padStart(2, '0')).join(',');
      return `"${user}","${dateStr}",${games.length - idx},${numbers}`;
    }).join('\n');
    const blob = new Blob([headers + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `mega-sena-ledger-${user.toLowerCase().replace(/\s+/g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const numbers = Array.from({ length: 60 }, (_, i) => i + 1);

  return (
    <div className="min-h-screen flex flex-col selection:bg-green-500 selection:text-slate-900">
      {/* Navbar */}
      <nav className="glass sticky top-0 z-50 border-b border-white/5 py-4 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-green-500/20">
              <span className="mono text-slate-900 font-black text-xl">M</span>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white uppercase mono">Quantum<span className="text-green-500">Sena</span></h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em] mono">Lottery Simulator Protocol</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-6">
             <div className="flex items-center gap-3 bg-slate-900/50 border border-white/5 rounded-full px-4 py-1.5">
                <span className="text-[10px] text-slate-500 uppercase mono font-bold">Operador:</span>
                <input
                  type="text"
                  placeholder="ID USUARIO"
                  value={userName}
                  onChange={(e) => { setUserName(e.target.value); localStorage.setItem('userName', e.target.value); }}
                  className="bg-transparent border-none focus:ring-0 text-sm mono text-green-500 placeholder-slate-700 w-32"
                />
             </div>
             <button
               onClick={exportGames}
               disabled={games.length === 0}
               className="group relative overflow-hidden bg-white text-slate-900 px-6 py-2 rounded-full font-bold text-sm flex items-center gap-2 hover:scale-105 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale"
             >
                <span className="relative z-10">EXPORTAR CSV</span>
                <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
             </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl mx-auto w-full p-6 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        
        {/* Control Center */}
        <section className="lg:col-span-8 space-y-12">
          
          {/* Quick Registry (Bulk) */}
          <div className="glass rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M13 13v8h8v-8h-8zM3 21h8v-8H3v8zM3 3v8h8V3H3zm13.66 2.11l-4.77 4.77 1.41 1.41 4.77-4.77L21 9.41V3h-6.41l2.91 2.11z"/></svg>
            </div>
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6 mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></span>
              Geração de Fluxo de Massa
            </h2>
            <form onSubmit={handleBulkGenerate} className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 bg-slate-950/50 border border-white/5 rounded-xl px-6 py-4 flex items-center justify-between group focus-within:border-purple-500/50 transition-colors">
                <label className="text-xs text-slate-500 uppercase font-bold mono">Quantidade de Volantes</label>
                <input 
                  type="number" 
                  min="1" max="100" 
                  value={bulkQuantity}
                  onChange={(e) => setBulkQuantity(parseInt(e.target.value) || 1)}
                  className="bg-transparent border-none text-right focus:ring-0 text-xl font-bold mono text-white w-20"
                />
              </div>
              <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg shadow-purple-900/20">
                INICIAR REGISTRO
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
              </button>
            </form>
          </div>

          {/* Manual Terminal */}
          <div className="glass rounded-2xl p-8 border-t-2 border-t-green-500/30">
            <div className="flex justify-between items-end mb-10">
              <div>
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-2 mono">Entrada Manual de Dados</h2>
                <div className="flex gap-1">
                  {Array.from({length: 6}).map((_, i) => (
                    <div key={i} className={`w-10 h-1 sm:w-12 sm:h-1 rounded-full transition-colors duration-500 ${i < currentSelection.length ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]' : 'bg-slate-800'}`}></div>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-slate-500 uppercase mono">Status de Buffer</span>
                <span className={`text-2xl font-black mono ${currentSelection.length === 6 ? 'text-green-500' : 'text-slate-400'}`}>
                  {currentSelection.length.toString().padStart(2, '0')}/06
                </span>
              </div>
            </div>

            <div className="lottery-grid">
              {numbers.map(n => (
                <NumberBall
                  key={n}
                  num={n}
                  isSelected={currentSelection.includes(n)}
                  onClick={() => toggleNumber(n)}
                  disabled={currentSelection.length === 6}
                />
              ))}
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-4">
              <button
                onClick={addGame}
                disabled={currentSelection.length !== 6}
                className="flex-1 bg-green-500 hover:bg-green-400 disabled:opacity-20 disabled:cursor-not-allowed text-slate-900 font-black py-4 rounded-xl transition-all uppercase mono tracking-tight"
              >
                AUTENTICAR JOGO
              </button>
              
              <button
                onClick={handleSurprise}
                disabled={isLoadingAI}
                className="flex-1 bg-slate-800/80 hover:bg-slate-700 text-white border border-white/5 py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-3 mono text-sm"
              >
                {isLoadingAI ? <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin"></div> : "SINCRONIA IA"}
              </button>

              <button onClick={clearSelection} className="w-full sm:w-auto text-slate-600 hover:text-slate-400 text-[10px] uppercase font-bold mono tracking-widest">
                Limpar Memória
              </button>
            </div>

            {aiMessage && (
              <div className="mt-6 p-4 rounded-xl bg-green-500/5 border border-green-500/10 flex gap-4 items-start">
                <div className="text-green-500 mt-1">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
                </div>
                <p className="text-xs text-green-500/80 mono italic leading-relaxed">
                  [ANÁLISE]: {aiMessage}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Sidebar / History Ledger */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="glass rounded-2xl h-[calc(100vh-14rem)] flex flex-col border border-white/5">
            <div className="p-8 border-b border-white/5">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mono">Ledger de Registros</h2>
              <div className="flex justify-between items-center mt-2">
                 <span className="text-[10px] text-slate-500 mono uppercase tracking-wider">{games.length} entradas ativas</span>
                 <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
              {games.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-700 space-y-4 px-6 text-center">
                  <svg className="w-12 h-12 opacity-10" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 12h-2v-2h2v2zm0-4h-2V7h2v4z"/></svg>
                  <p className="text-[10px] uppercase mono tracking-tighter">Nenhum dado detectado no buffer de saída.</p>
                </div>
              ) : (
                games.map((game, index) => (
                  <div key={game.id} className="group bg-slate-900/40 hover:bg-slate-800/60 p-4 rounded-xl border border-white/5 transition-all">
                    <div className="flex justify-between items-center mb-3">
                      <span className="mono text-[9px] text-slate-500">ID: {game.id.slice(0,8).toUpperCase()}</span>
                      <button onClick={() => removeGame(game.id)} className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
                      </button>
                    </div>
                    <div className="grid grid-cols-6 gap-2">
                      {game.numbers.map(n => (
                        <div key={n} className="aspect-square bg-slate-950 border border-white/5 rounded flex items-center justify-center text-[10px] mono font-bold text-green-500">
                          {n.toString().padStart(2, '0')}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {games.length > 0 && (
              <div className="p-6 border-t border-white/5 bg-slate-950/20">
                <button
                  onClick={() => { if(confirm('EXPURGAR TODA A MEMÓRIA?')) setGames([]); }}
                  className="w-full text-[9px] text-slate-600 hover:text-red-500 font-bold mono uppercase tracking-widest transition-colors"
                >
                  Expurgar Ledger
                </button>
              </div>
            )}
          </div>
          
          <div className="glass rounded-xl p-4 border border-white/5">
             <div className="flex justify-between text-[10px] text-slate-500 mono mb-1">
                <span>SEGURANÇA</span>
                <span>CRYPT-ENABLED</span>
             </div>
             <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 w-3/4 animate-pulse"></div>
             </div>
          </div>
        </aside>
      </main>

      <footer className="p-12 text-center">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 border-t border-white/5 pt-8">
          <div className="text-left">
            <p className="text-[10px] text-slate-500 mono uppercase tracking-widest">QuantumSena Terminal v4.0.2</p>
            <p className="text-[9px] text-slate-700 mono mt-1">© {new Date().getFullYear()} CORE SYSTEMS - AMBIENTE DE SIMULAÇÃO PRIVADO</p>
          </div>
          <div className="flex gap-8">
            <span className="text-[9px] text-slate-600 mono uppercase hover:text-green-500 cursor-help transition-colors">Termos de Acesso</span>
            <span className="text-[9px] text-slate-600 mono uppercase hover:text-green-500 cursor-help transition-colors">Integridade de Dados</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
