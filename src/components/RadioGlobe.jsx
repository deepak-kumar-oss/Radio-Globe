
// import { useEffect, useRef, useState, useMemo } from "react";
// import Globe from "react-globe.gl";
// import { radioService } from "../services/radioService";

// // Helper to find the center of a country for labels
// const getPolygonCenter = (feature) => {
//   if (!feature?.geometry) return { lat: 0, lng: 0 };
//   const type = feature.geometry.type;
//   const coords = feature.geometry.coordinates;
//   let pts = [];
//   if (type === 'Polygon') pts = coords[0];
//   else if (type === 'MultiPolygon') pts = coords[0][0]; 
//   if (!pts || pts.length === 0) return { lat: 0, lng: 0 };
//   let latSum = 0, lngSum = 0;
//   pts.forEach(p => { lngSum += p[0]; latSum += p[1]; });
//   return { lat: latSum / pts.length, lng: lngSum / pts.length };
// };

// const MAP_THEMES = {
//   dark: { name: "Cyber Dark", url: "//unpkg.com/three-globe/example/img/earth-dark.jpg" },
//   night: { name: "City Lights", url: "//unpkg.com/three-globe/example/img/earth-night.jpg" },
//   blue: { name: "Blue Marble", url: "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg" },
//   day: { name: "Satellite Day", url: "//unpkg.com/three-globe/example/img/earth-day.jpg" },
// };

// export default function RadioGlobe({ onStationSelect }) {
//   const globeRef = useRef(null);
  
//   const [countriesGeo, setCountriesGeo] = useState([]);
//   const [countryStats, setCountryStats] = useState([]);
//   const [globalStations, setGlobalStations] = useState([]);
  
//   const [altitude, setAltitude] = useState(2.5);
//   const [isNetworkLoading, setIsNetworkLoading] = useState(true);
//   const [hoveredPoint, setHoveredPoint] = useState(null);
//   const [nearbyStations, setNearbyStations] = useState([]);
  
//   const [showLabels, setShowLabels] = useState(false);
//   const [activeTheme, setActiveTheme] = useState('dark');

//   // Geo Game State
//   const [gameActive, setGameActive] = useState(false);
//   const [targetStation, setTargetStation] = useState(null);
//   const [guessState, setGuessState] = useState(null); 
//   const [clickCoords, setClickCoords] = useState(null);

//   useEffect(() => {
//     fetch("/country_polygon.geojson").then(res => res.json()).then(data => setCountriesGeo(data.features.filter(f => f.properties.ISO_A2 !== "AQ")));
//     radioService.getCountries().then(setCountryStats);
//     radioService.getGlobalStations().then(data => {
//       setGlobalStations(data);
//       setIsNetworkLoading(false);
//     });
//   }, []);

//   useEffect(() => {
//     const interval = setInterval(() => {
//       if (globeRef.current) {
//         const pov = globeRef.current.pointOfView();
//         setAltitude(pov.altitude);
        
//         if (pov.altitude < 1.8 && globalStations.length > 0 && !gameActive) {
//           const sorted = [...globalStations].sort((a, b) => {
//             const distA = Math.pow(a.lat - pov.lat, 2) + Math.pow(a.lng - pov.lng, 2);
//             const distB = Math.pow(b.lat - pov.lat, 2) + Math.pow(b.lng - pov.lng, 2);
//             return distA - distB;
//           }).slice(0, 15);
//           setNearbyStations(sorted);
//         }
//       }
//     }, 300); 
//     return () => clearInterval(interval);
//   }, [globalStations, gameActive]);

//   useEffect(() => {
//     if (globeRef.current) globeRef.current.renderer().domElement.style.cursor = hoveredPoint ? 'pointer' : 'grab';
//   }, [hoveredPoint]);

//   const isZoomedIn = altitude < 1.8;

//   const mergedPolygons = useMemo(() => {
//     return countriesGeo.map(feature => {
//       const stat = countryStats.find(s => s.iso_3166_1 === feature.properties.ISO_A2);
//       return { ...feature, properties: { ...feature.properties, stationCount: stat ? stat.stationcount : 0 } };
//     });
//   }, [countriesGeo, countryStats]);

//   const labelsData = useMemo(() => {
//     if (!showLabels || gameActive) return [];
//     return mergedPolygons.map(p => {
//       const center = getPolygonCenter(p);
//       return { lat: center.lat, lng: center.lng, name: p.properties.ADMIN || p.properties.SOVEREIGNT };
//     });
//   }, [mergedPolygons, showLabels, gameActive]);

