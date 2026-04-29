
import React, { useMemo, useState, useEffect, useRef } from 'react';
import { NodeDefinition, NodeType, GameState, Connection } from '../types';
import { NODE_DEFINITIONS, WORD_CLOUD, GENERATED_IMAGES, LEVEL_2_CONNECTIONS, LEVEL_3_CONNECTIONS, STICK_FIGURES, CONNECTION_EXPLANATIONS, ADAPTER_STYLES } from '../constants';
import { CommandLineIcon, CheckCircleIcon, SparklesIcon, ShieldExclamationIcon } from '@heroicons/react/24/solid';
import { audioManager } from '../utils/audio';

interface GameCanvasProps {
  gameState: GameState;
  onDropNode: (nodeType: NodeType) => void;
  onUpdatePrompt: (key: 'adjective' | 'subject', value: string) => void;
  onToggleNegative: (word: string) => void;
  onExecute: () => void;
  onConnect: (connection: Connection) => void;
  onSelectImage: (imageId: string) => void;
  onSelectAdapterStyle: (style: 'pixel' | 'oil' | 'photo') => void;
  onNodeDoubleClick: (nodeType: NodeType) => void;
  onExplosionTrigger: (x: number, y: number) => void;
  draggingNode: NodeType | null;
}

const NoiseCanvas = ({ type, isActive }: { type: 'static' | 'processing', isActive: boolean }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const frameRef = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const w = canvas.width, h = canvas.height;
        const idata = ctx.createImageData(w, h), buffer = new Uint32Array(idata.data.buffer);
        const animate = () => {
            for (let i = 0; i < buffer.length; i++) {
                if (Math.random() < 0.5) {
                    const val = Math.floor(Math.random() * 255);
                    buffer[i] = (255 << 24) | (val << 16) | (val << 8) | val;
                } else { buffer[i] = 245; }
            }
            ctx.putImageData(idata, 0, 0);
            if (isActive) frameRef.current = requestAnimationFrame(animate);
        };
        if (isActive) animate();
        return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); }
    }, [type, isActive]);

    return <canvas ref={canvasRef} width={64} height={64} className={`w-full h-full opacity-40 ${type === 'processing' ? 'mix-blend-multiply' : 'mix-blend-soft-light'}`} />;
};

const LEVEL_1_SLOTS = {
  [NodeType.CHECKPOINT]: { left: '3%', top: '10%' },
  [NodeType.CLIP_POS]: { left: '28%', top: '10%' },
  [NodeType.CLIP_NEG]: { left: '28%', top: '50%' },
  [NodeType.LATENT]: { left: '3%', top: '50%' },
  [NodeType.KSAMPLER]: { left: '53%', top: '25%' },
  [NodeType.VAE_DECODE]: { left: '78%', top: '25%' },
  [NodeType.LOAD_IMAGE]: { left: '-100%', top: '0%' },
  [NodeType.CONTROLNET_LOADER]: { left: '-100%', top: '0%' },
  [NodeType.CONTROLNET_APPLY]: { left: '-100%', top: '0%' },
  [NodeType.IP_ADAPTER]: { left: '-100%', top: '0%' },
};

const LEVEL_2_SLOTS = {
  ...LEVEL_1_SLOTS,
  [NodeType.CHECKPOINT]: { left: '3%', top: '5%' },
  [NodeType.CLIP_POS]: { left: '22%', top: '5%' },
  [NodeType.CLIP_NEG]: { left: '22%', top: '65%' },
  [NodeType.LATENT]: { left: '3%', top: '65%' },
  [NodeType.KSAMPLER]: { left: '60%', top: '30%' },
  [NodeType.VAE_DECODE]: { left: '79%', top: '30%' },
  [NodeType.LOAD_IMAGE]: { left: '22%', top: '30%' },
  [NodeType.CONTROLNET_LOADER]: { left: '3%', top: '35%' },
  [NodeType.CONTROLNET_APPLY]: { left: '41%', top: '15%' },
};

const LEVEL_3_SLOTS = {
  [NodeType.CHECKPOINT]: { left: '3%', top: '5%' },
  [NodeType.LATENT]: { left: '3%', top: '75%' },
  [NodeType.CONTROLNET_LOADER]: { left: '3%', top: '42%' },
  [NodeType.CLIP_POS]: { left: '22%', top: '10%' },
  [NodeType.IP_ADAPTER]: { left: '22%', top: '32%' },
  [NodeType.LOAD_IMAGE]: { left: '22%', top: '54%' },
  [NodeType.CLIP_NEG]: { left: '22%', top: '76%' },
  [NodeType.CONTROLNET_APPLY]: { left: '41%', top: '42%' },
  [NodeType.KSAMPLER]: { left: '60%', top: '38%' },
  [NodeType.VAE_DECODE]: { left: '79%', top: '38%' },
};

