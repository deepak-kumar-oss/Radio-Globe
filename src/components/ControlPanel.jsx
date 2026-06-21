

import { useRef, useEffect, useState } from "react";
import AudioVisualizer from "./AudioVisualizer";

export default function ControlPanel({ currentStation, isPlaying, onTogglePlay, isMystery }) {
  const audioRef = useRef(null);
  const [volume, setVolume] = useState(0.8);
  

  const [status, setStatus] = useState("IDLE"); 

 
  useEffect(() => {
    if (!audioRef.current || !currentStation) return;

    if (isPlaying) {
      setStatus("CONNECTING");
      
      audioRef.current.play().catch((err) => {
        console.warn("Playback blocked or failed:", err);
        setStatus("ERROR");
        onTogglePlay(false);
      });
    } else {
      audioRef.current.pause();
      setStatus("IDLE");
    }
  }, [currentStation, isPlaying, onTogglePlay]);

  const handleVolumeChange = (e) => {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  if (!currentStation) {
    return (
      <div className="absolute bottom-6 left-6 right-6 md:left-6 md:right-auto md:w-80 p-4 bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-xl text-slate-400 text-sm shadow-xl">
        Zoom in and click a radio marker to tune in, or start a Geo Game!
      </div>
    );
  }

  return (
    <div className="absolute bottom-6 left-6 right-6 md:left-6 md:right-auto md:w-80 p-5 bg-slate-900/90 backdrop-blur-lg border border-cyan-500/30 rounded-xl text-white shadow-2xl transition-all duration-300 z-10">
      
     
      <audio 
        ref={audioRef} 
        src={currentStation.url_resolved} 
        preload="none"
        onLoadStart={() => setStatus("CONNECTING")}
        onWaiting={() => setStatus("CONNECTING")}
        onPlaying={() => setStatus("PLAYING")}
        onEnded={() => {
          setStatus("IDLE");
          onTogglePlay(false);
        }}
        onError={() => {
          setStatus("ERROR");
          onTogglePlay(false);
        }}
      />

      <div className="flex items-center gap-3 mb-3">
      
        {isMystery ? (
          <div className="w-10 h-10 rounded bg-fuchsia-950 border border-fuchsia-500 flex items-center justify-center text-lg animate-pulse shadow-[0_0_10px_rgba(217,70,239,0.3)]">❓</div>
        ) : currentStation.favicon ? (
          <img 
            src={currentStation.favicon} 
            alt="logo" 
            className="w-10 h-10 rounded bg-slate-800 object-cover border border-slate-700"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-10 h-10 rounded bg-cyan-950 border border-cyan-500/50 flex items-center justify-center text-xs text-cyan-400 font-bold uppercase">
            {currentStation.countrycode || "R"}
          </div>
        )}
        
        <div className="overflow-hidden flex-1">
          {/* MYSTERY MODE TEXT REPLACEMENT */}
          <h3 className="font-semibold text-sm truncate text-cyan-100">
            {isMystery ? "Classified Broadcast" : currentStation.name}
          </h3>
          <p className="text-xs text-slate-400 truncate">
            {isMystery ? "Listen carefully. Where is this?" : (currentStation.country || "Global Broadcast")}
          </p>
        </div>
      </div>

      
      {status === "ERROR" ? (
        <div className="w-full h-10 mb-4 bg-red-950/50 border border-red-900/50 rounded flex items-center justify-center">
          <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest">Stream Offline</span>
        </div>
      ) : status === "CONNECTING" ? (
        <div className="w-full h-10 mb-4 bg-slate-950/50 border border-slate-800 rounded flex items-center justify-center gap-3">
          <div className="w-3 h-3 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin"></div>
          <span className="text-[10px] text-cyan-500 font-bold uppercase tracking-widest animate-pulse">Connecting...</span>
        </div>
      ) : (
        <div className="mb-4">
          <AudioVisualizer isPlaying={status === "PLAYING"} />
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <button
          onClick={() => onTogglePlay(status !== "PLAYING")}
          disabled={status === "ERROR"}
          className={`px-4 py-2 text-xs tracking-wider uppercase font-bold rounded-lg transition-all ${
            status === "PLAYING" || status === "CONNECTING" 
              ? "bg-cyan-600 hover:bg-cyan-500 text-white" 
              : "bg-slate-700 hover:bg-slate-600 text-slate-200"
          } ${status === "ERROR" ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          {status === "PLAYING" || status === "CONNECTING" ? "Pause" : "Play"}
        </button>

        <div className="flex items-center gap-2 flex-1 max-w-[120px]">
          <span className="text-[10px] text-slate-400">VOL</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={handleVolumeChange}
            className="w-full accent-cyan-500 bg-slate-700 h-1 rounded-lg cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}