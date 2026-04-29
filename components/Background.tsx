
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const NeuronPath = ({ d, color, duration, delay }: { d: string, color: string, duration: number, delay: number }) => {
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
      initial={{ pathLength: 0, opacity: 0 }}
      animate={{ 
        pathLength: [0, 0.8, 1],
        opacity: [0, 0.5, 0]
      }}
      transition={{ 
        duration: duration, 
        ease: "linear",
        repeat: Infinity, 
        repeatDelay: Math.random() * 5 + 3, 
        delay: delay 
      }}
      style={{
        filter: `drop-shadow(0 0 5px ${color})`
      }}
    />
  );
};

interface GridPath {
    id: string;
    d: string;
    color: string;
    duration: number;
    delay: number;
}

const COLORS = ['#0066FF', '#00FFFF', '#FF4500']; 

export const Background = () => {
  const [paths, setPaths] = useState<GridPath[]>([]);
  
  const generatePaths = (count: number) => {
      const p: GridPath[] = [];
      for (let i = 0; i < count; i++) {
        let x = Math.random() * 2000;
        let y = Math.random() * 2000;
        let d = `M${x} ${y}`;
        for(let s = 0; s < 8; s++) {
            x += (Math.random() - 0.5) * 400;
            y += (Math.random() - 0.5) * 400;
            d += ` L${x} ${y}`;
        }
        p.push({
            id: `path-${i}`,
            d,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            duration: 8 + Math.random() * 10,
            delay: Math.random() * 10
        });
      }
      return p;
  };

  useEffect(() => { setPaths(generatePaths(50)); }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
         <svg className="absolute inset-0 w-full h-full overflow-visible opacity-40">
            {paths.map((p) => <NeuronPath key={p.id} {...p} />)}
         </svg>
    </div>
  );
};
