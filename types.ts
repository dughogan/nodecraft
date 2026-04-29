
export enum NodeType {
  CHECKPOINT = 'CHECKPOINT',
  CLIP_POS = 'CLIP_POS',
  CLIP_NEG = 'CLIP_NEG',
  LATENT = 'LATENT',
  KSAMPLER = 'KSAMPLER',
  VAE_DECODE = 'VAE_DECODE',
  // Level 2: ControlNet Nodes
  LOAD_IMAGE = 'LOAD_IMAGE',
  CONTROLNET_LOADER = 'CONTROLNET_LOADER',
  CONTROLNET_APPLY = 'CONTROLNET_APPLY',
  // Level 3: IPAdapter
  IP_ADAPTER = 'IP_ADAPTER'
}

export interface NodeDefinition {
  id: NodeType;
  name: string;
  description: string;
  educationalContent: string;
  controlsExplanation?: string; 
  cost: number;
  inputs: string[];
  outputs: string[];
  x: number;
  y: number;
}

export interface EthicalQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

export interface Career {
  id: string;
  title: string;
  description: string;
  companies: string[];
  whyTexasMatters: string;
  requiredBadgeId?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  conditionDescription: string;
  integrityRequirement?: number;
}

export interface Connection {
  fromNode: NodeType;
  fromPort: string;
  toNode: NodeType;
  toPort: string;
  phase?: number; 
}

export interface GameState {
  level: 1 | 2 | 3; 
  points: number;
  totalCorrect: number;
  totalWrong: number;
  unlockedNodes: NodeType[];
  canvasNodes: NodeType[];
  connections: Connection[]; 
  usedQuestionIds: string[];
  usedTechnicalQuestionIds: string[];
  selectedImage: string | null; 
  selectedAdapterStyle: 'pixel' | 'oil' | 'photo' | null;
  earnedBadges: string[]; 
  promptWords: {
    adjective: string;
    subject: string;
    negative: string[];
  };
  computeMultiplier: number;
  loraProgress: number;
}

export interface AppState {
  screen: 'START' | 'GAME' | 'INACTIVE';
  isAdminOpen: boolean;
  activeEducationalNode: NodeType | null;
  gameData: {
    questions: EthicalQuestion[];
    technicalQuestions: EthicalQuestion[];
    careers: Career[];
  };
  gameState: GameState;
  completedLevels: number[]; 
  lastActive: number;
  isDevMode: boolean;
}
