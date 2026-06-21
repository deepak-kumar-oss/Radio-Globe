import { useEffect, useRef } from "react";

export default function AudioVisualizer({ isPlaying }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    
    const numBars = 32;
    const barWidth = (canvas.width / numBars) - 1;
    
    // Create an array to hold the current height of each bar
    const bars = Array.from({ length: numBars }).map(() => Math.random() * 0.5);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let x = 0;

      for (let i = 0; i < numBars; i++) {
        // If playing, randomize the target height slightly to simulate frequencies
        if (isPlaying) {
          const target = Math.random();
          // Smooth the animation out so it doesn't jump wildly
          bars[i] += (target - bars[i]) * 0.2; 
        } else {
          // If paused, smoothly drop all bars to zero
          bars[i] += (0.02 - bars[i]) * 0.1;
        }

        const barHeight = bars[i] * canvas.height;
        
       
        ctx.fillStyle = `rgba(0, 255, 255, ${0.4 + (bars[i] * 0.6)})`;
        
      
        ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        x += barWidth + 1;
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying]);

  return (
    <div className="w-full h-10 bg-slate-950/50 rounded overflow-hidden relative">
      <canvas 
        ref={canvasRef} 
        width={300} 
        height={40} 
        className="w-full h-full opacity-80" 
      />
    </div>
  );
}