//   const activeArcs = useMemo(() => {
//     if (gameActive && guessState === 'wrong' && clickCoords && targetStation) {
//       return [{ startLat: clickCoords.lat, startLng: clickCoords.lng, endLat: targetStation.lat, endLng: targetStation.lng }];
//     }
//     return [];
//   }, [gameActive, guessState, clickCoords, targetStation]);

//   const targetCountryName = useMemo(() => {
//     if (!targetStation) return "";
//     return countriesGeo.find(f => f.properties.ISO_A2 === targetStation.countrycode?.toUpperCase())?.properties.ADMIN || targetStation.country;
//   }, [targetStation, countriesGeo]);


//   const handleProximityClick = (coords) => {
//     if (!coords || globalStations.length === 0) return;

//     let closest = null;
//     let minDist = Infinity;

//     for (let i = 0; i < globalStations.length; i++) {
//       const station = globalStations[i];
//       const dist = Math.pow(station.lat - coords.lat, 2) + Math.pow(station.lng - coords.lng, 2);
//       if (dist < minDist) {
//         minDist = dist;
//         closest = station;
//       }
//     }

//     if (closest && minDist < 100) { 
//       onStationSelect(closest);
//       if (globeRef.current) {
//         globeRef.current.pointOfView({ lat: closest.lat, lng: closest.lng, altitude: globeRef.current.pointOfView().altitude }, 800);
//       }
//     }
//   };

//   const startGeoGame = () => {
//     const validStations = globalStations.filter(s => s.countrycode && s.countrycode.length === 2 && s.lat && s.lng);
//     const station = validStations[Math.floor(Math.random() * validStations.length)];
    
//     setTargetStation(station);
//     setGameActive(true);
//     setGuessState(null);
//     setClickCoords(null);
//     setNearbyStations([]); 
//     setShowLabels(false);

//     onStationSelect(station, true); 
//     if (globeRef.current) globeRef.current.pointOfView({ altitude: 2.5 }, 1500);
//   };

//   const handleCountryClick = (polygon, coords) => {
//     if (!globeRef.current || !coords) return; 

//     if (gameActive) {
//       if (guessState !== null) return; 
      
//       setClickCoords(coords);
//       const clickedIso = polygon.properties.ISO_A2;
//       const actualIso = targetStation.countrycode.toUpperCase();

//       if (clickedIso === actualIso) {
//         setGuessState('correct');
//         onStationSelect(targetStation, false); 
//         globeRef.current.pointOfView({ lat: coords.lat, lng: coords.lng, altitude: 0.6 }, 1000);
//       } else {
//         setGuessState('wrong');
//         onStationSelect(targetStation, false); 
//         globeRef.current.pointOfView({ lat: targetStation.lat, lng: targetStation.lng, altitude: 1.2 }, 2500);
//       }
//       return;
//     }

//     if (isZoomedIn) {
//       handleProximityClick(coords);
//       return;
//     }

//     if (polygon.properties.stationCount === 0) return;
//     const currentAlt = globeRef.current.pointOfView().altitude;
//     globeRef.current.pointOfView({ lat: coords.lat, lng: coords.lng, altitude: currentAlt < 1.5 ? currentAlt : 0.8 }, 1000);
//   };

//   return (
//     <div className="w-full h-screen bg-black relative">
      
//       {!gameActive && !isNetworkLoading && (
//         <div className="absolute top-20 left-6 z-20 flex flex-col gap-3">
//           <div className="flex bg-slate-900/80 backdrop-blur-md rounded-full border border-slate-700/50 p-1 shadow-lg w-max">
//             {Object.entries(MAP_THEMES).map(([key, theme]) => (
//               <button
//                 key={key}
//                 onClick={() => setActiveTheme(key)}
//                 className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase transition-all ${
//                   activeTheme === key ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
//                 }`}
//               >
//                 {theme.name}
//               </button>
//             ))}
//           </div>

//           <button onClick={() => setShowLabels(!showLabels)} className={`flex items-center w-max gap-2 px-4 py-2 rounded-full text-xs font-bold tracking-widest uppercase transition-all shadow-lg backdrop-blur-md border ${showLabels ? 'bg-cyan-900/80 text-cyan-300 border-cyan-500' : 'bg-slate-900/80 text-slate-400 border-slate-700/50 hover:border-slate-500'}`}>
//             <div className={`w-2 h-2 rounded-full transition-colors ${showLabels ? 'bg-cyan-400' : 'bg-slate-600'}`}></div>
//             Map Labels
//           </button>

