import { useEffect, useState } from "react";

export default function VoiceController({ onTogglePlay, onSelectNext }) {
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      const command = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
      console.log("Voice Command Recognized:", command);

      if (command.includes("play") || command.includes("start")) {
        onTogglePlay(true);
      } else if (command.includes("stop") || command.includes("pause")) {
        onTogglePlay(false);
      } else if (command.includes("next") || command.includes("change")) {
        onSelectNext();
      }
    };

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);

    recognition.start();
    return () => recognition.stop();
  }, [onTogglePlay, onSelectNext]);

  return (
    <div className="absolute top-6 right-6 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 border border-slate-700/50 rounded-full flex items-center gap-2 text-xs text-slate-300">
      <span className={`w-2 h-2 rounded-full ${isListening ? "bg-emerald-500 animate-pulse" : "bg-slate-500"}`}></span>
      <span>Voice Control Active {"(Say: 'Play', 'Stop', 'Next')"}</span>
    </div>
  );
}