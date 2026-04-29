
import { NodeDefinition, NodeType, Badge } from './types';

export const BADGES: Badge[] = [
  {
    id: 'badge_prompt_master',
    name: 'Prompt Master',
    description: 'You communicate intent effectively to the AI. Essential for roles that bridge human creativity and machine logic.',
    icon: '✍️',
    conditionDescription: 'Master the CLIP text nodes with high precision.',
    integrityRequirement: 70
  },
  {
    id: 'badge_neural_architect',
    name: 'Neural Architect',
    description: 'You understand the iterative denoising engine. Critical for those building and optimizing model structures.',
    icon: '🏗️',
    conditionDescription: 'Demonstrate deep understanding of the KSampler engine.',
    integrityRequirement: 85
  },
  {
    id: 'badge_data_decoder',
    name: 'Data Decoder',
    description: 'You translate latent mathematics into visible reality. A key skill for analyzing and interpreting complex datasets.',
    icon: '📊',
    conditionDescription: 'Master the translation from latent space to pixels.',
    integrityRequirement: 85
  },
  {
    id: 'badge_ethics_guardian',
    name: 'Ethics Guardian',
    description: 'You prioritize safety and bias mitigation. Vital for ensuring responsible technology deployment.',
    icon: '🛡️',
    conditionDescription: 'Consistently apply ethical protocols during the simulation.',
    integrityRequirement: 90
  },
  {
    id: 'badge_visual_controller',
    name: 'Visual Controller',
    description: 'You guide AI with structural precision using reference data. Used in advanced robotics and media generation.',
    icon: '🔬',
    conditionDescription: 'Apply structural guidance with near-perfect accuracy.',
    integrityRequirement: 85
  },
  {
      id: 'badge_pipeline_integrator',
      name: 'Pipeline Integrator',
      description: 'You successfully connected an end-to-end generative workflow. Shows mastery of system throughput.',
      icon: '🔗',
      conditionDescription: 'Finish Level 1 with full technical compliance.',
      integrityRequirement: 75
  },
  {
      id: 'badge_style_alchemist',
      name: 'Style Alchemist',
      description: 'You mastered the IPAdapter to inject high-level texture and style into latent space.',
      icon: '🎨',
      conditionDescription: 'Successfully integrate an IPAdapter into a Level 3 workflow.',
      integrityRequirement: 80
  },
  {
      id: 'badge_general_ai',
      name: 'AI Generalist',
      description: 'You have demonstrated a broad understanding of AI architecture and ethics.',
      icon: '🧠',
      conditionDescription: 'Complete all levels and maintain high ethical standards.',
      integrityRequirement: 80
  },
  {
      id: 'badge_lora_trainer',
      name: 'LoRA Trainer',
      description: 'You understand that your model is only as good as the data you train it on. Master of clean datasets.',
      icon: '🏋️',
      conditionDescription: 'Achieve a high clean data ratio in the LoRA Training simulation.',
      integrityRequirement: 70
  }
];

export const WORKFLOW_ORDER = [
  NodeType.CHECKPOINT,
  NodeType.IP_ADAPTER,
  NodeType.CLIP_POS,
  NodeType.CLIP_NEG,
  NodeType.LATENT,
  NodeType.KSAMPLER,
  NodeType.VAE_DECODE,
  NodeType.LOAD_IMAGE,
  NodeType.CONTROLNET_LOADER,
  NodeType.CONTROLNET_APPLY
];

