import { useEffect, useState } from "react";

type PokemonListItem = Readonly<{ name: string; url: string }>;

type PokemonDetail = Readonly<{
  id: number;
  name: string;
  height: number;
  weight: number;
  sprites: { front_default: string };
  types: { type: { name: string } }[];
  stats: { base_stat: number; stat: { name: string } }[];
}>;

// Helper for type colors
const TYPE_COLORS: Record<string, string> = {
  fire: "bg-red-500 text-white",
  grass: "bg-green-500 text-white",
  water: "bg-blue-500 text-white",
  electric: "bg-yellow-400 text-black",
  poison: "bg-purple-500 text-white",
  flying: "bg-indigo-300 text-black",
  bug: "bg-lime-500 text-black",
  normal: "bg-gray-400 text-white",
};

export function PokemonExplorer() {
  const [list, setList] = useState<PokemonListItem[]>([]);
  const [searchTerm, setSearchTerm] = useState(""); // Search box state
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [detail, setDetail] = useState<PokemonDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false); // Loading state

  // Load 151 Pokémon
  useEffect(() => {
    fetch("https://pokeapi.co/api/v2/pokemon?limit=151")
      .then((r) => r.json())
      .then((data) => setList(data.results));
  }, []);

  // Load Detail
  useEffect(() => {
    if (!selectedName) return;
    
    setIsLoading(true); // Set loading before fetch
    fetch(`https://pokeapi.co/api/v2/pokemon/${selectedName}`)
      .then((r) => r.json())
      .then((data) => {
        setDetail(data);
        setIsLoading(false); // Clear loading after
      });
  }, [selectedName]);

  // Filtered List based on search
  const filteredList = list.filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Navigation Logic (Next/Previous)
  const handleNavigation = (direction: 'next' | 'prev') => {
    const currentIndex = list.findIndex(p => p.name === selectedName);
    if (direction === 'next' && currentIndex < list.length - 1) {
      setSelectedName(list[currentIndex + 1].name);
    } else if (direction === 'prev' && currentIndex > 0) {
      setSelectedName(list[currentIndex - 1].name);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6 min-h-screen bg-slate-50 text-slate-900">
      
      {/* Sidebar: Search & List */}
      <div className="flex flex-col gap-4 w-full md:w-1/3">
        <input 
          type="text"
          placeholder="Search Pokémon..."
          className="p-3 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        
        <div className="flex flex-col gap-2 max-h-[70vh] overflow-y-auto pr-2 custom-scrollbar">
          {filteredList.map((p) => (
            <button
              key={p.name}
              onClick={() => setSelectedName(p.name)}
              className={`capitalize p-3 text-left rounded-lg border transition-all cursor-pointer font-medium
                ${selectedName === p.name 
                  ? "bg-blue-600 text-white border-blue-700 shadow-lg translate-x-1" 
                  : "bg-white border-slate-200 hover:border-blue-300 hover:bg-blue-50"}`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Detail Panel */}
      <div className="w-full md:w-2/3">
        {isLoading ? (
          <div className="flex items-center justify-center h-64 text-blue-600 font-bold animate-pulse">
            Loading Pokémon Data...
          </div>
        ) : !detail ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-200 rounded-3xl">
            <p className="text-xl">Select a Pokémon to view its stats</p>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-xl sticky top-6">
            
            {/* Nav Buttons */}
            <div className="flex justify-between mb-4">
              <button 
                onClick={() => handleNavigation('prev')}
                className="px-4 py-2 text-sm bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                disabled={list.findIndex(p => p.name === selectedName) === 0}
              >
                ← Previous
              </button>
              <button 
                onClick={() => handleNavigation('next')}
                className="px-4 py-2 text-sm bg-slate-100 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                disabled={list.findIndex(p => p.name === selectedName) === list.length - 1}
              >
                Next →
              </button>
            </div>

            <div className="flex flex-col items-center">
              <div className="relative">
                <span className="absolute -top-4 -left-8 text-4xl font-black text-slate-100">#{detail.id}</span>
                <img src={detail.sprites.front_default} alt={detail.name} className="w-48 h-48 drop-shadow-2xl" />
              </div>
              
              <h2 className="text-4xl font-black capitalize mb-4 tracking-tight">{detail.name}</h2>
              
              <div className="flex gap-2 mb-6">
                {detail.types.map((t) => (
                  <span 
                    key={t.type.name} 
                    className={`rounded-full px-4 py-1 text-xs font-bold uppercase tracking-widest shadow-sm ${TYPE_COLORS[t.type.name] || "bg-slate-600 text-white"}`}
                  >
                    {t.type.name}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-8 w-full max-w-md bg-slate-50 p-4 rounded-2xl mb-8">
                <div className="text-center">
                  <p className="text-xs text-slate-400 uppercase font-bold">Height</p>
                  <p className="text-lg font-bold">{detail.height / 10}m</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-400 uppercase font-bold">Weight</p>
                  <p className="text-lg font-bold">{detail.weight / 10}kg</p>
                </div>
              </div>

              {/* Progress Bars for Stats */}
              <div className="w-full space-y-4">
                <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Base Stats</h3>
                {detail.stats.map((s) => (
                  <div key={s.stat.name} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold capitalize">
                      <span>{s.stat.name}</span>
                      <span className="text-blue-600">{s.base_stat}</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 transition-all duration-500 ease-out" 
                        style={{ width: `${Math.min((s.base_stat / 150) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}