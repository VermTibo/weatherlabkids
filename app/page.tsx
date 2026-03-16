"use client"

import React, { useState, useEffect, useRef } from "react"
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'

const WeatherOverlay = ({ type }: { type: string | undefined }) => {
  if (!type) return null;
  return (
    <div className={`absolute inset-0 pointer-events-none z-110 overflow-hidden ${type.includes('lightning') ? 'animate-shake' : ''}`}>
      {type.includes('rain') && (
        <div className="absolute inset-0">
          {[...Array(60)].map((_, i) => (
            <div key={i} className="absolute bg-blue-600 w-1 h-10 rounded-full animate-rain" style={{ left: `${Math.random() * 100}%`, top: '-50px', animationDelay: `${Math.random() * 2}s`, animationDuration: `${0.4 + Math.random() * 0.2}s` }} />
          ))}
        </div>
      )}
      {(type === 'snow' || type === 'cold') && (
        <div className="absolute inset-0">
          {[...Array(40)].map((_, i) => (
            <div key={i} className="absolute bg-white border-2 border-slate-200 rounded-full animate-snow" style={{ width: '18px', height: '18px', left: `${Math.random() * 100}%`, top: '-20px', animationDelay: `${Math.random() * 5}s`, animationDuration: `${4 + Math.random() * 3}s` }} />
          ))}
        </div>
      )}
      {type.includes('lightning') && <div className="absolute inset-0 animate-flash bg-white/80 z-120" />}
    </div>
  );
};