const AUTO_CONNECTIONS_L1 = [
    { fromNode: NodeType.CHECKPOINT, fromPort: "CLIP", toNode: NodeType.CLIP_POS, toPort: "CLIP", phase: 1 },
    { fromNode: NodeType.CHECKPOINT, fromPort: "CLIP", toNode: NodeType.CLIP_NEG, toPort: "CLIP", phase: 1 },
    { fromNode: NodeType.CHECKPOINT, fromPort: "MODEL", toNode: NodeType.KSAMPLER, toPort: "MODEL", phase: 2 },
    { fromNode: NodeType.CHECKPOINT, fromPort: "VAE", toNode: NodeType.VAE_DECODE, toPort: "VAE", phase: 3 },
    { fromNode: NodeType.CLIP_POS, fromPort: "CONDITIONING", toNode: NodeType.KSAMPLER, toPort: "POS_COND", phase: 2 },
    { fromNode: NodeType.CLIP_NEG, fromPort: "CONDITIONING", toNode: NodeType.KSAMPLER, toPort: "NEG_COND", phase: 2 },
    { fromNode: NodeType.LATENT, fromPort: "LATENT", toNode: NodeType.KSAMPLER, toPort: "LATENT", phase: 2 },
    { fromNode: NodeType.KSAMPLER, fromPort: "LATENT", toNode: NodeType.VAE_DECODE, toPort: "LATENT", phase: 3 },
];

const isValidConnection = (fromNode: NodeType, fromPort: string, toNode: NodeType, toPort: string) => {
    if (fromPort === toPort) return true;
    if (fromPort === "CLIP" && toPort === "CLIP") return true;
    if (fromPort === "CONDITIONING" && (toPort === "POS_COND" || toPort === "NEG_COND" || toPort === "CONDITIONING")) return true;
    if (fromPort === "VAE" && toPort === "VAE") return true;
    if (fromPort === "MODEL" && toPort === "MODEL") return true;
    if (fromPort === "IMAGE" && toPort === "IMAGE") return true;
    if (fromPort === "CONTROL_NET" && toPort === "CONTROL_NET") return true;
    if (fromPort === "LATENT" && toPort === "LATENT") return true;
    return false;
};

