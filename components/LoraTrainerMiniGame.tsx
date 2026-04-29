import React, { useState, useEffect, useRef } from 'react';
import { SparklesIcon, BeakerIcon } from '@heroicons/react/24/solid';
import { audioManager } from '../utils/audio';

interface LoraTrainerMiniGameProps {
    level: 1 | 2; 
    initialProgress: number;
    onComplete: (newProgress: number) => void;
}

interface Platform {
    id: string;
    x: number; 
    y: number; 
    width: number; 
    moveType: 'NONE' | 'HORIZONTAL' | 'VERTICAL';
    moveSpeed: number; 
    moveRange: number; 
    originX: number;
    originY: number;
}

interface GameObject {
    id: string;
    x: number; 
    y: number; 
    type: 'GOOD' | 'BAD';
    collected: boolean;
    attachedPlatformId?: string;
    offsetX?: number; 
    vy?: number;
    vx?: number;
}

interface Particle {
    id: string;
    x: number;
    y: number;
    life: number; // 1.0 to 0.0
}

const PLAYER_SPEED = 50; 
const GAME_DURATION = 60000; 
const GRAVITY = 160; 
const JUMP_FORCE = -100; 
const TERMINAL_VELOCITY = 100;

const LORA_FACTS = [
    "LoRAs are like\na lightweight patch\nfor AI models.",
    "Corrupted training data\nteaches the AI\nvery bad habits!",
    "Diverse image samples\nstop your AI\nfrom overfitting data.",
    "Negative prompts help\nthe model know\nwhat to avoid.",
    "Repetitive data causes\nmodel collapse and\nruins your AI."
];