export const NODE_DEFINITIONS: Record<NodeType, NodeDefinition> = {
  [NodeType.CHECKPOINT]: {
    id: NodeType.CHECKPOINT,
    name: "Checkpoint Loader",
    description: "Loads the Model, CLIP, and VAE.",
    educationalContent: "Think of this as the AI's 'Brain'. It learns by studying millions of images. This collection of images is called a 'Dataset'—like a giant digital photo album.",
    controlsExplanation: "The Checkpoint file contains billions of weights that the AI learned during training. Changing this file changes the AI's entire knowledge base.",
    cost: 100,
    inputs: [],
    outputs: ["MODEL", "CLIP", "VAE"],
    x: 0,
    y: 0
  },
  [NodeType.CLIP_POS]: {
    id: NodeType.CLIP_POS,
    name: "CLIP Text (Positive)",
    description: "Converts text (what you WANT) into data.",
    educationalContent: "CLIP acts as a translator. It takes your prompt and turns it into a long list of numbers that the AI brain can read.",
    controlsExplanation: "Adjectives, nouns, and style words all get converted into mathematical vectors that steer the image generation.",
    cost: 150,
    inputs: ["CLIP"],
    outputs: ["CONDITIONING"],
    x: 1,
    y: 0
  },
  [NodeType.CLIP_NEG]: {
    id: NodeType.CLIP_NEG,
    name: "CLIP Text (Negative)",
    description: "Converts text (what you do NOT want) into data.",
    educationalContent: "The Negative Prompt tells the AI what to SUBTRACT from the image generation process (e.g., 'blurry').",
    controlsExplanation: "By listing words here, you are mathematically pushing the generation away from those concepts in latent space.",
    cost: 200,
    inputs: ["CLIP"],
    outputs: ["CONDITIONING"],
    x: 1,
    y: 2
  },
  [NodeType.LATENT]: {
    id: NodeType.LATENT,
    name: "Empty Latent Image",
    description: "Creates a blank noise canvas in latent space.",
    educationalContent: "The AI sculpts 'Latent Noise'. This node creates a block of pure, random TV static. The AI sees infinite possibilities in that static.",
    controlsExplanation: "Width & Height sets the canvas size. 1024x1024 is standard for modern models.",
    cost: 250,
    inputs: [],
    outputs: ["LATENT"],
    x: 0,
    y: 2
  },
  [NodeType.KSAMPLER]: {
    id: NodeType.KSAMPLER,
    name: "KSampler",
    description: "The engine. Denoises the latent image.",
    educationalContent: "The KSampler looks at the random static and your prompt. It slowly removes the noise that DOESN'T look like your prompt.",
    controlsExplanation: "SEED: Controls randomness. STEPS: How many times the AI polishes the image. CFG: How strictly it follows your prompt.",
    cost: 300,
    inputs: ["MODEL", "POS_COND", "NEG_COND", "LATENT"],
    outputs: ["LATENT"],
    x: 2,
    y: 1
  },
  [NodeType.VAE_DECODE]: {
    id: NodeType.VAE_DECODE,
    name: "VAE Decode",
    description: "Translates latent data into visible pixels.",
    educationalContent: "The VAE is the final translator that turns compressed 'Latent' code into a normal, colorful image file.",
    controlsExplanation: "It takes the compressed data and expands it by about 8x to create full-resolution pixels.",
    cost: 350,
    inputs: ["VAE", "LATENT"],
    outputs: ["IMAGE"],
    x: 3,
    y: 1
  },
  [NodeType.LOAD_IMAGE]: {
    id: NodeType.LOAD_IMAGE,
    name: "Load Image (Input)",
    description: "Loads a reference image for ControlNet.",
    educationalContent: "If you want a character to stand in a specific pose, you upload a reference image here as a blueprint.",
    cost: 100, 
    inputs: [],
    outputs: ["IMAGE"],
    x: 0,
    y: 3
  },
  [NodeType.CONTROLNET_LOADER]: {
    id: NodeType.CONTROLNET_LOADER,
    name: "ControlNet Loader",
    description: "Loads the specialized ControlNet model.",
    educationalContent: "A ControlNet is trained to do ONE thing perfectly—like tracing human skeletons (poses).",
    controlsExplanation: "The ControlNet file (e.g. control_v11p_sd15_openpose.safetensors) allows the AI to follow structural constraints like human poses.",
    cost: 200,
    inputs: [],
    outputs: ["CONTROL_NET"],
    x: 0,
    y: 4
  },
  [NodeType.CONTROLNET_APPLY]: {
    id: NodeType.CONTROLNET_APPLY,
    name: "Apply ControlNet",
    description: "Injects visual structure into the prompt.",
    educationalContent: "This node tells the AI: 'Draw an astronaut (Text), but force it to stand in this exact position (Reference)'.",
    cost: 300,
    inputs: ["CONDITIONING", "CONTROL_NET", "IMAGE"],
    outputs: ["CONDITIONING"],
    x: 1,
    y: 3
  },
  [NodeType.IP_ADAPTER]: {
    id: NodeType.IP_ADAPTER,
    name: "IPAdapter Style Loader",
    description: "Injects image-based style into the Model.",
    educationalContent: "IPAdapter (Image Prompt Adapter) uses a picture as a prompt. Instead of typing style words, you provide an image with the texture and lighting you want.",
    controlsExplanation: "Style: Choose the visual texture. This affects the core Model weights before they reach the KSampler, modifying the overall aesthetic 'DNA' of the result.",
    cost: 400,
    inputs: ["MODEL"],
    outputs: ["MODEL"],
    x: 1,
    y: 1
  }
};

export const WORD_CLOUD = {
  adjectives: ["Cyberpunk", "Vintage", "Abstract"],
  subjects: ["Cat", "Robot", "Cake"],
  negative: ["Blurry", "Low Quality", "Bad Anatomy", "Watermark", "Text", "Distorted", "Pixelated", "Ugly"]
};

export const ADAPTER_STYLES = [
    { id: 'pixel', name: 'Pixel Art', icon: '👾' },
    { id: 'oil', name: 'Oil Painting', icon: '🎨' },
    { id: 'photo', name: 'Photo', icon: '📸' }
];

