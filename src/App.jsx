// import { useState } from "react";
// import RadioGlobe from "./components/RadioGlobe";
// import ControlPanel from "./components/ControlPanel"; // Keep the one from the previous response

// export default function App() {
//   const [currentStation, setCurrentStation] = useState(null);
//   const [isPlaying, setIsPlaying] = useState(false);

//   return (
//     <div className="relative w-screen h-screen overflow-hidden bg-black select-none">
//       <div className="absolute top-6 left-6 pointer-events-none z-10">
//         <h1 className="text-2xl font-bold tracking-widest text-white uppercase font-sans drop-shadow-lg">
//           Radio <span className="text-cyan-400 font-light">Globe</span>
//         </h1>
//       </div>

//       <RadioGlobe onStationSelect={(station) => {
//         setCurrentStation(station);
//         setIsPlaying(true);
//       }} />

//       <ControlPanel 
//         currentStation={currentStation} 
//         isPlaying={isPlaying} 
//         onTogglePlay={setIsPlaying} 
//       />
//     </div>
//   );
// }



import { useState } from "react";
import RadioGlobe from "./components/RadioGlobe";
import ControlPanel from "./components/ControlPanel";

export default function App() {
  const [currentStation, setCurrentStation] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMystery, setIsMystery] = useState(false); // NEW: Tracks if the game is hiding data

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black select-none">
      <div className="absolute top-6 left-6 pointer-events-none z-10">
        <h1 className="text-2xl font-bold tracking-widest text-white uppercase font-sans drop-shadow-lg">
          Radio <span className="text-cyan-400 font-light">Globe</span>
        </h1>
      </div>

      <RadioGlobe 
        onStationSelect={(station, mystery = false) => {
          setCurrentStation(station);
          setIsPlaying(true);
          setIsMystery(mystery);
        }} 
      />

      <ControlPanel 
        currentStation={currentStation} 
        isPlaying={isPlaying} 
        onTogglePlay={setIsPlaying} 
        isMystery={isMystery}
      />
    </div>
  );
}