//           <button onClick={startGeoGame} className="w-max px-6 py-2 bg-fuchsia-900/80 border border-fuchsia-500 text-fuchsia-300 rounded-full text-xs font-bold tracking-widest uppercase hover:bg-fuchsia-800 transition-colors shadow-[0_0_15px_rgba(217,70,239,0.5)]">
//             Play GeoRadio Game
//           </button>
//         </div>
//       )}

//       {gameActive && (
//         <div className="absolute top-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4 w-[90%] max-w-md">
//           <div className="w-full bg-slate-900/95 backdrop-blur-xl p-6 border border-fuchsia-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10 text-center transition-all duration-500">
//              {guessState === null ? (
//                <>
//                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-fuchsia-950/50 border border-fuchsia-500/50 mb-3 animate-pulse">
//                    <span className="text-xl">🎧</span>
//                  </div>
//                  <h2 className="text-fuchsia-400 font-bold uppercase tracking-widest text-lg">Where in the world?</h2>
//                  <p className="text-slate-300 text-sm mt-2 font-medium">Listen closely. Click the correct country.</p>
//                </>
//              ) : guessState === 'correct' ? (
//                <>
//                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-950/50 border border-emerald-500/50 mb-3">
//                    <span className="text-xl">🎯</span>
//                  </div>
//                  <h2 className="text-emerald-400 font-bold uppercase tracking-widest text-lg">Spot On!</h2>
//                  <p className="text-slate-200 text-sm mt-2 font-medium">
//                    This broadcast was indeed coming from <span className="text-emerald-300 font-bold">{targetCountryName}</span>!
//                  </p>
//                </>
//              ) : (
//                <>
//                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-950/50 border border-red-500/50 mb-3">
//                    <span className="text-xl">❌</span>
//                  </div>
//                  <h2 className="text-red-400 font-bold uppercase tracking-widest text-lg">Incorrect</h2>
//                  <p className="text-slate-200 text-sm mt-2 font-medium leading-relaxed">
//                    The actual transmission was broadcasting from <br/>
//                    <span className="text-emerald-400 font-bold text-base bg-emerald-950/30 px-2 py-1 rounded inline-block mt-1 border border-emerald-900">
//                      {targetCountryName}
//                    </span>
//                  </p>
//                </>
//              )}
//           </div>
          
//           {guessState !== null && (
//             <div className="flex gap-4 w-full justify-center">
//               <button onClick={startGeoGame} className="flex-1 max-w-[160px] py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-lg active:scale-95">
//                 Next Round
//               </button>
//               <button onClick={() => { setGameActive(false); setGuessState(null); }} className="flex-1 max-w-[120px] py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-95">
//                 Quit Game
//               </button>
//             </div>
//           )}
//         </div>
//       )}

//       {isNetworkLoading && (
//         <div className="absolute top-6 right-6 z-20 flex items-center gap-3 px-4 py-2 bg-slate-900/80 border border-cyan-500/30 rounded-full shadow-lg">
//           <div className="w-3 h-3 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin"></div>
//           <span className="text-xs text-cyan-400 font-bold tracking-widest uppercase">Connecting Grid</span>
//         </div>
//       )}

//       {isZoomedIn && !isNetworkLoading && !gameActive && nearbyStations.length > 0 && (
//         <div className="absolute top-6 right-6 bottom-32 w-64 bg-slate-900/80 backdrop-blur-md border border-slate-700/50 rounded-xl p-3 overflow-y-auto z-10 hidden md:flex flex-col gap-1 shadow-2xl custom-scrollbar">
//           <div className="sticky top-0 bg-slate-900/90 backdrop-blur pb-2 pt-1 z-10 border-b border-slate-700/50 mb-2">
//             <h3 className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-2">
//               <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span> Local Radar
//             </h3>
//           </div>
//           {nearbyStations.map(station => (
//             <button key={station.stationuuid} onClick={() => onStationSelect(station)} onMouseEnter={() => setHoveredPoint(station)} onMouseLeave={() => setHoveredPoint(null)} className="text-left w-full p-2 hover:bg-slate-800/80 rounded-lg border border-transparent hover:border-cyan-500/30 transition-all group">
//               <div className="text-sm text-cyan-100 font-semibold truncate group-hover:text-white transition-colors">{station.name}</div>
//               <div className="text-[10px] text-slate-400 truncate mt-0.5">{station.tags || station.country || "General"}</div>
//             </button>
//           ))}
//         </div>
//       )}