export const STICK_FIGURES = [
    { id: 'pose_t', name: 'T-Pose', url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjUiPjxjaXJjbGUgY3g9IjUwIiBjeT0iMjAiIHI9IjEwIiAvPjxsaW5lIHgxPSI1MCIgeTE9IjMwIiB4Mj0iNTAiIHkyPSI3MCIgLz48bGluZSB4MT0iMTAiIHkxPSIzNSIgeDI9IjkwIiB5Mj0iMzUiIC8+PGxpbmUgeDE9IjUwIiB5MT0iNzAiIHgyPSIyMCIgeTI9IjEwMCIgLz48bGluZSB4MT0iMTAiIHkxPSIzNSIgeDI9IjkwIiB5Mj0iMzUiIC8+PC9zdmc+' },
    { id: 'pose_dance', name: 'Dance', url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjUiPjxjaXJjbGUgY3g9IjUwIiBjeT0iMjAiIHI9IjEwIiAvPjxsaW5lIHgxPSI1MCIgeTE9IjMwIiB4Mj0iNTAiIHkyPSI3MCIgLz48bGluZSB4MT0iMjAiIHkxPSIyMCIgeDI9IjUwIiB5Mj0iNDAiIC8+PGxpbmUgeDE9IjUwIiB5MT0iNDAiIHgyPSI4MCIgeTI9IjkwIiAvPjxsaW5lIHgxPSI1MCIgeTE9IjcwIiB4Mj0iMzAiIHkyPSIxMDAiIC8+PGxpbmUgeDE9IjUwIiB5MT0iNzAiIHgyPSI5MCIgeTI9IjkwIiAvPjxvcGFjaXR5IHY9IjAuNSIgLz48L3N2Zz4=' },
    { id: 'pose_sit', name: 'Sitting', url: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjUiPjxjaXJjbGUgY3g9IjUwIiBjeT0iMjAiIHI9IjEwIiAvPjxsaW5lIHgxPSI1MCIgeTE9IjMwIiB4Mj0iNTAiIHkyPSI2MCIgLz48bGluZSB4MT0iMTAiIHkxPSI2MCIgeDI9IjgwIiB5Mj0iNjAiIC8+PGxpbmUgeDE9IjgwIiB5MT0iNjAiIHgyPSI4MCIgeTI9IjkwIiAvPjxsaW5lIHgxPSI1MCIgeTE9IjQwIiB4Mj0iMjAiIHkyPSI1MCIgLz48bGluZSB4MT0iMTAiIHkxPSI4MCIgeDI9IjgwIiB5Mj0iNTAiIC8+PC9zdmc+' }
];

export const CONNECTION_EXPLANATIONS: Record<string, string> = {
    [`${NodeType.CHECKPOINT}-MODEL-${NodeType.KSAMPLER}-MODEL`]: "Neural Weights Connected: KSampler has access to the Model weights.",
    [`${NodeType.CHECKPOINT}-MODEL-${NodeType.IP_ADAPTER}-MODEL`]: "Style Alchemy: You are passing the core Model weights through a style adapter to transform its aesthetic output.",
    [`${NodeType.IP_ADAPTER}-MODEL-${NodeType.KSAMPLER}-MODEL`]: "Adapted Model Loaded: The KSampler is now using a version of the Model that has been 'restyled' by the IPAdapter.",
    [`${NodeType.CHECKPOINT}-VAE-${NodeType.VAE_DECODE}-VAE`]: "Translator Connected: VAE Decoder can translate Latent data back into pixels.",
    [`${NodeType.CLIP_POS}-CONDITIONING-${NodeType.CONTROLNET_APPLY}-CONDITIONING`]: "Prompt Injection: Your text prompt is being fed into the ControlNet system.",
    [`${NodeType.CONTROLNET_APPLY}-CONDITIONING-${NodeType.KSAMPLER}-POS_COND`]: "Hybrid Data Flow: KSampler is receiving text AND visual structure.",
};

export const LEVEL_2_CONNECTIONS = [
  { fromNode: NodeType.CHECKPOINT, fromPort: "CLIP", toNode: NodeType.CLIP_POS, toPort: "CLIP", phase: 1 },
  { fromNode: NodeType.CHECKPOINT, fromPort: "CLIP", toNode: NodeType.CLIP_NEG, toPort: "CLIP", phase: 1 },
  { fromNode: NodeType.CHECKPOINT, fromPort: "MODEL", toNode: NodeType.KSAMPLER, toPort: "MODEL", phase: 2 }, 
  { fromNode: NodeType.CHECKPOINT, fromPort: "VAE", toNode: NodeType.VAE_DECODE, toPort: "VAE", phase: 3 },
  { fromNode: NodeType.CONTROLNET_LOADER, fromPort: "CONTROL_NET", toNode: NodeType.CONTROLNET_APPLY, toPort: "CONTROL_NET", phase: 1 },
  { fromNode: NodeType.LOAD_IMAGE, fromPort: "IMAGE", toNode: NodeType.CONTROLNET_APPLY, toPort: "IMAGE", phase: 1 },
  { fromNode: NodeType.CLIP_POS, fromPort: "CONDITIONING", toNode: NodeType.CONTROLNET_APPLY, toPort: "CONDITIONING", phase: 1 },
  { fromNode: NodeType.CONTROLNET_APPLY, fromPort: "CONDITIONING", toNode: NodeType.KSAMPLER, toPort: "POS_COND", phase: 2 },
  { fromNode: NodeType.CLIP_NEG, fromPort: "CONDITIONING", toNode: NodeType.KSAMPLER, toPort: "NEG_COND", phase: 2 },
  { fromNode: NodeType.LATENT, fromPort: "LATENT", toNode: NodeType.KSAMPLER, toPort: "LATENT", phase: 2 },
  { fromNode: NodeType.KSAMPLER, fromPort: "LATENT", toNode: NodeType.VAE_DECODE, toPort: "LATENT", phase: 3 }
];

export const LEVEL_3_CONNECTIONS = [
  { fromNode: NodeType.CHECKPOINT, fromPort: "CLIP", toNode: NodeType.CLIP_POS, toPort: "CLIP", phase: 1 },
  { fromNode: NodeType.CHECKPOINT, fromPort: "CLIP", toNode: NodeType.CLIP_NEG, toPort: "CLIP", phase: 1 },
  { fromNode: NodeType.CHECKPOINT, fromPort: "MODEL", toNode: NodeType.IP_ADAPTER, toPort: "MODEL", phase: 1 },
  { fromNode: NodeType.IP_ADAPTER, fromPort: "MODEL", toNode: NodeType.KSAMPLER, toPort: "MODEL", phase: 2 }, 
  { fromNode: NodeType.CHECKPOINT, fromPort: "VAE", toNode: NodeType.VAE_DECODE, toPort: "VAE", phase: 3 },
  { fromNode: NodeType.CONTROLNET_LOADER, fromPort: "CONTROL_NET", toNode: NodeType.CONTROLNET_APPLY, toPort: "CONTROL_NET", phase: 1 },
  { fromNode: NodeType.LOAD_IMAGE, fromPort: "IMAGE", toNode: NodeType.CONTROLNET_APPLY, toPort: "IMAGE", phase: 1 },
  { fromNode: NodeType.CLIP_POS, fromPort: "CONDITIONING", toNode: NodeType.CONTROLNET_APPLY, toPort: "CONDITIONING", phase: 1 },
  { fromNode: NodeType.CONTROLNET_APPLY, fromPort: "CONDITIONING", toNode: NodeType.KSAMPLER, toPort: "POS_COND", phase: 2 },
  { fromNode: NodeType.CLIP_NEG, fromPort: "CONDITIONING", toNode: NodeType.KSAMPLER, toPort: "NEG_COND", phase: 2 },
  { fromNode: NodeType.LATENT, fromPort: "LATENT", toNode: NodeType.KSAMPLER, toPort: "LATENT", phase: 2 },
  { fromNode: NodeType.KSAMPLER, fromPort: "LATENT", toNode: NodeType.VAE_DECODE, toPort: "LATENT", phase: 3 }
];

// Base registry with all 81 level 3 keys + previous levels
const ADJECTIVES = ["cyberpunk", "vintage", "abstract"];
const SUBJECTS = ["cat", "robot", "cake"];
const POSES = ["pose_t", "pose_dance", "pose_sit"];
const STYLES = ["pixel", "oil", "photo"];

const registry: Record<string, string> = {};

// Level 1: 9 images
ADJECTIVES.forEach(adj => {
    SUBJECTS.forEach(sub => {
        registry[`${adj}-${sub}`] = `./assets/${adj}-${sub}.png`;
    });
});

// Level 2: 27 images
ADJECTIVES.forEach(adj => {
    SUBJECTS.forEach(sub => {
        POSES.forEach(pose => {
            registry[`${adj}-${sub}-${pose}`] = `./assets/${adj}-${sub}-${pose}.png`;
        });
    });
});

// Level 3: 81 images
ADJECTIVES.forEach(adj => {
    SUBJECTS.forEach(sub => {
        POSES.forEach(pose => {
            STYLES.forEach(style => {
                registry[`${adj}-${sub}-${pose}-${style}`] = `./assets/${adj}-${sub}-${pose}-${style}.png`;
            });
        });
    });
});

export const GENERATED_IMAGES = registry;