export const LoraTrainerMiniGame: React.FC<LoraTrainerMiniGameProps> = ({ level, initialProgress, onComplete }) => {
    const [phase, setPhase] = useState<'START' | 'PLAY' | 'END' | 'VICTORY'>('START');
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION / 1000);
    const [progress, setProgress] = useState(initialProgress);
    const [thought, setThought] = useState<string | null>(null);
    const [isShaking, setIsShaking] = useState(false);
    const [endFact, setEndFact] = useState("");

    const canvasRef = useRef<HTMLDivElement>(null);
    const requestRef = useRef<number>();
    const lastTimeRef = useRef<number>();
    const thoughtTimeoutRef = useRef<number>();

    // Game State Ref for animation loop
    const gameState = useRef({
        isPlaying: false,
        player: { x: 50, y: 80, vy: 0, isGrounded: true, facingLeft: false, groundedPlatformId: null as string | null },
        cameraY: 0,
        platforms: [] as Platform[],
        objects: [] as GameObject[],
        particles: [] as Particle[],
        startTime: 0,
        highestY: 100, 
        lastBadSpawnTime: 0,
        keys: { ArrowLeft: false, ArrowRight: false, ArrowUp: false },
        lastThoughtTime: 0,
        currentProgress: initialProgress
    });

    const triggerShake = () => {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
    };

    const generatePlatforms = (startY: number, endY: number) => {
        const newPlatforms: Platform[] = [];
        const newObjects: GameObject[] = [];
        let currentY = startY;

        while (currentY > endY) {
            currentY -= (Math.random() * 10 + 10); 
            const width = Math.random() * 22 + 8; 
            const x = Math.random() * (100 - width);
            const pId = Math.random().toString();
            
            let moveType: 'NONE' | 'HORIZONTAL' | 'VERTICAL' = 'NONE';
            let moveSpeed = 0;
            let moveRange = 0;

            if (Math.random() < 0.4) { 
                moveType = Math.random() < 0.5 ? 'HORIZONTAL' : 'VERTICAL';
                moveSpeed = Math.random() * 2 + 1; 
                moveRange = Math.random() * 15 + 10; 
            }

            newPlatforms.push({ 
                id: pId, x, y: currentY, width,
                moveType, moveSpeed, moveRange,
                originX: x, originY: currentY
            });

            // Spawn Good Gem (Clean Data)
            if (Math.random() > 0.4) {
                newObjects.push({
                    id: Math.random().toString(),
                    x: x + width / 2,
                    y: currentY - 6,
                    type: 'GOOD',
                    collected: false,
                    attachedPlatformId: pId,
                    offsetX: width / 2
                });
            }
        }
        
        gameState.current.platforms.push(...newPlatforms);
        gameState.current.objects.push(...newObjects);
        gameState.current.highestY = endY;
    };

    useEffect(() => {
        const state = gameState.current;
        state.platforms = [];
        state.objects = [];
        state.particles = [];
        state.player = { x: 50, y: 80, vy: 0, isGrounded: true, facingLeft: false, groundedPlatformId: null };
        state.cameraY = 0;
        state.currentProgress = initialProgress;
        
        state.platforms.push({ 
            id: 'base', x: 0, y: 90, width: 100, 
            moveType: 'NONE', moveSpeed: 0, moveRange: 0, originX: 0, originY: 90 
        });
        generatePlatforms(80, -200); 
    }, [initialProgress]);

    useEffect(() => {
        if (phase === 'START') {
            const t = setTimeout(() => {
                setPhase('PLAY');
                gameState.current.isPlaying = true;
                gameState.current.startTime = Date.now();
                lastTimeRef.current = Date.now();
                requestRef.current = requestAnimationFrame(gameLoop);
            }, 8000);
            return () => clearTimeout(t);
        } else if (phase === 'END' || phase === 'VICTORY') {
            setEndFact(LORA_FACTS[Math.floor(Math.random() * LORA_FACTS.length)]);
        }
    }, [phase]);

    useEffect(() => {
        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            gameState.current.isPlaying = false;
        };
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!gameState.current.isPlaying) return;
            if (e.code === 'ArrowLeft') gameState.current.keys.ArrowLeft = true;
            if (e.code === 'ArrowRight') gameState.current.keys.ArrowRight = true;
            if (e.code === 'Space' || e.code === 'ArrowUp') {
                if (gameState.current.player.isGrounded) {
                    gameState.current.player.vy = JUMP_FORCE;
                    gameState.current.player.isGrounded = false;
                    gameState.current.player.groundedPlatformId = null;
                    audioManager.playClick();
                }
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'ArrowLeft') gameState.current.keys.ArrowLeft = false;
            if (e.code === 'ArrowRight') gameState.current.keys.ArrowRight = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    const showThought = (text: string, duration: number = 1500, force: boolean = false) => {
        const state = gameState.current;
        const now = Date.now();
        
        if (thoughtTimeoutRef.current && duration <= 2000 && !force) {
            return;
        }
        
        if (thoughtTimeoutRef.current) {
            clearTimeout(thoughtTimeoutRef.current);
        }
        
        setThought(text);
        state.lastThoughtTime = now;
        thoughtTimeoutRef.current = window.setTimeout(() => {
            setThought(null);
            thoughtTimeoutRef.current = undefined;
        }, duration);
    };

    const handleDeath = () => {
        audioManager.playError();
        triggerShake();
        gameState.current.isPlaying = false;
        setPhase('END');
    };

    const spawnFallingBadGem = (timeSecs: number) => {
        const state = gameState.current;
        const spawnInterval = Math.max(0.3, 1.0 - (timeSecs / 60) * 0.7); 
        
        if (timeSecs - state.lastBadSpawnTime > spawnInterval) {
            state.lastBadSpawnTime = timeSecs;
            state.objects.push({
                id: Math.random().toString(),
                x: Math.random() * 100,
                y: state.cameraY - 20, 
                type: 'BAD',
                collected: false,
                vy: Math.random() * 20 + (level === 1 ? 30 : 45), 
                vx: (Math.random() - 0.5) * 10 
            });
        }
    };

    const gameLoop = (time: number) => {
        if (!gameState.current.isPlaying) return;
        
        const now = Date.now();
        const dt = Math.min((now - (lastTimeRef.current || now)) / 1000, 0.1); 
        lastTimeRef.current = now;

        const state = gameState.current;
        const elapsedTime = now - state.startTime;
        const timeSecs = elapsedTime / 1000;

        setTimeLeft(Math.max(0, 60 - timeSecs));

        if (state.currentProgress >= 100) {
            gameState.current.isPlaying = false;
            audioManager.playBadgeWin();
            setPhase('VICTORY');
            return;
        }

        if (elapsedTime >= GAME_DURATION) {
            gameState.current.isPlaying = false;
            setPhase('END');
            return;
        }

        spawnFallingBadGem(timeSecs);

        // Update Platforms
        for (const p of state.platforms) {
            if (p.moveType === 'HORIZONTAL') {
                p.x = p.originX + Math.sin(timeSecs * p.moveSpeed) * p.moveRange;
                if (p.x < 0) p.x = 0;
                if (p.x + p.width > 100) p.x = 100 - p.width;
            } else if (p.moveType === 'VERTICAL') {
                p.y = p.originY + Math.sin(timeSecs * p.moveSpeed) * p.moveRange;
            }
        }

        // Update Particles
        for (let i = state.particles.length - 1; i >= 0; i--) {
            state.particles[i].life -= dt * 2.0; // Life lasts 0.5 seconds
            if (state.particles[i].life <= 0) {
                state.particles.splice(i, 1);
            }
        }

        // Player Movement
        let inputDx = 0;
        if (state.keys.ArrowLeft) {
            inputDx = -PLAYER_SPEED * dt;
            state.player.facingLeft = true;
        }
        if (state.keys.ArrowRight) {
            inputDx = PLAYER_SPEED * dt;
            state.player.facingLeft = false;
        }
        state.player.x += inputDx;
        if (state.player.x < -5) state.player.x = 105;
        if (state.player.x > 105) state.player.x = -5;

        if (state.player.isGrounded && state.player.groundedPlatformId) {
            const groundedP = state.platforms.find(p => p.id === state.player.groundedPlatformId);
            if (groundedP) {
                if (groundedP.moveType === 'HORIZONTAL') {
                    state.player.x += Math.cos(timeSecs * groundedP.moveSpeed) * groundedP.moveSpeed * groundedP.moveRange * dt;
                } else if (groundedP.moveType === 'VERTICAL') {
                    state.player.y += Math.cos(timeSecs * groundedP.moveSpeed) * groundedP.moveSpeed * groundedP.moveRange * dt;
                }
            }
        }

        // Gravity
        if (!state.player.isGrounded) {
            state.player.vy += GRAVITY * dt;
            if (state.player.vy > TERMINAL_VELOCITY) state.player.vy = TERMINAL_VELOCITY;
        } else {
            const groundedP = state.platforms.find(p => p.id === state.player.groundedPlatformId);
            if (!groundedP || state.player.x < groundedP.x - 3 || state.player.x > groundedP.x + groundedP.width + 3) {
                state.player.isGrounded = false;
                state.player.groundedPlatformId = null;
            } else {
                state.player.vy = 0;
                if (groundedP.moveType === 'VERTICAL') state.player.y = groundedP.y - 3;
            }
        }
        
        const oldY = state.player.y;
        if (!state.player.isGrounded) {
            state.player.y += state.player.vy * dt;
        }

        // Collision
        if (state.player.vy > 0 && !state.player.isGrounded) {
            const playerBottom = state.player.y + 3;
            for (const p of state.platforms) {
                if (playerBottom >= p.y - 2 && playerBottom <= p.y + 15) {
                    if (state.player.x >= p.x - 4 && state.player.x <= p.x + p.width + 4) {
                        state.player.y = p.y - 3;
                        state.player.vy = 0;
                        state.player.isGrounded = true;
                        state.player.groundedPlatformId = p.id;
                        break;
                    }
                }
            }
        }

        // Camera
        const targetCameraY = state.player.y - 60;
        if (targetCameraY < state.cameraY) {
            state.cameraY += (targetCameraY - state.cameraY) * 10 * dt;
        }

        if (state.cameraY < state.highestY + 150) {
            generatePlatforms(state.highestY, state.highestY - 200);
        }

        // Death
        if (state.player.y > state.cameraY + 110) {
            handleDeath();
            return;
        }

        // Random LoRA Fact
        if (now - state.lastThoughtTime > 12000 && Math.random() < 0.01) {
            const fact = LORA_FACTS[Math.floor(Math.random() * LORA_FACTS.length)];
            showThought(fact, 5000);
        }

        // Object Update
        let hitGood = false;
        let hitBad = false;
        let hitX = 0;
        let hitY = 0;

        for (let i = state.objects.length - 1; i >= 0; i--) {
            const obj = state.objects[i];
            if (obj.collected) continue;

            if (obj.type === 'GOOD' && obj.attachedPlatformId) {
                const parentP = state.platforms.find(p => p.id === obj.attachedPlatformId);
                if (parentP) {
                    obj.x = parentP.x + (obj.offsetX || 0);
                    obj.y = parentP.y - 6;
                }
            } else if (obj.type === 'BAD') {
                obj.y += (obj.vy || 0) * dt;
                obj.x += (obj.vx || 0) * dt;
                if (obj.y > state.cameraY + 120) {
                    state.objects.splice(i, 1);
                    continue;
                }
            }

            const dx = obj.x - state.player.x;
            const dy = obj.y - state.player.y;
            const distance = Math.sqrt(dx*dx + dy*dy);

            if (distance < 5) {
                obj.collected = true;
                if (obj.type === 'GOOD') {
                    hitGood = true;
                    hitX = obj.x;
                    hitY = obj.y;
                } else hitBad = true;
            }
        }

        if (hitBad) {
            audioManager.playError();
            triggerShake();
            state.currentProgress = Math.max(0, state.currentProgress - 10);
            setProgress(state.currentProgress);
            showThought("-10% BIAS WARNING!", 1500, true);
        } else if (hitGood) {
            audioManager.playInstall(); 
            // Spawn Burst Particle
            state.particles.push({ id: Math.random().toString(), x: hitX, y: hitY, life: 1.0 });
            state.currentProgress = Math.min(100, state.currentProgress + 5);
            setProgress(state.currentProgress);
            if (Math.random() < 0.3) {
                const goodThoughts = ["Clean dataset!", "+5% Quality", "Perfect!"];
                showThought(goodThoughts[Math.floor(Math.random() * goodThoughts.length)]);
            }
        }

        // Render
        if (canvasRef.current) {
            const worldEl = canvasRef.current.querySelector('.world') as HTMLElement;
            if (worldEl) worldEl.style.transform = `translateY(${-state.cameraY}%)`;

            const playerEl = canvasRef.current.querySelector('.player') as HTMLElement;
            if (playerEl) {
                playerEl.style.left = `${state.player.x}%`;
                playerEl.style.top = `${state.player.y}%`;
                const charEl = playerEl.querySelector('.character-sprite') as HTMLElement;
                if (charEl) {
                    // Tilt up when jumping, down when falling
                    const tilt = Math.max(-30, Math.min(30, state.player.vy * 0.4));
                    const flip = state.player.facingLeft ? 'scaleX(-1)' : 'scaleX(1)';
                    charEl.style.transform = `${flip} rotate(${tilt}deg)`;
                }
            }
            
            const platformsEl = canvasRef.current.querySelector('.platforms') as HTMLElement;
            if (platformsEl) {
                const visiblePlatforms = state.platforms.filter(p => p.y >= state.cameraY - 20 && p.y <= state.cameraY + 120);
                platformsEl.innerHTML = visiblePlatforms.map(p => 
                    `<div class="absolute h-[2%] bg-brand-accent/40 backdrop-blur-sm border-t-2 border-brand-accent rounded-sm shadow-[0_0_10px_rgba(0,102,255,0.4)]" style="left: ${p.x}%; top: ${p.y}%; width: ${p.width}%;"></div>`
                ).join('');
            }

            const objsEl = canvasRef.current.querySelector('.objects') as HTMLElement;
            if (objsEl) {
                const visibleObjects = state.objects.filter(obj => !obj.collected && obj.y >= state.cameraY - 20 && obj.y <= state.cameraY + 120);
                let html = '';
                
                // Add particles
                state.particles.forEach(p => {
                    const scale = 1.0 + (1.0 - p.life) * 2.0; // expands from 1 to 3
                    const opacity = p.life;
                    html += `<div class="absolute w-8 h-8 rounded-full border-2 border-brand-cyan -translate-x-1/2 -translate-y-1/2" style="left: ${p.x}%; top: ${p.y}%; transform: scale(${scale}); opacity: ${opacity}; box-shadow: 0 0 20px #0891B2;"></div>`;
                });

                // Add objects
                visibleObjects.forEach(obj => {
                    if (obj.type === 'GOOD') {
                        // Complex Diamond SVG
                        html += `
                        <div class="absolute w-6 h-6 -translate-x-1/2 -translate-y-1/2" style="left: ${obj.x}%; top: ${obj.y}%;">
                            <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-[0_0_15px_#0891B2]">
                                <polygon points="50,5 95,50 50,95 5,50" fill="#0891B2" fill-opacity="0.8" stroke="#00FFFF" stroke-width="4"/>
                                <polygon points="50,20 80,50 50,80 20,50" fill="#00FFFF" class="animate-[spin_4s_linear_infinite]" style="transform-origin: center;"/>
                                <circle cx="50" cy="50" r="10" fill="white" class="animate-pulse"/>
                            </svg>
                        </div>`;
                    } else {
                        // Jagged Meteor SVG with CSS trail
                        html += `
                        <div class="absolute w-8 h-8 -translate-x-1/2 -translate-y-1/2" style="left: ${obj.x}%; top: ${obj.y}%;">
                            <!-- Trail -->
                            <div class="absolute top-1/2 left-1/2 w-2 h-16 bg-gradient-to-t from-transparent via-brand-cta to-brand-cta -translate-x-1/2 -translate-y-full opacity-60 filter blur-sm"></div>
                            <!-- Meteor -->
                            <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-[0_0_20px_rgba(255,69,0,1)] animate-[spin_2s_linear_infinite]" style="transform-origin: center;">
                                <path d="M50 0 L60 30 L100 35 L70 55 L85 95 L50 70 L15 95 L30 55 L0 35 L40 30 Z" fill="#FF4500" stroke="#FF0000" stroke-width="4"/>
                                <circle cx="50" cy="50" r="15" fill="#FF8C00"/>
                            </svg>
                        </div>`;
                    }
                });
                objsEl.innerHTML = html;
            }
        }

        requestRef.current = requestAnimationFrame(gameLoop);
    };

    const handleFinish = () => {
        onComplete(progress);
    };

    return (
        <div className="fixed inset-0 z-[100] bg-brand-bg/80 backdrop-blur-xl font-orbitron flex overflow-hidden items-center justify-center p-8">
            <div className="lava-blob w-[500px] h-[500px] bg-blue-300 top-[-10%] left-[-10%] animate-liquid-drift opacity-20 absolute pointer-events-none"></div>
            <div className="lava-blob w-[400px] h-[400px] bg-cyan-200 bottom-[-15%] right-[-5%] animate-liquid-drift opacity-20 absolute pointer-events-none" style={{animationDelay: '-8s'}}></div>

            <div className={`liquid-glass w-full max-w-6xl h-[80vh] flex shadow-[0_0_50px_rgba(0,102,255,0.2)] border border-white/40 overflow-hidden relative rounded-3xl z-10 transition-transform ${isShaking ? 'animate-shake' : ''}`}>
                <div className="absolute inset-0 glossy-shine opacity-10 pointer-events-none"></div>
                
                {/* Left side: Game Area */}
                <div className="flex-1 relative border-r border-white/20 flex flex-col bg-brand-bg/40 backdrop-blur-md" ref={canvasRef}>
                    
                    {/* Parallax Depth Background Layers */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
                        {/* Deepest layer */}
                        <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(0,102,255,0.1) 0%, transparent 60%)', backgroundSize: '100% 200%', animation: 'scrollBg 20s linear infinite' }}></div>
                        {/* Mid layer grid */}
                        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(0,102,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,102,255,0.3) 1px, transparent 1px)', backgroundSize: '60px 60px', backgroundPosition: 'center 0', animation: 'scrollBg 12s linear infinite' }}></div>
                    </div>

                    <style>{`
                        @keyframes scrollBg { from { background-position: center 0; } to { background-position: center 600px; } }
                        @keyframes shake { 0% { transform: translate(0, 0); } 25% { transform: translate(-10px, -10px) rotate(-1deg); } 50% { transform: translate(10px, 10px) rotate(1deg); } 75% { transform: translate(-10px, 10px) rotate(0deg); } 100% { transform: translate(0, 0); } }
                        .animate-shake { animation: shake 0.2s ease-in-out infinite; }
                    `}</style>

                    <div className="absolute top-4 left-6 z-30 text-[10px] font-black uppercase tracking-[0.3em] text-brand-accent opacity-80 bg-brand-bg/80 p-2 rounded-lg border border-brand-accent/30 backdrop-blur-md shadow-[0_0_15px_rgba(0,102,255,0.3)]">
                        Time Remaining: <span className="text-brand-cyan text-sm font-black text-shadow-glow">{Math.ceil(timeLeft)}s</span>
                    </div>

                    {phase === 'START' && (
                        <div className="absolute inset-0 z-50 flex items-center justify-center bg-brand-bg/80 backdrop-blur-md">
                            <div className="liquid-glass p-12 rounded-3xl text-center shadow-2xl max-w-lg w-full relative overflow-hidden">
                                <div className="absolute inset-0 glossy-shine opacity-20 pointer-events-none"></div>
                                <BeakerIcon className="w-12 h-12 text-brand-accent mx-auto mb-4 animate-pulse" />
                                <h2 className="text-xl font-black text-brand-text mb-2 uppercase tracking-[0.3em]">Train Your LoRA</h2>
                                <div className="bg-brand-accent/10 border border-brand-accent/30 rounded-xl p-4 mb-6 text-left shadow-inner">
                                    <p className="text-xs text-brand-text font-black mb-1">WHAT IS A LORA?</p>
                                    <p className="text-[10px] text-brand-subtext leading-relaxed">
                                        A LoRA (Low-Rank Adaptation) is a lightweight "booster pack" of knowledge you plug into an AI model. Instead of retraining a massive AI from scratch, you train a small, specialized layer to add new concepts.
                                    </p>
                                    <p className="text-[10px] text-brand-subtext leading-relaxed mt-2 text-brand-accent font-bold">
                                        Mission: Collect clean data to train your LoRA. Dodge biased data!
                                    </p>
                                </div>
                                
                                <div className="space-y-4 text-sm font-bold text-brand-text mb-8 text-left bg-white/10 p-6 rounded-2xl w-full max-w-sm mx-auto">
                                    <div className="flex items-center justify-between">
                                        <span>Move Drone</span>
                                        <div className="flex gap-2">
                                            <div className="w-8 h-8 flex items-center justify-center text-xs border border-brand-accent/50 bg-brand-bg/50 rounded-lg shadow-[inset_0_0_10px_rgba(0,102,255,0.2)]">←</div>
                                            <div className="w-8 h-8 flex items-center justify-center text-xs border border-brand-accent/50 bg-brand-bg/50 rounded-lg shadow-[inset_0_0_10px_rgba(0,102,255,0.2)]">→</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Jump / Ascend</span>
                                        <div className="px-4 h-8 flex items-center justify-center text-xs border border-brand-accent/50 bg-brand-bg/50 rounded-lg shadow-[inset_0_0_10px_rgba(0,102,255,0.2)]">SPACE</div>
                                    </div>
                                </div>
                                
                                <div className="flex justify-center gap-12 mt-4">
                                    <div className="flex flex-col items-center">
                                        <div className="w-10 h-10 mb-4 relative">
                                            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_15px_#0891B2]">
                                                <polygon points="50,5 95,50 50,95 5,50" fill="#0891B2" fillOpacity="0.8" stroke="#00FFFF" strokeWidth="4"/>
                                                <polygon points="50,20 80,50 50,80 20,50" fill="#00FFFF" className="animate-[spin_4s_linear_infinite]" style={{transformOrigin: 'center'}}/>
                                                <circle cx="50" cy="50" r="10" fill="white" className="animate-pulse"/>
                                            </svg>
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-cyan text-center">+5%<br/>Clean Data</span>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <div className="w-10 h-10 mb-4 relative">
                                            <div className="absolute top-1/2 left-1/2 w-2 h-16 bg-gradient-to-t from-transparent via-brand-cta to-brand-cta -translate-x-1/2 -translate-y-full opacity-60 filter blur-sm"></div>
                                            <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_20px_rgba(255,69,0,1)] animate-[spin_2s_linear_infinite]" style={{transformOrigin: 'center'}}>
                                                <path d="M50 0 L60 30 L100 35 L70 55 L85 95 L50 70 L15 95 L30 55 L0 35 L40 30 Z" fill="#FF4500" stroke="#FF0000" strokeWidth="4"/>
                                                <circle cx="50" cy="50" r="15" fill="#FF8C00"/>
                                            </svg>
                                        </div>
                                        <span className="text-[10px] font-black uppercase tracking-widest text-brand-cta text-center">-10%<br/>Falling Bias</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {phase === 'VICTORY' && (
                        <div className="absolute inset-0 z-50 flex items-center justify-center bg-brand-bg/80 backdrop-blur-md animate-fade-in">
                            <div className="liquid-glass p-12 rounded-3xl text-center shadow-2xl max-w-lg w-full relative overflow-hidden border-brand-cyan/50">
                                <div className="absolute inset-0 glossy-shine opacity-20 pointer-events-none"></div>
                                <div className="w-24 h-24 bg-brand-cyan/20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_#0891B2]">
                                    <SparklesIcon className="w-12 h-12 text-brand-cyan animate-pulse" />
                                </div>
                                <h2 className="text-2xl font-black text-brand-cyan mb-2 uppercase tracking-[0.3em] drop-shadow-[0_0_10px_#0891B2]">100% INTEGRITY ACHIEVED</h2>
                                <p className="text-brand-text text-sm uppercase tracking-widest mb-8">Dataset Synthesized Perfectly!</p>

                                <div className="bg-brand-cyan/10 border border-brand-cyan/30 rounded-2xl p-6 mb-8 text-center shadow-inner">
                                    <p className="text-brand-text font-black text-sm uppercase tracking-widest mb-2">Rewards Unlocked:</p>
                                    <p className="text-brand-accent font-bold text-lg">2.0x Compute Multiplier</p>
                                    <p className="text-brand-accent font-bold text-lg">"LoRA Trainer" Badge</p>
                                </div>

                                <div className="bg-black/40 border border-brand-text/20 rounded-xl p-4 mb-8 text-left shadow-inner flex items-start gap-4">
                                    <BeakerIcon className="w-6 h-6 text-brand-text shrink-0 mt-1" />
                                    <p className="text-xs text-brand-text font-bold leading-relaxed">{endFact}</p>
                                </div>

                                <button onClick={handleFinish} className="liquid-button w-full py-4 text-brand-cyan font-black rounded-2xl uppercase tracking-[0.2em] text-xs hover:bg-brand-cyan hover:text-white transition-all">
                                    Synchronize Weights
                                </button>
                            </div>
                        </div>
                    )}

                    {phase === 'END' && (
                        <div className="absolute inset-0 z-50 flex items-center justify-center bg-brand-bg/80 backdrop-blur-md animate-fade-in">
                            <div className="liquid-glass p-12 rounded-3xl text-center shadow-2xl max-w-lg w-full relative overflow-hidden">
                                <div className="absolute inset-0 glossy-shine opacity-20 pointer-events-none"></div>
                                <h2 className="text-xl font-black text-brand-cta mb-2 uppercase tracking-[0.3em] drop-shadow-[0_0_10px_rgba(255,69,0,0.8)]">Run Terminated</h2>
                                <p className="text-brand-subtext text-xs uppercase tracking-widest mb-8 opacity-60">Dataset Collection Concluded</p>

                                <div className="bg-white/10 rounded-2xl p-6 mb-8 text-center shadow-inner">
                                    <p className="text-xs font-black uppercase tracking-widest text-brand-text mb-2">Current Integrity Progress</p>
                                    <p className="text-4xl font-black text-brand-cyan drop-shadow-[0_0_15px_#0891B2]">{progress}%</p>
                                </div>

                                <div className="bg-black/40 border border-brand-text/20 rounded-xl p-4 mb-8 text-left shadow-inner flex items-start gap-4">
                                    <BeakerIcon className="w-6 h-6 text-brand-text shrink-0 mt-1" />
                                    <p className="text-xs text-brand-text font-bold leading-relaxed">{endFact}</p>
                                </div>

                                <button onClick={handleFinish} className="liquid-button w-full py-4 text-brand-accent font-black rounded-2xl uppercase tracking-[0.2em] text-xs">
                                    Continue Analysis
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Game Canvas container */}
                    <div className="flex-1 relative overflow-hidden">
                        
                        {/* The World */}
                        <div className="world absolute top-0 left-0 w-full h-full pointer-events-none will-change-transform">
                            <div className="platforms absolute inset-0"></div>
                            <div className="objects absolute inset-0"></div>

                            <div className="player absolute w-10 h-10 -translate-x-1/2 -translate-y-[80%] z-20 flex justify-center items-center">
                                {/* Sleek Probe SVG */}
                                <div className="character-sprite w-12 h-12 relative transition-transform duration-75 drop-shadow-[0_0_15px_rgba(0,102,255,0.8)]">
                                    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
                                        {/* Engine Flare */}
                                        <polygon points="30,80 70,80 50,100" fill="#00FFFF" opacity="0.6" className="animate-pulse" />
                                        {/* Main Hull */}
                                        <path d="M 50 10 C 20 40 20 80 50 80 C 80 80 80 40 50 10 Z" fill="#1E293B" stroke="#0066FF" strokeWidth="4" />
                                        {/* Inner Glow */}
                                        <path d="M 50 20 C 30 45 30 75 50 75 C 70 75 70 45 50 20 Z" fill="#0A0F1A" />
                                        {/* The "Eye" */}
                                        <circle cx="65" cy="45" r="8" fill="#00FFFF" className="animate-pulse" />
                                        <circle cx="65" cy="45" r="4" fill="#FFFFFF" />
                                        {/* Tech Lines */}
                                        <path d="M 40 45 L 20 45" stroke="#0066FF" strokeWidth="3" />
                                        <path d="M 45 60 L 30 60" stroke="#0066FF" strokeWidth="3" />
                                    </svg>
                                </div>
                                {thought && (
                                    <div className="absolute bottom-full mb-4 left-1/2 -translate-x-1/2 bg-brand-accent/90 backdrop-blur-sm text-white font-black tracking-widest text-[8px] uppercase p-3 rounded-xl whitespace-pre-line text-center z-50 shadow-[0_0_20px_rgba(0,102,255,0.5)] border border-white/50">
                                        {thought}
                                        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-brand-accent/90 border-r border-b border-white/50 rotate-45"></div>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>
                </div>

                {/* Right side: Massive Progress Bar */}
                <div className="w-[120px] md:w-[180px] bg-brand-bg/40 backdrop-blur-md flex flex-col p-6 z-10 relative border-l border-brand-accent/30">
                    <h3 className="text-[10px] md:text-xs font-black text-brand-accent uppercase tracking-widest mb-6 text-center leading-loose drop-shadow-[0_0_10px_rgba(0,102,255,0.8)]">
                        Dataset<br/>Integrity
                    </h3>
                    
                    <div className="flex-1 relative flex justify-center pb-8 pt-4">
                        <div className="w-8 md:w-12 h-full bg-brand-bg/80 rounded-full border border-brand-accent/40 relative overflow-hidden shadow-[inset_0_0_20px_rgba(0,102,255,0.2)]">
                            <div className="absolute bottom-0 left-0 w-full bg-brand-cyan transition-all duration-500 ease-out shadow-[0_0_30px_#0891B2]" 
                                 style={{ height: `${progress}%` }}>
                                <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(0deg,transparent_0%,rgba(255,255,255,0.4)_10%,transparent_20%)] animate-[flow_2s_linear_infinite]" style={{backgroundSize: '100% 200%'}}></div>     
                            </div>
                            
                            <div className="absolute w-full flex items-center justify-center font-black text-white text-xs md:text-sm drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] z-10 transition-all duration-500"
                                 style={{ bottom: `calc(${progress}% - 10px)`}}>
                                {progress}%
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