export default function WeatherLabFinal() {
  const [hasStarted, setHasStarted] = useState(false);
  const [view, setView] = useState<"lab" | "map">("lab");
  const [selected, setSelected] = useState<string[]>([]);
  const [currentMatch, setCurrentMatch] = useState<any>(null);
  const [discovered, setDiscovered] = useState<string[]>([]);
  const [showWin, setShowWin] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);

  const LOCATIONS = [
    { n: "Zoo", c: [4.4214, 51.2172], e: "🦁" },
    { n: "MAS", c: [4.4051, 51.2289], e: "🏗️" },
    { n: "Markt", c: [4.3997, 51.2213], e: "🏛️" }
  ];

  const RECIPES: any = {
    "sun-warm": { id: "sun-warm", video: "/animation/Chill.mp4", effect: "sun", badge: "☀️", explanation: "Hittegolf!", science: "De zon is een enorme ster die de aarde verwarmt. Zonder de zon zou het hier -270 graden zijn!" },
    "cold-rain": { id: "cold-rain", video: "/animation/Droevig.mp4", effect: "rain", badge: "☔", explanation: "Stortbui!", science: "Regendruppels vallen met wel 30 km/u naar beneden. Dat is sneller dan jij kunt rennen!" },
    "cold-wind": { id: "cold-wind", video: "/animation/Koud.mp4", effect: "snow", badge: "❄️", explanation: "Sneeuwstorm!", science: "Sneeuwvlokken zijn eigenlijk bevroren waterkristallen." },
    "lightning-wind": { id: "lightning-wind", video: "/animation/Boos.mp4", effect: "lightning-rain", badge: "⚡", explanation: "Onweer!", science: "Bliksem is een enorme elektrische vonk door wrijving tussen wolken!" }
  };

  const INGREDIENTS = [
    { id: "sun", emoji: "☀️", color: "bg-yellow-400" },
    { id: "rain", emoji: "🌧️", color: "bg-blue-400" },
    { id: "wind", emoji: "💨", color: "bg-slate-300" },
    { id: "lightning", emoji: "⚡", color: "bg-purple-400" },
    { id: "warm", emoji: "🔥", color: "bg-orange-500" },
    { id: "cold", emoji: "❄️", color: "bg-cyan-300" }
  ];

  const resetGame = () => {
    setDiscovered([]); setSelected([]); setShowWin(false); setView("lab"); setHasStarted(false);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!searchQuery) return;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (data.length > 0) {
        mapInstance.current?.flyTo({
          center: [parseFloat(data[0].lon), parseFloat(data[0].lat)],
          zoom: 14,
          essential: true
        });
      }
    } catch (err) { console.error("Search failed", err); }
  };

  useEffect(() => {
    if (showWin) {
      const timer = setTimeout(() => resetGame(), 10000);
      return () => clearTimeout(timer);
    }
  }, [showWin]);

  useEffect(() => {
    if (hasStarted && view === "map" && mapContainer.current) {
      if (!mapInstance.current) {
        mapInstance.current = new maplibregl.Map({
          container: mapContainer.current,
          style: 'https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json',
          center: [4.4025, 51.2194], zoom: 13, pitch: 45
        });
      }
      setTimeout(() => mapInstance.current?.resize(), 100);
    }
  }, [view, hasStarted]);

  useEffect(() => {
    if (selected.length === 2) {
      const comboKey = [...selected].sort().join("-");
      const match = RECIPES[comboKey];
      if (match) {
        setCurrentMatch(match);
        if (!discovered.includes(match.id)) {
          const newD = [...discovered, match.id];
          setDiscovered(newD);
          if (newD.length === 4) setTimeout(() => setShowWin(true), 1500);
        }
      } else { setTimeout(() => setSelected([]), 800); }
    } else if (selected.length === 0) setCurrentMatch(null);
  }, [selected, discovered]);

  return (
    <main className="fixed inset-0 w-full h-full overflow-hidden bg-[#F3E5D8] text-slate-900 font-mono select-none">
      <style>{`
        @keyframes rain { to { transform: translateY(110vh); } }
        @keyframes snow { 0% { transform: translate(0, 0) rotate(0deg); } 100% { transform: translate(0, 110vh) rotate(360deg); } }
        @keyframes flash { 0%, 92% { opacity: 0; } 95% { opacity: 1; } 100% { opacity: 0; } }
        @keyframes shake { 0% { transform: translate(0,0); } 25% { transform: translate(-5px,5px); } 75% { transform: translate(5px,-5px); } }
        @keyframes confetti { 0% { transform: translateY(0) rotate(0); opacity: 1; } 100% { transform: translateY(100vh) rotate(720deg); opacity: 0; } }
        .animate-rain { animation: rain linear infinite; }
        .animate-snow { animation: snow linear infinite; }
        .animate-flash { animation: flash 3s infinite; }
        .animate-shake { animation: shake 0.1s infinite; }
        .animate-confetti { animation: confetti 3s ease-out forwards; }
        .neo-brutal { border: 3px solid #000; box-shadow: 4px 4px 0px #000; }
        @media (min-width: 768px) { .neo-brutal { border: 4px solid #000; box-shadow: 8px 8px 0px #000; } }
        .neo-brutal-sm { border: 2px solid #000; box-shadow: 3px 3px 0px #000; }
        .grid-paper { background-image: radial-gradient(#cbd5e1 1px, transparent 1px); background-size: 20px 20px; }
      `}</style>

      {/* WIN OVERLAY */}
      {showWin && (
        <div className="absolute inset-0 z-300 bg-blue-600/95 flex items-center justify-center p-4">
          <div className="bg-white neo-brutal p-8 text-center -rotate-2 max-w-xl">
            <h2 className="text-4xl md:text-6xl font-black uppercase mb-4 tracking-tighter">Super! 🏆</h2>
            <p className="mb-6 font-bold">Je hebt alle weerstypes gevonden!</p>
            <button onClick={resetGame} className="bg-yellow-400 neo-brutal px-8 py-3 text-xl font-black uppercase">Opnieuw Spelen</button>
          </div>
        </div>
      )}

      {/* KAART VIEW */}
      <div className={`absolute inset-0 z-100 ${view === 'map' ? 'block' : 'hidden'}`}>
        <div ref={mapContainer} className="w-full h-full bg-slate-200" />
        <WeatherOverlay type={currentMatch?.effect} />
        
        {/* Zoekbalk & Terug knop bovenaan */}
        <div className="absolute top-4 left-4 right-4 flex flex-col md:flex-row gap-2 z-120">
          <button onClick={() => setView('lab')} className="bg-yellow-400 neo-brutal px-4 py-2 font-black uppercase text-xs md:text-base self-start">← Lab</button>
          
          <form onSubmit={handleSearch} className="flex-1 flex gap-0 max-w-md">
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Zoek een stad of plek..." 
              className="flex-1 neo-brutal-sm px-4 py-2 text-sm outline-none font-bold"
            />
            <button type="submit" className="bg-blue-500 text-white neo-brutal-sm px-4 py-2 font-black text-xs uppercase">Zoek</button>
          </form>
        </div>

        {/* Locatie Knoppen onderaan */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 md:gap-4 z-120 w-[90%] md:w-auto overflow-x-auto pb-2 justify-center">
          {LOCATIONS.map((loc) => (
            <button 
              key={loc.n} 
              onClick={() => mapInstance.current?.flyTo({center: loc.c, zoom: 16, pitch: 60})} 
              className="bg-white neo-brutal-sm px-4 py-2 md:px-6 md:py-3 hover:-translate-y-1 transition-all flex flex-col items-center min-w-20"
            >
              <span className="text-xl md:text-2xl">{loc.e}</span>
              <span className="text-[10px] font-black uppercase">{loc.n}</span>
            </button>
          ))}
        </div>
      </div>

      {/* LAB VIEW */}
      <div className={`relative w-full h-full flex flex-col p-4 md:p-8 overflow-y-auto ${view === 'lab' ? 'flex' : 'hidden'}`}>
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6 shrink-0">
          <div className="bg-white neo-brutal px-6 py-2 md:py-4 -rotate-1">
            <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight italic">Weather<span className="text-blue-600">Lab Kids</span></h1>
          </div>
          <div className="flex gap-2 bg-white neo-brutal p-2 px-4 italic">
            {Object.values(RECIPES).map((r: any) => (
                <div key={r.id} className={`w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-black flex items-center justify-center text-lg md:text-xl transition-all ${discovered.includes(r.id) ? 'bg-green-400 rotate-12' : 'bg-slate-100 opacity-30 grayscale'}`}>
                    {r.badge}
                </div>
            ))}
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 min-h-0">
          <div className={`w-full lg:w-1/4 ${currentMatch ? 'block' : 'hidden lg:block lg:opacity-0'}`}>
            <div className="bg-white neo-brutal p-4 rotate-1 grid-paper border-t-8 border-t-yellow-400">
               <h4 className="font-black text-xs uppercase mb-2 bg-black text-white px-2 py-1 inline-block">Wist je dat?</h4>
               <p className="text-xs md:text-base font-bold italic leading-tight">{currentMatch?.science || "Kies ingrediënten!"}</p>
            </div>
          </div>

          <div className={`relative bg-white neo-brutal p-2 md:p-4 w-full max-w-70 md:max-w-100 aspect-square flex items-center justify-center overflow-hidden shrink-0 ${currentMatch?.effect.includes('lightning') ? 'animate-shake' : ''}`}>
             <video key={currentMatch?.video || "normal"} autoPlay muted playsInline loop className="w-full h-full object-cover">
               <source src={currentMatch?.video || "/animation/normal.mp4"} type="video/mp4" />
             </video>
          </div>

          <div className={`w-full lg:w-1/4 ${currentMatch ? 'block' : 'hidden lg:block lg:opacity-0'}`}>
            <div className="bg-white neo-brutal p-4 md:p-6 -rotate-1 border-t-8 border-t-blue-500">
               <p className="text-xl md:text-3xl font-black mb-4 uppercase italic">{currentMatch?.explanation}</p>
               <button onClick={() => setView('map')} className="w-full bg-blue-500 text-white font-black py-3 neo-brutal-sm text-xs uppercase">Open de Kaart ➔</button>
            </div>
          </div>
        </div>

        <footer className="flex flex-col items-center gap-4 mt-6 shrink-0 pb-6">
          <div className="flex gap-4 md:gap-8">
            {[0, 1].map(i => (
              <div key={i} className={`w-16 h-16 md:w-24 md:h-24 neo-brutal flex items-center justify-center text-3xl md:text-5xl bg-white ${selected[i] ? 'rotate-6 scale-105' : 'bg-slate-50 opacity-40 shadow-none'}`}>
                {selected[i] ? INGREDIENTS.find(ing => ing.id === selected[i])?.emoji : ""}
              </div>
            ))}
          </div>
          <div className="bg-white neo-brutal p-3 md:p-4 flex flex-wrap gap-2 md:gap-4 justify-center">
            {INGREDIENTS.map(ing => (
              <button key={ing.id} disabled={selected.includes(ing.id)} onClick={() => selected.length < 2 && setSelected([...selected, ing.id])} className={`${ing.color} w-10 h-10 md:w-14 md:h-14 neo-brutal-sm text-xl md:text-2xl flex items-center justify-center active:translate-y-1 transition-all disabled:opacity-20`}>
                {ing.emoji}
              </button>
            ))}
          </div>
          <button onClick={() => setSelected([])} className={`font-black text-[10px] md:text-xs uppercase bg-red-100 text-red-600 px-4 py-2 neo-brutal-sm ${selected.length > 0 ? 'visible' : 'invisible'}`}>Reset</button>
        </footer>
      </div>

      {!hasStarted && (
        <div className="absolute inset-0 z-200 flex items-center justify-center bg-[#F3E5D8] grid-paper p-6 text-center">
          <div>
            <div className="bg-white neo-brutal p-8 md:p-16 -rotate-2 mb-8">
               <h2 className="text-5xl md:text-8xl font-black uppercase italic leading-none tracking-tighter">Weather<br/><span className="text-blue-600">Lab Kids</span></h2>
            </div>
            <button onClick={() => setHasStarted(true)} className="bg-yellow-400 neo-brutal px-10 py-5 text-xl md:text-3xl font-black uppercase">Start!</button>
          </div>
        </div>
      )}
    </main>
  );
}