//       <Globe
//         ref={globeRef}
//         globeImageUrl={MAP_THEMES[activeTheme].url}
//         bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
//         atmosphereColor={activeTheme === 'day' ? "lightblue" : "cyan"}
//         atmosphereAltitude={0.15}
        
//         onGlobeClick={(coords) => {
//           if (isZoomedIn && !gameActive) handleProximityClick(coords);
//         }}
        
//         htmlElementsData={labelsData}
//         htmlElement={d => {
//           const el = document.createElement('div');
//           el.innerHTML = d.name;
//           el.style.color = 'rgba(255, 255, 255, 0.7)';
//           el.style.fontSize = '11px';
//           el.style.fontFamily = 'ui-sans-serif, system-ui, sans-serif';
//           el.style.fontWeight = '600';
//           el.style.pointerEvents = 'none'; 
//           el.style.textShadow = '0px 2px 4px rgba(0,0,0,0.8), 0px 0px 2px rgba(0,0,0,1)';
//           el.style.transform = 'translate(-50%, -50%)';
//           el.style.whiteSpace = 'nowrap';
//           return el;
//         }}

//         polygonsData={mergedPolygons}
//         polygonAltitude={d => Math.max(0.01, Math.log10(d.properties.stationCount || 1) * 0.015)}
//         polygonCapColor={d => {
//           if (gameActive) return "rgba(0, 0, 0, 0.4)"; 
//           if (isZoomedIn) return "rgba(0, 0, 0, 0.1)"; 
//           return d.properties.stationCount > 0 ? "rgba(0, 255, 255, 0.35)" : "rgba(20, 20, 20, 0.2)";
//         }}
//         polygonSideColor={() => "rgba(0, 255, 255, 0.15)"}
//         polygonStrokeColor={() => "#00ffff"}
//         onPolygonClick={(polygon, event, coords) => handleCountryClick(polygon, coords)}
        
//         polygonLabel={d => (isZoomedIn || gameActive) ? null : `
//           <div style="background: rgba(15,23,42,0.9); border: 1px solid #334155; padding: 12px; border-radius: 8px; font-family: sans-serif;">
//             <b style="color: #22d3ee; font-size: 14px; display: block; margin-bottom: 4px;">
//               ${d.properties.ADMIN || d.properties.SOVEREIGNT}
//             </b>
//             <span style="color: #94a3b8; font-size: 12px;">Total Stations: ${d.properties.stationCount || 0}</span>
//           </div>
//         `}

//         pointsData={gameActive ? [] : (isZoomedIn ? globalStations : [])}
//         pointLat="lat"
//         pointLng="lng"
//         pointColor={d => d === hoveredPoint ? "#ffffff" : "#22d3ee"}
//         pointRadius={d => d === hoveredPoint ? 0.6 : 0.15}
//         pointAltitude={d => d === hoveredPoint ? 0.05 : 0.01}
//         onPointHover={setHoveredPoint}
//         onPointClick={(point) => onStationSelect(point)}
        
//         pointLabel={d => `
//           <div style="background: rgba(15,23,42,0.9); border: 1px solid #334155; padding: 12px; border-radius: 8px; font-family: sans-serif;">
//             <b style="color: #22d3ee; font-size: 14px; display: block; margin-bottom: 4px;">${d.name}</b>
//             <span style="color: #94a3b8; font-size: 12px;">Tags: ${d.tags || 'None'}</span>
//           </div>
//         `}

//         arcsData={activeArcs}
//         arcStartLat="startLat"
//         arcStartLng="startLng"
//         arcEndLat="endLat"
//         arcEndLng="endLng"
//         arcColor={() => ['#ef4444', '#10b981']}
//         arcDashLength={0.5}
//         arcDashGap={0.02}
//         arcDashAnimateTime={1500}
//         arcAltitudeAutoScale={0.3} 
//         arcStroke={0.8} 
//       />
//     </div>
//   );
// }

import { useEffect, useRef, useState, useMemo } from "react";
import Globe from "react-globe.gl";
import { radioService } from "../services/radioService";

const getPolygonCenter = (feature) => {
  if (!feature?.geometry) return { lat: 0, lng: 0 };
  const type = feature.geometry.type;
  const coords = feature.geometry.coordinates;
  let pts = [];
  if (type === 'Polygon') pts = coords[0];
  else if (type === 'MultiPolygon') pts = coords[0][0]; 
  if (!pts || pts.length === 0) return { lat: 0, lng: 0 };
  let latSum = 0, lngSum = 0;
  pts.forEach(p => { lngSum += p[0]; latSum += p[1]; });
  return { lat: latSum / pts.length, lng: lngSum / pts.length };
};