export const GameCanvas: React.FC<GameCanvasProps> = ({ gameState, onDropNode, onUpdatePrompt, onToggleNegative, onExecute, onConnect, onSelectImage, onSelectAdapterStyle, onNodeDoubleClick, onExplosionTrigger, draggingNode }) => {
  const [activeModal, setActiveModal] = useState<NodeType | null>(null);
  const [executionResult, setExecutionResult] = useState<string | null>(null);
  const [dragError, setDragError] = useState<string | null>(null);
  const [dragWireStart, setDragWireStart] = useState<{node: NodeType, port: string, type: 'input'|'output'} | null>(null);
  const [mousePos, setMousePos] = useState({x:0, y:0});
  const [containerHeight, setContainerHeight] = useState(window.innerHeight);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionPhase, setExecutionPhase] = useState<number>(0);
  
  const resultCanvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const vaeRef = useRef<HTMLDivElement>(null);

  const SLOTS = gameState.level === 3 ? LEVEL_3_SLOTS : gameState.level === 2 ? LEVEL_2_SLOTS : LEVEL_1_SLOTS;
  const isPositivePromptFilled = !!(gameState.promptWords.adjective && gameState.promptWords.subject);
  const isNegativePromptFilled = gameState.promptWords.negative.length > 0;
  const arePromptsReady = isPositivePromptFilled && isNegativePromptFilled;

  const requiredNodesPlaced = useMemo(() => {
    const allNodesForLevel = gameState.level === 1 
      ? Object.values(NodeType).filter(n => ![NodeType.LOAD_IMAGE, NodeType.CONTROLNET_LOADER, NodeType.CONTROLNET_APPLY, NodeType.IP_ADAPTER].includes(n))
      : gameState.level === 2 
        ? Object.values(NodeType).filter(n => n !== NodeType.IP_ADAPTER)
        : Object.values(NodeType);
    return allNodesForLevel.every(t => gameState.canvasNodes.includes(t));
  }, [gameState.level, gameState.canvasNodes]);

  const requiredConnectionsMade = useMemo(() => {
    const currentReqs = gameState.level === 3 ? LEVEL_3_CONNECTIONS : (gameState.level === 2 ? LEVEL_2_CONNECTIONS : AUTO_CONNECTIONS_L1);
    if (gameState.level === 1) return true;
    return currentReqs.every(req => gameState.connections.some(conn => 
      conn.fromNode === req.fromNode && 
      conn.fromPort === req.fromPort && 
      conn.toNode === req.toNode && 
      conn.toPort === req.toPort
    ));
  }, [gameState.level, gameState.connections]);

  const canExecute = useMemo(() => {
    if (isExecuting) return false;
    if (!requiredNodesPlaced) return false;
    if (!requiredConnectionsMade) return false;
    if (!arePromptsReady) return false;
    if (gameState.level >= 2 && !gameState.selectedImage) return false;
    if (gameState.level === 3 && !gameState.selectedAdapterStyle) return false;
    return true;
  }, [isExecuting, requiredNodesPlaced, requiredConnectionsMade, arePromptsReady, gameState.level, gameState.selectedImage, gameState.selectedAdapterStyle]);

  const activePotentialConnections = useMemo(() => {
      if (!dragWireStart || gameState.level === 1) return [];
      const currentReqs = gameState.level === 3 ? LEVEL_3_CONNECTIONS : LEVEL_2_CONNECTIONS;
      return currentReqs.filter(req => {
          if (dragWireStart.type === 'output') return req.fromNode === dragWireStart.node && req.fromPort === dragWireStart.port;
          else return req.toNode === dragWireStart.node && req.toPort === dragWireStart.port;
      });
  }, [dragWireStart, gameState.level]);

  useEffect(() => {
    const updateSize = () => { if(canvasRef.current) setContainerHeight(canvasRef.current.clientHeight); };
    window.addEventListener('resize', updateSize);
    updateSize();
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const getPortOffsetY = (index: number, totalPorts: number) => {
      const PORT_HEIGHT = 18, GAP = 12, NODE_HEIGHT = 145; 
      const totalContentHeight = totalPorts * PORT_HEIGHT + (totalPorts - 1) * GAP;
      const startY = (NODE_HEIGHT / 2) - (totalContentHeight / 2);
      return ((startY + index * (PORT_HEIGHT + GAP) + (PORT_HEIGHT / 2)) / containerHeight) * 100;
  };

  const getWirePath = (fromNode: NodeType, fromPort: string, toNode: NodeType, toPort: string) => {
      const fromSlot = SLOTS[fromNode], toSlot = SLOTS[toNode];
      if (!fromSlot || !toSlot) return "";
      const fromDef = NODE_DEFINITIONS[fromNode], toDef = NODE_DEFINITIONS[toNode];
      const outIndex = fromDef.outputs.indexOf(fromPort), inIndex = toDef.inputs.indexOf(toPort);
      if (outIndex === -1 || inIndex === -1) return "";
      const x1 = parseFloat(fromSlot.left) + 15.5, y1 = parseFloat(fromSlot.top) + getPortOffsetY(outIndex, fromDef.outputs.length);
      const x2 = parseFloat(toSlot.left), y2 = parseFloat(toSlot.top) + getPortOffsetY(inIndex, toDef.inputs.length);
      const dist = Math.abs(x2 - x1);
      return `M ${x1} ${y1} C ${x1 + (dist * 0.5)} ${y1}, ${x2 - (dist * 0.5)} ${y2}, ${x2} ${y2}`;
  };

  const getWirePathToMouse = () => {
      if (!dragWireStart) return "";
      const { node, port, type } = dragWireStart;
      const slot = SLOTS[node];
      if (!slot) return "";
      const def = NODE_DEFINITIONS[node];
      
      let x1 = 0, y1 = 0;
      if (type === 'output') {
          const outIndex = def.outputs.indexOf(port);
          if (outIndex === -1) return "";
          x1 = parseFloat(slot.left) + 15.5; 
          y1 = parseFloat(slot.top) + getPortOffsetY(outIndex, def.outputs.length);
      } else {
          const inIndex = def.inputs.indexOf(port);
          if (inIndex === -1) return "";
          x1 = parseFloat(slot.left);
          y1 = parseFloat(slot.top) + getPortOffsetY(inIndex, def.inputs.length);
      }
      
      const x2 = mousePos.x;
      const y2 = mousePos.y;
      const dist = Math.abs(x2 - x1);
      
      if (type === 'output') {
          return `M ${x1} ${y1} C ${x1 + (dist * 0.5)} ${y1}, ${x2 - (dist * 0.5)} ${y2}, ${x2} ${y2}`;
      } else {
          return `M ${x2} ${y2} C ${x2 + (dist * 0.5)} ${y2}, ${x1 - (dist * 0.5)} ${y1}, ${x1} ${y1}`;
      }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (dragWireStart && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        setMousePos({ x: ((e.clientX - rect.left) / rect.width) * 100, y: ((e.clientY - rect.top) / rect.height) * 100 });
    }
  };

  const handlePortMouseDown = (e: React.MouseEvent, node: NodeType, port: string, type: 'input'|'output') => {
      if (gameState.level === 1) return;
      e.stopPropagation(); setDragWireStart({ node, port, type }); audioManager.playClick();
  };

  const handlePortMouseUp = (e: React.MouseEvent, node: NodeType, port: string, type: 'input'|'output') => {
      e.stopPropagation();
      if (!dragWireStart) return;
      if (dragWireStart.node === node) { setDragWireStart(null); return; }
      const sourcePort = dragWireStart.type === 'output' ? dragWireStart.port : port;
      const targetPort = dragWireStart.type === 'input' ? dragWireStart.port : port;
      const fromNode = dragWireStart.type === 'output' ? dragWireStart.node : node;
      const toNode = dragWireStart.type === 'input' ? dragWireStart.node : node;

      if (isValidConnection(fromNode, sourcePort, toNode, targetPort)) {
          const reqSet = gameState.level === 3 ? LEVEL_3_CONNECTIONS : LEVEL_2_CONNECTIONS;
          const def = reqSet.find(c => c.fromNode === fromNode && c.fromPort === sourcePort && c.toNode === toNode && c.toPort === targetPort);
          onConnect({ fromNode, fromPort: sourcePort, toNode, toPort: targetPort, phase: def ? def.phase : 1 });
          audioManager.playInstall();
      } else {
          setDragError(`Refractive Error: Link incompatible.`);
          audioManager.playError(); setTimeout(() => setDragError(null), 2000);
      }
      setDragWireStart(null);
  };

  const handleExecute = () => {
      if (!canExecute) return;
      setIsExecuting(true); setExecutionPhase(1); audioManager.playProcess();
      setTimeout(() => setExecutionPhase(2), 1000);
      setTimeout(() => { setExecutionPhase(3); audioManager.playPowerUp(); }, 4500);
      setTimeout(() => { 
          if (vaeRef.current) {
              const rect = vaeRef.current.getBoundingClientRect();
              onExplosionTrigger(rect.left + rect.width / 2, rect.top + rect.height / 2);
          }
      }, 5300);
      setTimeout(() => {
          setExecutionPhase(4); onExecute(); audioManager.playSuccess();
          const { adjective, subject } = gameState.promptWords;
          let key = `${adjective}-${subject}`.toLowerCase().replace(/\s+/g, '-');
          if (gameState.level >= 2 && gameState.selectedImage) key += `-${gameState.selectedImage}`;
          if (gameState.level === 3 && gameState.selectedAdapterStyle) key += `-${gameState.selectedAdapterStyle}`;
          setExecutionResult(GENERATED_IMAGES[key] || "fallback");
          setIsExecuting(false); setExecutionPhase(0);
      }, 6000);
  };

  return (
    <div ref={canvasRef} className="relative w-full h-full bg-brand-bg overflow-hidden font-orbitron" onMouseMove={handleMouseMove} onMouseUp={() => setDragWireStart(null)}>
      {/* Liquid Blobs for Refractive Effect */}
      <div className="lava-blob w-96 h-96 bg-blue-400 left-[10%] top-[20%] animate-liquid-drift"></div>
      <div className="lava-blob w-[500px] h-[500px] bg-cyan-300 right-[5%] bottom-[10%] animate-liquid-drift" style={{animationDelay:'-5s'}}></div>
      <div className="lava-blob w-80 h-80 bg-blue-600 left-[40%] top-[60%] animate-liquid-drift" style={{animationDelay:'-12s'}}></div>

      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 100 100" preserveAspectRatio="none" style={{overflow:'visible'}}>
        {/* Faint Guide Lines for Level 2+ */}
        {gameState.level >= 2 && (gameState.level === 2 ? LEVEL_2_CONNECTIONS : LEVEL_3_CONNECTIONS).map((conn, idx) => {
             const pathD = getWirePath(conn.fromNode, conn.fromPort, conn.toNode, conn.toPort);
             const isConnected = gameState.connections.some(c => c.fromNode === conn.fromNode && c.fromPort === conn.fromPort && c.toNode === conn.toNode && c.toPort === conn.toPort);
             if (isConnected || !pathD) return null;
             return (
                 <path key={`guide-${idx}`} d={pathD} stroke="#0066FF" strokeWidth="1.5" fill="none" vectorEffect="non-scaling-stroke" opacity="0.25" strokeDasharray="6 4" />
             );
        })}

        {/* Wires as glowing fiber optics */}
        {(gameState.level === 1 ? AUTO_CONNECTIONS_L1 : gameState.level === 2 ? LEVEL_2_CONNECTIONS : LEVEL_3_CONNECTIONS).map((conn, idx) => {
             const pathD = getWirePath(conn.fromNode, conn.fromPort, conn.toNode, conn.toPort);
             const isConnected = gameState.connections.some(c => c.fromNode === conn.fromNode && c.fromPort === conn.fromPort && c.toNode === conn.toNode && c.toPort === conn.toPort);
             const isAuto = gameState.level === 1 && gameState.canvasNodes.includes(conn.fromNode) && gameState.canvasNodes.includes(conn.toNode);
             const isFiring = isExecuting && executionPhase === conn.phase;
             if ((!isConnected && !isAuto) || !pathD) return null;
             return (
                 <g key={idx}>
                     <path d={pathD} stroke={isFiring ? "white" : "#0066FF"} strokeWidth={isFiring?"4":"2.5"} fill="none" vectorEffect="non-scaling-stroke" opacity={isFiring ? 1 : 0.4} />
                     <path d={pathD} stroke={isFiring ? "#00FFFF" : "#0066FF"} strokeWidth={isFiring?"8":"4"} fill="none" vectorEffect="non-scaling-stroke" opacity="0.1" filter="blur(4px)" />
                     {isFiring && <circle r="1.5" fill="white"><animateMotion dur="0.3s" repeatCount="indefinite" path={pathD}/></circle>}
                 </g>
             );
        })}
        {/* Active dragging wire */}
        {dragWireStart && (
            <path 
                d={getWirePathToMouse()} 
                stroke="#00FFFF" 
                strokeWidth="3" 
                fill="none" 
                vectorEffect="non-scaling-stroke" 
                opacity="0.8" 
                className="drop-shadow-[0_0_8px_#00FFFF]"
            />
        )}
      </svg>
      
      {Object.values(NodeType).map((type) => {
          const isL1Hidden = gameState.level === 1 && [NodeType.LOAD_IMAGE, NodeType.CONTROLNET_LOADER, NodeType.CONTROLNET_APPLY, NodeType.IP_ADAPTER].includes(type);
          const isL2Hidden = gameState.level === 2 && type === NodeType.IP_ADAPTER;
          if (isL1Hidden || isL2Hidden) return null;
          
          const def = NODE_DEFINITIONS[type], isPlaced = gameState.canvasNodes.includes(type), style = SLOTS[type];
          const isHighlight = draggingNode === type && !isPlaced;

          return (
             <div key={type} ref={type === NodeType.VAE_DECODE ? vaeRef : null} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const t = e.dataTransfer.getData('nodeType') as NodeType; if(t===type) { onDropNode(type); audioManager.playInstall(); if([NodeType.CLIP_POS, NodeType.CLIP_NEG, NodeType.LOAD_IMAGE, NodeType.IP_ADAPTER].includes(type)) setActiveModal(type); } }} style={{ ...style, position: 'absolute', width: '15.5%' }} className={`h-[145px] z-10 transition-all duration-500 ${isHighlight ? 'scale-110' : ''}`} onDoubleClick={() => isPlaced && onNodeDoubleClick(type)}>
                <div className={`absolute inset-0 p-5 transition-all overflow-hidden
                    ${isPlaced ? 'liquid-node-active' : 'liquid-slot-sunken'}
                    ${isHighlight ? 'ring-4 ring-brand-accent/40 bg-white/60 animate-pulse' : ''}
                `}>
                    {/* Glossy Overlay */}
                    {isPlaced && <div className="absolute inset-0 glossy-shine z-0"></div>}
                    
                    {isPlaced ? (
                        <div className="relative z-10 h-full flex flex-col">
                            <h3 className="text-[11px] font-black truncate border-b border-slate-200 pb-2 text-brand-text leading-none mb-1 uppercase tracking-widest">{def.name}</h3>
                            
                            {/* Dynamic State Display */}
                            <div className="flex-grow flex flex-col gap-2 overflow-hidden">
                                <div className="mt-1 flex flex-col gap-0.5">
                                    {type === NodeType.CHECKPOINT && <span className="text-[8px] font-black text-brand-accent bg-brand-accent/10 px-2 py-0.5 rounded-full inline-block w-fit">CORE-V2.5-FLASH</span>}
                                    {type === NodeType.CONTROLNET_LOADER && <span className="text-[8px] font-black text-brand-cyan bg-brand-cyan/10 px-2 py-0.5 rounded-full inline-block w-fit uppercase">CONTROL-V11P-SD15</span>}
                                    {type === NodeType.CLIP_POS && (
                                        <span className="text-[9px] font-black text-brand-text truncate block italic">
                                            "{gameState.promptWords.adjective || '...'} {gameState.promptWords.subject || '...'}"
                                        </span>
                                    )}
                                    {type === NodeType.CLIP_NEG && (
                                        <span className="text-[8px] font-black text-brand-cta bg-brand-cta/10 px-2 py-0.5 rounded-full inline-block">
                                            {gameState.promptWords.negative.length} CONCEPT FILTERS
                                        </span>
                                    )}
                                    {type === NodeType.LATENT && <span className="text-[9px] font-bold text-brand-subtext tracking-tight uppercase">1024x1024 Latent Grid</span>}
                                    {type === NodeType.KSAMPLER && <span className="text-[8px] font-black text-slate-500 tracking-wider">STEPS: 25 // CFG: 7.5</span>}
                                    {type === NodeType.VAE_DECODE && <span className="text-[9px] font-bold text-brand-subtext uppercase">Neural Synthesis</span>}
                                    {type === NodeType.IP_ADAPTER && (
                                        <div className="flex items-center gap-1.5">
                                            <SparklesIcon className="w-3 h-3 text-brand-cyan" />
                                            <span className="text-[9px] font-black text-brand-cyan uppercase">{gameState.selectedAdapterStyle || 'NO STYLE'}</span>
                                        </div>
                                    )}
                                </div>

                                {type === NodeType.CLIP_POS && <button onClick={() => setActiveModal(type)} className="mt-auto text-[9px] bg-brand-accent/80 text-white py-1.5 rounded-xl font-black uppercase shadow-lg hover:bg-brand-accent transition-all relative overflow-hidden group"><div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>EDIT PROMPT</button>}
                                {type === NodeType.CLIP_NEG && <button onClick={() => setActiveModal(type)} className="mt-auto text-[9px] bg-brand-cta/80 text-white py-1.5 rounded-xl font-black uppercase shadow-lg hover:bg-brand-cta transition-all relative overflow-hidden group"><div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>EDIT NEGATIVE</button>}
                                {type === NodeType.LOAD_IMAGE && <button onClick={() => setActiveModal(type)} className="mt-auto text-[9px] bg-brand-accent/80 text-white py-1.5 rounded-xl font-black uppercase shadow-lg hover:bg-brand-accent transition-all relative overflow-hidden group"><div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>SELECT POSE</button>}
                                {type === NodeType.IP_ADAPTER && <button onClick={() => setActiveModal(type)} className="mt-auto text-[9px] bg-brand-cyan/80 text-white py-1.5 rounded-xl font-black uppercase shadow-lg hover:bg-brand-cyan transition-all relative overflow-hidden group"><div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>SELECT STYLE</button>}
                                
                                {type === NodeType.LATENT && <div className="mt-auto h-10 rounded-xl overflow-hidden bg-slate-900/5 backdrop-blur-sm shadow-inner"><NoiseCanvas type="static" isActive={true} /></div>}
                                {type === NodeType.KSAMPLER && <div className="mt-auto h-10 rounded-xl overflow-hidden bg-slate-900/5 backdrop-blur-sm shadow-inner"><NoiseCanvas type="processing" isActive={isExecuting} /></div>}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center gap-1.5 opacity-80">
                            <span className="text-[10px] font-black uppercase text-brand-accent tracking-widest leading-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.8)]">{isHighlight ? 'Drop Module' : 'Empty Slot'}</span>
                            <span className="text-[9px] font-bold text-slate-500 max-w-[90%] uppercase leading-none tracking-tight">{def.name}</span>
                        </div>
                    )}
                </div>
                {/* Refractive Liquid Ports */}
                {isPlaced && (
                    <>
                        <div className="absolute -left-3 top-1/2 -translate-y-1/2 flex flex-col gap-4">
                            {def.inputs.map(i => {
                                const isTarget = activePotentialConnections.some(pc=>pc.toNode===type && pc.toPort===i);
                                return (
                                <div key={i} onMouseDown={(e) => handlePortMouseDown(e, type, i, 'input')} onMouseUp={(e) => handlePortMouseUp(e, type, i, 'input')} className={`w-8 h-8 rounded-full liquid-glass flex items-center justify-center cursor-pointer hover:scale-125 transition-all duration-300 border-2 shadow-xl bg-white/80 ${isTarget ? 'border-brand-cyan ring-4 ring-brand-cyan/50 animate-pulse' : 'border-white'}`}>
                                    <div className={`w-3 h-3 rounded-full ${isTarget ? 'bg-brand-cyan shadow-[0_0_10px_#06B6D4]' : 'bg-brand-accent/40'}`}></div>
                                </div>
                            )})}
                        </div>
                        <div className="absolute -right-3 top-1/2 -translate-y-1/2 flex flex-col gap-4">
                            {def.outputs.map(o => {
                                const isTarget = activePotentialConnections.some(pc=>pc.fromNode===type && pc.fromPort===o);
                                return (
                                <div key={o} onMouseDown={(e) => handlePortMouseDown(e, type, o, 'output')} onMouseUp={(e) => handlePortMouseUp(e, type, o, 'output')} className={`w-8 h-8 rounded-full liquid-glass flex items-center justify-center cursor-pointer hover:scale-125 transition-all duration-300 border-2 shadow-xl bg-white/80 ${isTarget ? 'border-brand-cyan ring-4 ring-brand-cyan/50 animate-pulse' : 'border-white'}`}>
                                    <div className={`w-3 h-3 rounded-full ${isTarget ? 'bg-brand-cyan shadow-[0_0_10px_#06B6D4]' : 'bg-brand-accent/40'}`}></div>
                                </div>
                            )})}
                        </div>
                    </>
                )}
             </div>
          );
      })}

      {/* Main Execution Overlay as a Liquid Lens */}
      <div className="absolute bottom-12 right-12 z-20 flex flex-col items-end gap-6">
          {!canExecute && !isExecuting && (
              <div className="liquid-glass p-8 min-w-[240px] animate-fade-in">
                  <div className="text-[10px] text-brand-accent font-black uppercase tracking-[0.3em] mb-4 border-b border-white/20 pb-3">Node Verification</div>
                  <div className="space-y-3">
                      <div className={`flex items-center gap-3 text-xs font-black transition-opacity ${requiredNodesPlaced ? 'opacity-100' : 'opacity-40'}`}>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${requiredNodesPlaced ? 'border-green-500 bg-green-50' : 'border-slate-300'}`}>
                              {requiredNodesPlaced && <CheckCircleIcon className="w-4 h-4 text-green-600" />}
                          </div>
                          <span>Hardware Linked</span>
                      </div>
                      <div className={`flex items-center gap-3 text-xs font-black transition-opacity ${requiredConnectionsMade ? 'opacity-100' : 'opacity-40'}`}>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${requiredConnectionsMade ? 'border-green-500 bg-green-50' : 'border-slate-300'}`}>
                              {requiredConnectionsMade && <CheckCircleIcon className="w-4 h-4 text-green-600" />}
                          </div>
                          <span>Flow Validated</span>
                      </div>
                  </div>
              </div>
          )}
          <button 
              onClick={handleExecute} 
              disabled={!canExecute} 
              className={`px-16 py-8 text-3xl font-black transition-all btn-cut-br uppercase tracking-widest shadow-[0_20px_50px_rgba(0,102,255,0.3)] relative overflow-hidden group
                  ${canExecute 
                      ? (isExecuting ? 'bg-brand-text text-white scale-95' : 'bg-brand-accent text-white hover:scale-105 active:translate-y-1') 
                      : 'bg-white/40 text-slate-300 cursor-not-allowed opacity-50 border border-white/20'}
              `}
          >
              {canExecute && !isExecuting && <div className="absolute inset-0 glossy-shine"></div>}
              {isExecuting ? "Denoising..." : "Run Workflow"}
          </button>
      </div>

      {activeModal && (
          <div className="fixed inset-0 bg-blue-900/10 backdrop-blur-xl z-50 flex items-center justify-center animate-fade-in p-6">
              <div className="liquid-glass p-10 max-w-2xl w-full shadow-[0_50px_100px_rgba(0,0,0,0.1)] relative border-white/80 flex flex-col max-h-[90vh] overflow-hidden no-scrollbar">
                  <div className="absolute inset-0 glossy-shine"></div>
                  <h3 className="text-3xl text-brand-text font-black mb-8 uppercase tracking-tighter flex items-center gap-4 relative z-10 flex-shrink-0">
                      <div className={`w-12 h-12 ${activeModal === NodeType.CLIP_NEG ? 'bg-brand-cta/10' : 'bg-brand-accent/10'} rounded-2xl flex items-center justify-center`}>
                          {activeModal === NodeType.CLIP_NEG ? <ShieldExclamationIcon className="w-7 h-7 text-brand-cta" /> : <CommandLineIcon className="w-7 h-7 text-brand-accent" />}
                      </div>
                      {activeModal === NodeType.CLIP_NEG ? "Concept Filter Matrix" : "Configuration Layer"}
                  </h3>
                  
                  <div className="space-y-8 mb-8 relative z-10 overflow-y-auto overflow-x-hidden px-6 -mx-6 no-scrollbar flex-grow flex flex-col">
                      {activeModal === NodeType.CLIP_POS && (
                          <div className="flex flex-col gap-8 flex-grow">
                              {['adjectives','subjects'].map(cat => (
                                  <div key={cat} className="flex-shrink-0">
                                      <label className="text-[10px] uppercase text-brand-accent font-black tracking-[0.4em] block mb-4">{cat}</label>
                                      <div className="flex flex-wrap gap-3">
                                          {(WORD_CLOUD as any)[cat].map((w: string) => (
                                              <button key={w} onClick={() => { audioManager.playClick(); onUpdatePrompt(cat === 'adjectives' ? 'adjective' : 'subject', w); }} className={`px-6 py-2.5 text-xs rounded-2xl font-black transition-all relative overflow-hidden group uppercase tracking-widest ${gameState.promptWords[cat === 'adjectives' ? 'adjective' : 'subject'] === w ? 'bg-brand-accent text-white shadow-xl scale-110' : 'bg-white/40 text-brand-subtext hover:bg-white/80'}`}>
                                                  <div className="absolute inset-0 glossy-shine opacity-50"></div>
                                                  {w}
                                              </button>
                                          ))}
                                      </div>
                                  </div>
                              ))}

                              {/* Live Positive Preview */}
                              <div className="mt-auto p-8 bg-brand-accent/5 rounded-[2.5rem] border-2 border-brand-accent/20 relative group overflow-hidden flex-shrink-0 animate-fade-in">
                                  <div className="absolute inset-0 glossy-shine opacity-10"></div>
                                  <label className="text-[10px] uppercase text-brand-accent font-black tracking-[0.6em] block mb-4 opacity-70">Synthesized Prompt Vector</label>
                                  <div className="text-4xl font-black text-brand-text uppercase tracking-tighter leading-none flex items-center gap-3">
                                      <span className={gameState.promptWords.adjective ? "text-brand-text" : "text-slate-300"}>
                                          {gameState.promptWords.adjective || '???'}
                                      </span>
                                      <span className="text-brand-accent opacity-30 text-2xl">+</span>
                                      <span className={gameState.promptWords.subject ? "text-brand-text" : "text-slate-300"}>
                                          {gameState.promptWords.subject || '???'}
                                      </span>
                                  </div>
                                  <div className="mt-4 flex gap-2">
                                      {[...Array(6)].map((_, i) => (
                                          <div key={i} className={`h-1 flex-grow rounded-full ${isPositivePromptFilled ? 'bg-brand-accent' : 'bg-slate-200'} transition-all duration-1000`} style={{ transitionDelay: `${i * 100}ms` }}></div>
                                      ))}
                                  </div>
                              </div>
                          </div>
                      )}

                      {activeModal === NodeType.CLIP_NEG && (
                          <div className="flex flex-col gap-8 flex-grow">
                              <div className="flex-shrink-0">
                                  <label className="text-[10px] uppercase text-brand-cta font-black tracking-[0.4em] block mb-6">Negative Concepts to avoid</label>
                                  <div className="grid grid-cols-2 gap-4">
                                      {WORD_CLOUD.negative.map((w: string) => {
                                          const isSelected = gameState.promptWords.negative.includes(w);
                                          return (
                                              <button key={w} onClick={() => { audioManager.playClick(); onToggleNegative(w); }} className={`px-6 py-4 text-xs rounded-[1.5rem] font-black transition-all relative overflow-hidden group uppercase tracking-widest text-left flex items-center justify-between ${isSelected ? 'bg-brand-cta text-white shadow-[0_10px_30px_rgba(255,69,0,0.3)] scale-105 ring-4 ring-brand-cta/20' : 'bg-white/40 text-brand-subtext hover:bg-white/80'}`}>
                                                  <div className="absolute inset-0 glossy-shine opacity-50"></div>
                                                  <span className="relative z-10">{w}</span>
                                                  {isSelected && <CheckCircleIcon className="w-5 h-5 relative z-10" />}
                                              </button>
                                          );
                                      })}
                                  </div>
                              </div>

                              {/* Live Negative Preview */}
                              <div className="mt-auto p-8 bg-brand-cta/5 rounded-[2.5rem] border-2 border-brand-cta/20 relative group overflow-hidden flex-shrink-0 animate-fade-in">
                                  <div className="absolute inset-0 glossy-shine opacity-10"></div>
                                  <label className="text-[10px] uppercase text-brand-cta font-black tracking-[0.6em] block mb-4 opacity-70">Filtering Vector (Negative Guidance)</label>
                                  <div className="text-lg font-black text-brand-text uppercase tracking-tight leading-none min-h-[1.5em] flex flex-wrap gap-2">
                                      {gameState.promptWords.negative.length > 0 ? (
                                          gameState.promptWords.negative.map((word, i) => (
                                              <span key={word} className="text-brand-cta">
                                                  {word}{i < gameState.promptWords.negative.length - 1 ? ',' : ''}
                                              </span>
                                          ))
                                      ) : (
                                          <span className="text-slate-300 opacity-50 italic font-medium">No concepts restricted...</span>
                                      )}
                                  </div>
                                  <div className="mt-6 flex gap-1.5 h-1.5">
                                      {WORD_CLOUD.negative.map((word, i) => (
                                          <div key={i} className={`flex-grow rounded-full transition-all duration-500 ${gameState.promptWords.negative.includes(word) ? 'bg-brand-cta' : 'bg-slate-200'}`} style={{ transitionDelay: `${i * 50}ms` }}></div>
                                      ))}
                                  </div>
                                  <div className="mt-2 text-[8px] font-black uppercase tracking-widest text-brand-cta/60 text-right">{gameState.promptWords.negative.length} Active Filters</div>
                              </div>
                          </div>
                      )}

                      {activeModal === NodeType.LOAD_IMAGE && (
                          <div className="flex flex-col gap-8 flex-grow">
                              <div className="flex-shrink-0">
                                  <label className="text-[10px] uppercase text-brand-accent font-black tracking-[0.4em] block mb-6">Structural Guidance (Pose Selection)</label>
                                  <div className="grid grid-cols-3 gap-6">
                                      {STICK_FIGURES.map((pose) => {
                                          const isSelected = gameState.selectedImage === pose.id;
                                          return (
                                              <button key={pose.id} onClick={() => { audioManager.playClick(); onSelectImage(pose.id); }} className={`p-6 rounded-[2rem] border-2 transition-all relative overflow-hidden group flex flex-col items-center gap-4 ${isSelected ? 'bg-brand-accent border-brand-accent shadow-2xl scale-105' : 'bg-white/40 border-white/60 hover:bg-white/80'}`}>
                                                  <div className="absolute inset-0 glossy-shine opacity-30"></div>
                                                  <div className={`w-24 h-24 rounded-2xl flex items-center justify-center ${isSelected ? 'bg-white/20' : 'bg-brand-accent/5'}`}>
                                                      <img src={pose.url} alt={pose.name} className={`w-16 h-16 ${isSelected ? 'brightness-0 invert' : 'opacity-80'}`} />
                                                  </div>
                                                  <span className={`text-xs font-black uppercase tracking-widest ${isSelected ? 'text-white' : 'text-brand-text'}`}>{pose.name}</span>
                                                  {isSelected && <CheckCircleIcon className="w-6 h-6 absolute top-4 right-4 text-white" />}
                                              </button>
                                          );
                                      })}
                                  </div>
                              </div>
                              <div className="mt-auto p-8 bg-brand-accent/5 rounded-[2.5rem] border-2 border-brand-accent/20 relative overflow-hidden animate-fade-in">
                                  <div className="absolute inset-0 glossy-shine opacity-10"></div>
                                  <p className="text-sm text-brand-subtext leading-relaxed font-medium">
                                      ControlNet will use this skeleton as a <strong>spatial constraint</strong>. The AI will force the generated subject to match this exact pose while maintaining the style and subject defined in your prompt.
                                  </p>
                              </div>
                          </div>
                      )}

                      {activeModal === NodeType.IP_ADAPTER && (
                          <div className="flex flex-col gap-8 flex-grow">
                              <div className="flex-shrink-0">
                                  <label className="text-[10px] uppercase text-brand-cyan font-black tracking-[0.4em] block mb-6">Aesthetic DNA Injection (Style Selection)</label>
                                  <div className="grid grid-cols-3 gap-6">
                                      {ADAPTER_STYLES.map((style) => {
                                          const isSelected = gameState.selectedAdapterStyle === style.id;
                                          return (
                                              <button key={style.id} onClick={() => { audioManager.playClick(); onSelectAdapterStyle(style.id as any); }} className={`p-6 rounded-[2rem] border-2 transition-all relative overflow-hidden group flex flex-col items-center gap-4 ${isSelected ? 'bg-brand-cyan border-brand-cyan shadow-2xl scale-105' : 'bg-white/40 border-white/60 hover:bg-white/80'}`}>
                                                  <div className="absolute inset-0 glossy-shine opacity-30"></div>
                                                  <div className={`w-24 h-24 rounded-2xl flex items-center justify-center text-4xl ${isSelected ? 'bg-white/20' : 'bg-brand-cyan/5'}`}>
                                                      {style.icon}
                                                  </div>
                                                  <span className={`text-xs font-black uppercase tracking-widest ${isSelected ? 'text-white' : 'text-brand-text'}`}>{style.name}</span>
                                                  {isSelected && <CheckCircleIcon className="w-6 h-6 absolute top-4 right-4 text-white" />}
                                              </button>
                                          );
                                      })}
                                  </div>
                              </div>
                              <div className="mt-auto p-8 bg-brand-cyan/5 rounded-[2.5rem] border-2 border-brand-cyan/20 relative overflow-hidden animate-fade-in">
                                  <div className="absolute inset-0 glossy-shine opacity-10"></div>
                                  <p className="text-sm text-brand-subtext leading-relaxed font-medium">
                                      The IP-Adapter modifies the <strong>latent weights</strong> of the model to favor specific textures and lighting. This is more powerful than text alone as it provides a direct visual reference for the AI to emulate.
                                  </p>
                              </div>
                          </div>
                      )}
                  </div>
                  
                  <button onClick={() => { audioManager.playSuccess(); setActiveModal(null); }} className={`relative z-10 w-full py-5 text-white font-black text-xl uppercase tracking-widest btn-cut-br transition-all shadow-2xl flex-shrink-0 ${activeModal === NodeType.CLIP_NEG ? 'bg-brand-cta hover:bg-brand-text' : 'bg-brand-text hover:bg-brand-accent'}`}>
                      Validate Setup
                  </button>
              </div>
          </div>
      )}
    </div>
  );
};