const MAP_THEMES = {
  dark: { name: "Cyber", url: "//unpkg.com/three-globe/example/img/earth-dark.jpg" },
  night: { name: "Lights", url: "//unpkg.com/three-globe/example/img/earth-night.jpg" },
  blue: { name: "Marble", url: "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg" },
  day: { name: "Satellite", url: "//unpkg.com/three-globe/example/img/earth-day.jpg" },
};

export default function RadioGlobe({ onStationSelect }) {
  const globeRef = useRef(null);
  
  const [countriesGeo, setCountriesGeo] = useState([]);
  const [countryStats, setCountryStats] = useState([]);
  const [globalStations, setGlobalStations] = useState([]);
  
  const [altitude, setAltitude] = useState(2.5);
  const [isNetworkLoading, setIsNetworkLoading] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [nearbyStations, setNearbyStations] = useState([]);
  
  const [showLabels, setShowLabels] = useState(false);
  const [activeTheme, setActiveTheme] = useState('dark');
  
  const [mobileRadarOpen, setMobileRadarOpen] = useState(false);

  const [gameActive, setGameActive] = useState(false);
  const [targetStation, setTargetStation] = useState(null);
  const [guessState, setGuessState] = useState(null); 
  const [clickCoords, setClickCoords] = useState(null);

  useEffect(() => {
    fetch("/country_polygon.geojson").then(res => res.json()).then(data => setCountriesGeo(data.features.filter(f => f.properties.ISO_A2 !== "AQ")));
    radioService.getCountries().then(setCountryStats);
    radioService.getGlobalStations().then(data => {
      setGlobalStations(data);
      setIsNetworkLoading(false);
    });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (globeRef.current) {
        const pov = globeRef.current.pointOfView();
        setAltitude(pov.altitude);
        
        if (pov.altitude < 1.8 && globalStations.length > 0 && !gameActive) {
          const sorted = [...globalStations].sort((a, b) => {
            const distA = Math.pow(a.lat - pov.lat, 2) + Math.pow(a.lng - pov.lng, 2);
            const distB = Math.pow(b.lat - pov.lat, 2) + Math.pow(b.lng - pov.lng, 2);
            return distA - distB;
          }).slice(0, 15);
          setNearbyStations(sorted);
        }
      }
    }, 300); 
    return () => clearInterval(interval);
  }, [globalStations, gameActive]);

  useEffect(() => {
    if (globeRef.current) globeRef.current.renderer().domElement.style.cursor = hoveredPoint ? 'pointer' : 'grab';
  }, [hoveredPoint]);

  const isZoomedIn = altitude < 1.8;

  const mergedPolygons = useMemo(() => {
    return countriesGeo.map(feature => {
      const stat = countryStats.find(s => s.iso_3166_1 === feature.properties.ISO_A2);
      return { ...feature, properties: { ...feature.properties, stationCount: stat ? stat.stationcount : 0 } };
    });
  }, [countriesGeo, countryStats]);

  const labelsData = useMemo(() => {
    if (!showLabels || gameActive) return [];
    return mergedPolygons.map(p => {
      const center = getPolygonCenter(p);
      return { lat: center.lat, lng: center.lng, name: p.properties.ADMIN || p.properties.SOVEREIGNT };
    });
  }, [mergedPolygons, showLabels, gameActive]);

  const activeArcs = useMemo(() => {
    if (gameActive && guessState === 'wrong' && clickCoords && targetStation) {
      return [{ startLat: clickCoords.lat, startLng: clickCoords.lng, endLat: targetStation.lat, endLng: targetStation.lng }];
    }
    return [];
  }, [gameActive, guessState, clickCoords, targetStation]);

  const targetCountryName = useMemo(() => {
    if (!targetStation) return "";
    return countriesGeo.find(f => f.properties.ISO_A2 === targetStation.countrycode?.toUpperCase())?.properties.ADMIN || targetStation.country;
  }, [targetStation, countriesGeo]);

  const handleProximityClick = (coords) => {
    if (!coords || globalStations.length === 0) return;
    let closest = null;
    let minDist = Infinity;
    for (let i = 0; i < globalStations.length; i++) {
      const station = globalStations[i];
      const dist = Math.pow(station.lat - coords.lat, 2) + Math.pow(station.lng - coords.lng, 2);
      if (dist < minDist) { minDist = dist; closest = station; }
    }
    if (closest && minDist < 100) { 
      onStationSelect(closest);
      if (globeRef.current) {
        globeRef.current.pointOfView({ lat: closest.lat, lng: closest.lng, altitude: globeRef.current.pointOfView().altitude }, 800);
      }
    }
  };

  const startGeoGame = () => {
    const validStations = globalStations.filter(s => s.countrycode && s.countrycode.length === 2 && s.lat && s.lng);
    const station = validStations[Math.floor(Math.random() * validStations.length)];
    setTargetStation(station);
    setGameActive(true);
    setGuessState(null);
    setClickCoords(null);
    setNearbyStations([]); 
    setShowLabels(false);
    setMobileRadarOpen(false); 
    onStationSelect(station, true); 
    if (globeRef.current) globeRef.current.pointOfView({ altitude: 2.5 }, 1500);
  };

  const handleCountryClick = (polygon, coords) => {
    if (!globeRef.current || !coords) return; 

    if (gameActive) {
      if (guessState !== null) return; 
      setClickCoords(coords);
      const clickedIso = polygon.properties.ISO_A2;
      const actualIso = targetStation.countrycode.toUpperCase();

      if (clickedIso === actualIso) {
        setGuessState('correct');
        onStationSelect(targetStation, false); 
        globeRef.current.pointOfView({ lat: coords.lat, lng: coords.lng, altitude: 0.6 }, 1000);
      } else {
        setGuessState('wrong');
        onStationSelect(targetStation, false); 
        globeRef.current.pointOfView({ lat: targetStation.lat, lng: targetStation.lng, altitude: 1.2 }, 2500);
      }
      return;
    }

    if (isZoomedIn) {
      handleProximityClick(coords);
      return;
    }

    if (polygon.properties.stationCount === 0) return;
    const currentAlt = globeRef.current.pointOfView().altitude;
    globeRef.current.pointOfView({ lat: coords.lat, lng: coords.lng, altitude: currentAlt < 1.5 ? currentAlt : 0.8 }, 1000);
  };

  return (
    <div className="w-full h-[100dvh] bg-black relative overflow-hidden">
      
      {!gameActive && !isNetworkLoading && (
        <div className="absolute top-16 md:top-20 left-4 md:left-6 z-20 flex flex-col gap-2 md:gap-3 max-w-[80vw]">
          
          <div className="flex flex-wrap bg-slate-900/80 backdrop-blur-md rounded-xl md:rounded-full border border-slate-700/50 p-1 shadow-lg w-max gap-1">
            {Object.entries(MAP_THEMES).map(([key, theme]) => (
              <button
                key={key}
                onClick={() => setActiveTheme(key)}
                className={`px-2 py-1.5 md:px-3 md:py-1.5 rounded-lg md:rounded-full text-[9px] md:text-[10px] font-bold tracking-widest uppercase transition-all ${
                  activeTheme === key ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {theme.name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2 md:gap-3">
            <button onClick={() => setShowLabels(!showLabels)} className={`flex items-center w-max gap-2 px-3 py-2 md:px-4 md:py-2 rounded-full text-[10px] md:text-xs font-bold tracking-widest uppercase transition-all shadow-lg backdrop-blur-md border ${showLabels ? 'bg-cyan-900/80 text-cyan-300 border-cyan-500' : 'bg-slate-900/80 text-slate-400 border-slate-700/50 hover:border-slate-500'}`}>
              <div className={`w-1.5 h-1.5 md:w-2 md:h-2 rounded-full transition-colors ${showLabels ? 'bg-cyan-400' : 'bg-slate-600'}`}></div>
              Labels
            </button>

            <button onClick={startGeoGame} className="w-max px-3 py-2 md:px-6 md:py-2 bg-fuchsia-900/80 border border-fuchsia-500 text-fuchsia-300 rounded-full text-[10px] md:text-xs font-bold tracking-widest uppercase hover:bg-fuchsia-800 transition-colors shadow-[0_0_15px_rgba(217,70,239,0.5)]">
              GeoRadio
            </button>
          </div>
        </div>
      )}

      {gameActive && (
        <div className="absolute top-16 md:top-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-4 w-[95%] max-w-md">
          <div className="w-full bg-slate-900/95 backdrop-blur-xl p-4 md:p-6 border border-fuchsia-500/30 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10 text-center transition-all duration-500">
             {guessState === null ? (
               <>
                 {/* <div className="inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full bg-fuchsia-950/50 border border-fuchsia-500/50 mb-3 animate-pulse">
                   <span className="text-base md:text-lg">🎧</span>
                 </div> */}
                 <h2 className="text-fuchsia-400 font-bold uppercase tracking-widest text-base md:text-lg">Where in the world?</h2>
                 <p className="text-slate-300 text-xs md:text-sm mt-2 font-medium">Listen closely. Tap the correct country.</p>
               </>
             ) : guessState === 'correct' ? (
               <>
                 {/* <div className="inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full bg-emerald-950/50 border border-emerald-500/50 mb-3">
                   <span className="text-base md:text-lg">🎯</span>
                 </div> */}
                 <h2 className="text-emerald-400 font-bold uppercase tracking-widest text-base md:text-lg">Spot On!</h2>
                 <p className="text-slate-200 text-xs md:text-sm mt-2 font-medium">
                   This broadcast was indeed coming from <span className="text-emerald-300 font-bold">{targetCountryName}</span>!
                 </p>
               </>
             ) : (
               <>
                 {/* <div className="inline-flex items-center justify-center w-8 h-8 md:w-10 md:h-10 rounded-full bg-red-950/50 border border-red-500/50 mb-3">
                   <span className="text-base md:text-lg">❌</span>
                 </div> */}
                 <h2 className="text-red-400 font-bold uppercase tracking-widest text-base md:text-lg">Incorrect</h2>
                 <p className="text-slate-200 text-xs md:text-sm mt-2 font-medium leading-relaxed">
                   The actual transmission was broadcasting from <br/>
                   <span className="text-emerald-400 font-bold text-sm md:text-base bg-emerald-950/30 px-2 py-1 rounded inline-block mt-1 border border-emerald-900">
                     {targetCountryName}
                   </span>
                 </p>
               </>
             )}
          </div>
          
          {guessState !== null && (
            <div className="flex gap-2 md:gap-4 w-full justify-center">
              <button onClick={startGeoGame} className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all shadow-lg active:scale-95">
                Next Round
              </button>
              <button onClick={() => { setGameActive(false); setGuessState(null); }} className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-300 rounded-xl text-[10px] md:text-xs font-bold uppercase tracking-wider transition-all active:scale-95">
                Quit Game
              </button>
            </div>
          )}
        </div>
      )}

      {isNetworkLoading && (
        <div className="absolute top-4 right-4 md:top-6 md:right-6 z-20 flex items-center gap-2 md:gap-3 px-3 py-1.5 md:px-4 md:py-2 bg-slate-900/80 border border-cyan-500/30 rounded-full shadow-lg">
          <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin"></div>
          <span className="text-[9px] md:text-xs text-cyan-400 font-bold tracking-widest uppercase">Connecting...</span>
        </div>
      )}

      {isZoomedIn && !isNetworkLoading && !gameActive && nearbyStations.length > 0 && (
        <button 
          onClick={() => setMobileRadarOpen(!mobileRadarOpen)}
          className="md:hidden absolute top-4 right-4 z-30 px-3 py-2 bg-slate-900/90 border border-cyan-500/50 rounded-full text-[10px] font-bold text-cyan-400 uppercase tracking-widest shadow-lg flex items-center gap-2"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse"></span>
          Radar
        </button>
      )}

      
      {isZoomedIn && !isNetworkLoading && !gameActive && nearbyStations.length > 0 && (
        <div className={`
          absolute z-20 bg-slate-900/90 backdrop-blur-md border border-slate-700/50 shadow-2xl flex flex-col custom-scrollbar overflow-y-auto transition-all duration-300
          ${mobileRadarOpen ? 'bottom-[140px] left-4 right-4 top-auto max-h-[40vh] rounded-xl opacity-100 translate-y-0' : 'bottom-[140px] left-4 right-4 top-auto max-h-[40vh] rounded-xl opacity-0 translate-y-10 pointer-events-none'}
          md:pointer-events-auto md:opacity-100 md:translate-y-0 md:top-6 md:right-6 md:bottom-32 md:left-auto md:w-64 md:rounded-xl p-0
        `}>
          <div className="sticky top-0 bg-slate-900 z-10 border-b border-slate-700/50 px-3 py-3 flex justify-between items-center w-full">
            <h3 className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse hidden md:block"></span> 
              Local Radar
            </h3>
            <button onClick={() => setMobileRadarOpen(false)} className="md:hidden text-slate-400 text-xs px-2 py-1">✕</button>
          </div>
          
         
          <div className="px-3 pb-3 pt-2 flex flex-col gap-1">
            {nearbyStations.map(station => (
              <button key={station.stationuuid} onClick={() => { onStationSelect(station); setMobileRadarOpen(false); }} onMouseEnter={() => setHoveredPoint(station)} onMouseLeave={() => setHoveredPoint(null)} className="text-left w-full p-2 hover:bg-slate-800/80 rounded-lg border border-transparent hover:border-cyan-500/30 transition-all group active:bg-cyan-900/30">
                <div className="text-xs md:text-sm text-cyan-100 font-semibold truncate group-hover:text-white transition-colors">{station.name}</div>
                <div className="text-[9px] md:text-[10px] text-slate-400 truncate mt-0.5">{station.tags || station.country || "General"}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <Globe
        ref={globeRef}
        globeImageUrl={MAP_THEMES[activeTheme].url}
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        atmosphereColor={activeTheme === 'day' ? "lightblue" : "cyan"}
        atmosphereAltitude={0.15}
        
        onGlobeClick={(coords) => {
          if (isZoomedIn && !gameActive) handleProximityClick(coords);
        }}
        
        htmlElementsData={labelsData}
        htmlElement={d => {
          const el = document.createElement('div');
          el.innerHTML = d.name;
          el.style.color = 'rgba(255, 255, 255, 0.7)';
          el.style.fontSize = window.innerWidth < 768 ? '10px' : '11px';
          el.style.fontFamily = 'ui-sans-serif, system-ui, sans-serif';
          el.style.fontWeight = '600';
          el.style.pointerEvents = 'none'; 
          el.style.textShadow = '0px 2px 4px rgba(0,0,0,0.8), 0px 0px 2px rgba(0,0,0,1)';
          el.style.transform = 'translate(-50%, -50%)';
          el.style.whiteSpace = 'nowrap';
          return el;
        }}

        polygonsData={mergedPolygons}
        polygonAltitude={d => Math.max(0.01, Math.log10(d.properties.stationCount || 1) * 0.015)}
        polygonCapColor={d => {
          if (gameActive) return "rgba(0, 0, 0, 0.4)"; 
          if (isZoomedIn) return "rgba(0, 0, 0, 0.1)"; 
          return d.properties.stationCount > 0 ? "rgba(0, 255, 255, 0.35)" : "rgba(20, 20, 20, 0.2)";
        }}
        polygonSideColor={() => "rgba(0, 255, 255, 0.15)"}
        polygonStrokeColor={() => "#00ffff"}
        onPolygonClick={(polygon, event, coords) => handleCountryClick(polygon, coords)}
        
        polygonLabel={d => (isZoomedIn || gameActive) ? null : `
          <div style="background: rgba(15,23,42,0.9); border: 1px solid #334155; padding: 8px 12px; border-radius: 8px; font-family: sans-serif; pointer-events: none;">
            <b style="color: #22d3ee; font-size: 14px; display: block; margin-bottom: 2px;">
              ${d.properties.ADMIN || d.properties.SOVEREIGNT}
            </b>
            <span style="color: #94a3b8; font-size: 11px;">Total Stations: ${d.properties.stationCount || 0}</span>
          </div>
        `}

        pointsData={gameActive ? [] : (isZoomedIn ? globalStations : [])}
        pointLat="lat"
        pointLng="lng"
        pointColor={d => d === hoveredPoint ? "#ffffff" : "#22d3ee"}
        pointRadius={d => d === hoveredPoint ? 0.6 : 0.15}
        pointAltitude={d => d === hoveredPoint ? 0.05 : 0.01}
        onPointHover={setHoveredPoint}
        onPointClick={(point) => onStationSelect(point)}
        
        pointLabel={d => `
          <div style="background: rgba(15,23,42,0.9); border: 1px solid #334155; padding: 8px 12px; border-radius: 8px; font-family: sans-serif; pointer-events: none;">
            <b style="color: #22d3ee; font-size: 14px; display: block; margin-bottom: 2px;">${d.name}</b>
            <span style="color: #94a3b8; font-size: 11px;">Tags: ${d.tags || 'None'}</span>
          </div>
        `}

        arcsData={activeArcs}
        arcStartLat="startLat"
        arcStartLng="startLng"
        arcEndLat="endLat"
        arcEndLng="endLng"
        arcColor={() => ['#ef4444', '#10b981']}
        arcDashLength={0.8}
        arcDashGap={0.05}
        arcDashAnimateTime={1500}
        arcAltitudeAutoScale={0.3} 
        arcStroke={1.5} 
      />
    </div>
  );
}