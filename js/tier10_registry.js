/**
 * Canonical 250-Realm Registry & 15-Act Empyrean Tier 9-10 Manifest (Realms 101-250).
 * Keeps zero hardcoded drift between Navigation, Command Palette, Vim `:realm`,
 * Director's Cut Tour, Integrity Compiler, and the Realm 250 Crown Astrolabe.
 */

export const TIER10_ACTS = [
  { roman: 'XI', id: 'act11', range: '10001–11000', realms: [101, 110], title: 'Celestial Geometry, Cosmic Phenomena & Optical Illusions', tab: 'cosmos_empyrean', track: 'Physics' },
  { roman: 'XII', id: 'act12', range: '11001–12000', realms: [111, 120], title: 'Real-Time Physics Engines, Fluid Dynamics & Acoustic Labs', tab: 'fluids_optics', track: 'Physics' },
  { roman: 'XIII', id: 'act13', range: '12001–13000', realms: [121, 130], title: 'Frontier AI, Mechanistic Interpretability & Scientific ML', tab: 'frontier_ai', track: 'AI/ML' },
  { roman: 'XIV', id: 'act14', range: '13001–14000', realms: [131, 140], title: 'Econometrics, Game Theory, Quantitative Finance & Decision Science', tab: 'quant_econ', track: 'Analytics' },
  { roman: 'XV', id: 'act15', range: '14001–15000', realms: [141, 150], title: 'Distributed Systems Internals, Database Kernels & Compiler Craft', tab: 'kernel_internals', track: 'Systems' },
  { roman: 'XVI', id: 'act16', range: '15001–16000', realms: [151, 160], title: 'Computational Biology, Clinical Trials, Climate & Geo Twins', tab: 'bio_climate', track: 'Analytics' },
  { roman: 'XVII', id: 'act17', range: '16001–17000', realms: [161, 170], title: 'Playful Gamification, StoryWorlds & Creative Data Instruments', tab: 'creative_worlds', track: 'Design' },
  { roman: 'XVIII', id: 'act18', range: '17001–18000', realms: [171, 180], title: 'Privacy Cryptography, Zero-Knowledge & Adversarial Defense', tab: 'crypto_zkp', track: 'Security' },
  { roman: 'XIX', id: 'act19', range: '18001–19000', realms: [181, 190], title: 'Ultra-Craft Design Systems, Motion Choreography & Audio Architecture', tab: 'craft_audio', track: 'Design' },
  { roman: 'XX', id: 'act20', range: '19001–20000', realms: [191, 200], title: 'Autonomous Infrastructure, Telemetry OS & 20K Foundation', tab: 'infra_sql_roi', track: 'Systems' },
  { roman: 'XXI', id: 'act21', range: '20001–21000', realms: [201, 210], title: 'Tier-9 Neural Rendering, Acoustic Holography & Hyper-Spatial Art', tab: 'neural_holography', track: 'Physics' },
  { roman: 'XXII', id: 'act22', range: '21001–22000', realms: [211, 220], title: 'Tier-9/10 Neuro-Symbolic Reasoning, Multi-Agent & Causal Frontier', tab: 'causal_frontier', track: 'AI/ML' },
  { roman: 'XXIII', id: 'act23', range: '22001–23000', realms: [221, 230], title: 'Tier-10 Hyper-Scale Distributed Fabrics, Wasm & Browser OS Kernel', tab: 'distributed_os', track: 'Systems' },
  { roman: 'XXIV', id: 'act24', range: '23001–24000', realms: [231, 240], title: 'Tier-10 Living Exhibition Experiences & Domain Digital Twins', tab: 'living_twins', track: 'Analytics' },
  { roman: 'XXV', id: 'act25', range: '24001–25000', realms: [241, 250], title: 'Tier-10 Sovereign Verification, Infinite Craft & The 25,000-Point Crown', tab: 'crown_apex', track: 'Design' }
];

// Exact 150 Realm entries (101-250) matching OBSERVATORY_25000_TIER10_EMPYREAN.md 1:1
const RAW_REALM_DEFS = [
  [101, 'Kerr Black Hole Gravitational Lensing & Accretion Disk', 'cosmos_empyrean', 'Physics'],
  [102, 'Optical Caustics, Prism Dispersion & Wave Interference', 'cosmos_empyrean', 'Physics'],
  [103, 'Miura-Ori Origami & Kirigami Lattice Deployment', 'cosmos_empyrean', 'Physics'],
  [104, 'Magnetic Ferrofluid Spike Peaks & Field Dipole', 'cosmos_empyrean', 'Physics'],
  [105, 'Abyssal Bioluminescent Particle Ecosystem', 'cosmos_empyrean', 'Physics'],
  [106, 'Gray-Scott Reaction-Diffusion Morphogenesis', 'cosmos_empyrean', 'Physics'],
  [107, 'Escher Poincaré Hyperbolic Disk Tessellation', 'cosmos_empyrean', 'Physics'],
  [108, 'Clockwork Brass Astrolabe & Planetary Epicycles', 'cosmos_empyrean', 'Physics'],
  [109, 'Aeolian Sand Dune Barchan Ripple Transport', 'cosmos_empyrean', 'Physics'],
  [110, 'Crystal Snowflake Dendrite Lattice Growth', 'cosmos_empyrean', 'Physics'],
  [111, 'Navier-Stokes 2D Fluid Vorticity & Curl Solver', 'fluids_optics', 'Physics'],
  [112, 'Shallow-Water Coastal Wave Heightfield Simulation', 'fluids_optics', 'Physics'],
  [113, 'Lattice Boltzmann Airfoil Von Kármán Vortex Street', 'fluids_optics', 'Physics'],
  [114, 'Chladni Acoustic Plate Nodal Eigenmode Patterns', 'fluids_optics', 'Physics'],
  [115, 'Granular Hourglass DEM Sand Avalanche Simulator', 'fluids_optics', 'Physics'],
  [116, 'Harmonograph & Chaotic Double-Pendulum Lyapunov Orbit', 'fluids_optics', 'Physics'],
  [117, 'Ray-Optics Bench: Snell Lenses, Mirrors & Dispersion', 'fluids_optics', 'Physics'],
  [118, 'Rigid-Body SAT Polygon Collision & Shatter', 'fluids_optics', 'Physics'],
  [119, 'Lorentz Cyclotron Charged Particle Magnetic Spiral', 'fluids_optics', 'Physics'],
  [120, 'Karplus-Strong Plucked String Acoustic Waveguide', 'fluids_optics', 'Physics'],
  [121, 'Sparse Autoencoder (SAE) Monosemanticity Feature Probe', 'frontier_ai', 'AI/ML'],
  [122, 'Kolmogorov-Arnold Networks (KAN) B-Spline Learnable Edges', 'frontier_ai', 'AI/ML'],
  [123, 'Neural ODE Continuous Vector Field Flow Visualizer', 'frontier_ai', 'AI/ML'],
  [124, 'Mamba State-Space Model (SSM) vs Quadratic Attention', 'frontier_ai', 'AI/ML'],
  [125, 'Sparse Mixture-of-Experts (MoE) Gating Router Load Lab', 'frontier_ai', 'AI/ML'],
  [126, 'Poincaré Ball Hyperbolic Hierarchical Tree Embedding', 'frontier_ai', 'AI/ML'],
  [127, 'NEAT Neuroevolution Topology & Speciation Arena', 'frontier_ai', 'AI/ML'],
  [128, 'Topological Data Analysis (TDA) Persistent Homology Barcode', 'frontier_ai', 'AI/ML'],
  [129, 'Sinkhorn Entropic Optimal Transport Distribution Flow', 'frontier_ai', 'AI/ML'],
  [130, 'Physics-Informed Neural Net (PINN) Residual Loss Studio', 'frontier_ai', 'AI/ML'],
  [131, 'Nash Equilibrium, Braess Paradox & Evolutionary Replicator', 'quant_econ', 'Analytics'],
  [132, 'VCG Truthful vs Generalized Second-Price Ad Auction', 'quant_econ', 'Analytics'],
  [133, 'Schelling Segregation & Lorenz Gini Emergence Model', 'quant_econ', 'Analytics'],
  [134, 'SABR & Heston Stochastic Volatility Smile Surface', 'quant_econ', 'Analytics'],
  [135, 'Dynamic Kelly Criterion & Gambler Ruin Trajectory', 'quant_econ', 'Analytics'],
  [136, 'VAR Granger Causality & Impulse Response Matrix', 'quant_econ', 'Analytics'],
  [137, 'Clayton vs Gaussian Copula Tail Dependence Contagion', 'quant_econ', 'Analytics'],
  [138, 'Gale-Shapley Stable Matching & Market Clearing Solver', 'quant_econ', 'Analytics'],
  [139, 'Airline EMSR-b Yield Management & Overbooking Engine', 'quant_econ', 'Analytics'],
  [140, 'CausalImpact Synthetic Control Counterfactual Studio', 'quant_econ', 'Analytics'],
  [141, 'System-R Selinger Join Order Query Optimizer DP', 'kernel_internals', 'Systems'],
  [142, 'MVCC Snapshot Isolation vs Serializable SSI Write-Skew', 'kernel_internals', 'Systems'],
  [143, 'Lock-Free CAS Atomics & ABA Hazard Pointer Guard', 'kernel_internals', 'Systems'],
  [144, 'Tri-Color Mark-Sweep & Generational GC Anatomy', 'kernel_internals', 'Systems'],
  [145, 'Pratt Recursive-Descent AST & SSA Bytecode Register VM', 'kernel_internals', 'Systems'],
  [146, 'Consistent Hash Ring With Bounded-Load Virtual Nodes', 'kernel_internals', 'Systems'],
  [147, 'ARIES Write-Ahead Log (WAL) Steal/No-Force Crash Recovery', 'kernel_internals', 'Systems'],
  [148, 'HyperLogLog, Count-Min Sketch & Cuckoo Probabilistic Filters', 'kernel_internals', 'Systems'],
  [149, 'TCP CUBIC vs BBR Bottleneck Bandwidth Congestion Control', 'kernel_internals', 'Systems'],
  [150, 'CPU L1 Cache N-Way Set-Associativity & Thrash Matrix', 'kernel_internals', 'Systems'],
  [151, 'Needleman-Wunsch / Smith-Waterman Genomic DP Alignment', 'bio_climate', 'Analytics'],
  [152, 'Stochastic SEIR Network Epidemiology & R0 Herd Immunity', 'bio_climate', 'Analytics'],
  [153, 'Pan-Tompkins ECG QRS Wave Peak & HRV DSP Filter', 'bio_climate', 'Analytics'],
  [154, 'DICOM-Style Radiomics Hounsfield Window & Edge Slicer', 'bio_climate', 'Analytics'],
  [155, 'Multi-Compartment Pharmacokinetic Drug Concentration Curve', 'bio_climate', 'Analytics'],
  [156, 'Simon Two-Stage & Bayesian CRM Clinical Trial Designs', 'bio_climate', 'Analytics'],
  [157, 'Lotka-Volterra Tipping-Point Ecological Hysteresis Loop', 'bio_climate', 'Analytics'],
  [158, '2D HP Lattice Protein Folding Energy Landscape Explorer', 'bio_climate', 'Analytics'],
  [159, 'Budyko-Sellers Ice-Albedo Feedback Climate EBM', 'bio_climate', 'Analytics'],
  [160, 'Urban Emergency P-Median Ambulance Dispatch Coverage', 'bio_climate', 'Analytics'],
  [161, 'Walkable 3D Architectural Gallery Wing Explorer', 'creative_worlds', 'Design'],
  [162, 'SQL Murder Mystery Forensic Crime Investigation Game', 'creative_worlds', 'Analytics'],
  [163, 'Interactive Career Time-Capsule Scroll Choreography', 'creative_worlds', 'Design'],
  [164, 'Visual Drag-Node ETL Transformation Pipeline Builder', 'creative_worlds', 'Analytics'],
  [165, 'Iridescent Holo-Foil Collector System Trading Cards', 'creative_worlds', 'Design'],
  [166, 'AI Prompt-to-SQL Ambiguity Resolution & Trap Duel', 'creative_worlds', 'Analytics'],
  [167, 'Astronomical Planisphere Sky Dome & Horizon Azimuth', 'creative_worlds', 'Physics'],
  [168, 'ECE Dual-Trace Digital Oscilloscope & SPI Logic Analyzer', 'creative_worlds', 'Physics'],
  [169, 'Kinetic Typographic Statement Film & Beat Sync', 'creative_worlds', 'Design'],
  [170, 'Self-Service Drag-Drop BI Pivot & KPI Card Sandbox', 'creative_worlds', 'Analytics'],
  [171, 'Elliptic Curve Cryptography (ECC) Point Addition & ECDH', 'crypto_zkp', 'Security'],
  [172, 'Shamir Secret Sharing Lagrange Polynomial Threshold Vault', 'crypto_zkp', 'Security'],
  [173, 'Paillier Additive Homomorphic Encrypted Tally Compute', 'crypto_zkp', 'Security'],
  [174, 'Zero-Knowledge Graph 3-Coloring & Schnorr Sigma Proof', 'crypto_zkp', 'Security'],
  [175, 'Adversarial FGSM & PGD Gradient Evasion Perturbation', 'crypto_zkp', 'Security'],
  [176, 'Post-Quantum Learning With Errors (LWE) Lattice CVP Lab', 'crypto_zkp', 'Security'],
  [177, 'Data Poisoning Attack vs Huber / Trimmed-Mean Robust Fit', 'crypto_zkp', 'Security'],
  [178, 'Rényi Differential Privacy (RDP) Composition Accountant', 'crypto_zkp', 'Security'],
  [179, 'Membership Inference Shadow Audit & k-Anonymity / l-Diversity', 'crypto_zkp', 'Security'],
  [180, 'AppSec Red/Blue SQLi, XSS & CSV Formula Defense Sandbox', 'crypto_zkp', 'Security'],
  [181, 'Physical Spring-Damper Gesture Physics & Detent Solver', 'craft_audio', 'Design'],
  [182, 'Adaptive Swiss Newspaper Print-Edition Theme (Zurich 1962)', 'craft_audio', 'Design'],
  [183, 'Multi-Language Portfolio Switch (English / Hindi / Bengali)', 'craft_audio', 'Design'],
  [184, 'Generative WebAudio Euclidean Polyrhythm & FFT Waterfall', 'craft_audio', 'Design'],
  [185, 'Custom Context-Aware Desktop Pointer Cursor Studio', 'craft_audio', 'Design'],
  [186, 'Interactive Font-Specimen Foundry & Variable Axis Lab', 'craft_audio', 'Design'],
  [187, 'Procedural Botanical L-System & Voronoi Stained-Glass Theme', 'craft_audio', 'Design'],
  [188, 'Picture-in-Picture Floating Mini-Chart Pinning Dock', 'craft_audio', 'Design'],
  [189, 'Morphing Architectural SVG Icon Library & Micro-Foley', 'craft_audio', 'Design'],
  [190, 'Calm Long-Form Technical Essay Sanctuary Reader', 'craft_audio', 'Design'],
  [191, 'Memory Allocation Flamegraph & WeakRef GC Leak Detector', 'infra_sql_roi', 'Systems'],
  [192, 'WebGPU WGSL Compute Kernel Studio (Boids & Mandelbrot)', 'infra_sql_roi', 'Systems'],
  [193, 'Local-First Observable-Reactive SQL Notebook + DAG', 'infra_sql_roi', 'Analytics'],
  [194, 'Multi-Monitor Presentation Stage & Speaker Control Deck', 'infra_sql_roi', 'Design'],
  [195, 'Cloud Warehouse vs Serverless Edge Architecture Simulator', 'infra_sql_roi', 'Analytics'],
  [196, 'Interactive Career Impact ROI & Cost-Avoidance Monte Carlo', 'infra_sql_roi', 'Analytics'],
  [197, 'Automated Link Integrity & Zero-Drift Documentation Compiler', 'infra_sql_roi', 'Systems'],
  [198, 'Sovereign Workspace Time-Travel Snapshot Diff & Vault', 'infra_sql_roi', 'Systems'],
  [199, 'Adversarial Property-Based Chaos & Golden-Pixel Suite', 'infra_sql_roi', 'Systems'],
  [200, 'Celestial Sky Convergence Core (20,000-Point Foundation)', 'infra_sql_roi', 'Design'],
  [201, '3D Gaussian Splatting (3DGS) Depth-Sorted Bokeh Renderer', 'neural_holography', 'Physics'],
  [202, 'Temporal Reprojection Motion-Vector TAA & Halton Upscaler', 'neural_holography', 'Physics'],
  [203, 'Spectral Path-Traced Glass Caustics & Live BVH Tree', 'neural_holography', 'Physics'],
  [204, 'Smooth-Min (smin) SDF Cathedral Sculptor + .OBJ Export', 'neural_holography', 'Physics'],
  [205, 'Ultrasonic Phased-Array Acoustic Levitation & Gor’kov Field', 'neural_holography', 'Physics'],
  [206, 'Volumetric Aurora Magnetosphere Dipole & Boris Pusher', 'neural_holography', 'Physics'],
  [207, 'Iridescent Pearl Thin-Film Interference & Anisotropic PBR', 'neural_holography', 'Physics'],
  [208, 'Subsurface Translucent Jade & Warm Alabaster Scattering', 'neural_holography', 'Physics'],
  [209, 'Procedural Voronoi Crystal Geode Shatter & Time Rewind', 'neural_holography', 'Physics'],
  [210, 'Multi-Camera Cinematic Dolly-Zoom (Vertigo Effect) Twin', 'neural_holography', 'Physics'],
  [211, 'Pearl Do-Calculus DAG, Bayes-Ball & Graph Surgery Solver', 'causal_frontier', 'AI/ML'],
  [212, 'Double/Debiased ML (DML) Cross-Fitted Orthogonal Residualizer', 'causal_frontier', 'AI/ML'],
  [213, 'Counterfactual Explainable Recourse (DiCE) Actionability Lab', 'causal_frontier', 'AI/ML'],
  [214, 'Symbolic Regression Genetic Programming Pareto Law Finder', 'causal_frontier', 'AI/ML'],
  [215, 'Neuro-Symbolic Logic Tensor Network (LTN) Differentiable Rules', 'causal_frontier', 'AI/ML'],
  [216, 'Multi-Agent Ultimatum, Reputation & Shapley Core Simplex', 'causal_frontier', 'AI/ML'],
  [217, 'Compressive Sensing L1 Diamond (FISTA) & K-SVD Dictionary', 'causal_frontier', 'AI/ML'],
  [218, 'Manifold Learning Suite (UMAP / t-SNE / Isomap / Diffusion)', 'causal_frontier', 'AI/ML'],
  [219, 'Federated Differential Privacy (FedAvg/FedProx + SecAgg)', 'causal_frontier', 'AI/ML'],
  [220, 'Continual Learning Elastic Weight Consolidation (EWC Fisher)', 'causal_frontier', 'AI/ML'],
  [221, 'Vectorized SIMD Columnar Arrow Late-Materialization & Bloom Join', 'distributed_os', 'Systems'],
  [222, 'Zero-Copy OPFS Parquet Byte-Range Seek Stream Reader', 'distributed_os', 'Systems'],
  [223, 'Character-Level RGA CRDT Concurrent Offline Text Merge', 'distributed_os', 'Systems'],
  [224, 'Distributed Saga Orchestrator & Compensating Rollback Machine', 'distributed_os', 'Systems'],
  [225, 'Software Transactional Memory (TL2 Optimistic Validation)', 'distributed_os', 'Systems'],
  [226, 'Hybrid Logical Clock (HLC) & Spanner TrueTime Commit-Wait', 'distributed_os', 'Systems'],
  [227, 'eBPF / XDP Wire-Speed Filter Verifier VM & Ring Buffer', 'distributed_os', 'Systems'],
  [228, 'Custom WebAssembly Text (WAT -> Binary .wasm) Stack Debugger', 'distributed_os', 'Systems'],
  [229, 'Content-Addressed Merkle-DAG Action Cache (Bazel/Buck2)', 'distributed_os', 'Systems'],
  [230, 'Self-Healing Circuit Breaker & Little’s Law AIMD Concurrency', 'distributed_os', 'Systems'],
  [231, 'Procedural Architectural Blueprint Cathedral Of All 64 Systems', 'living_twins', 'Design'],
  [232, 'Interactive Data Engineering Time Machine (2018 -> 2026)', 'living_twins', 'Analytics'],
  [233, 'Multi-Touch / Spatial Gesture 3D Constellation Conductor', 'living_twins', 'Design'],
  [234, 'Holographic Data-Center Twin (Thermals, NVMe QD, PUE Carbon)', 'living_twins', 'Systems'],
  [235, 'Quantitative Macroeconomic Equilibrium (IS-LM / DSGE Taylor)', 'living_twins', 'Analytics'],
  [236, 'Algorithmic Fraud Community Ring (Louvain + Mule Cycles)', 'living_twins', 'Analytics'],
  [237, 'Clinical Genomics Survival KM & Benjamini-Hochberg Volcano', 'living_twins', 'Analytics'],
  [238, 'Min-Cost Max-Flow Humanitarian Supply Routing & Min-Cut', 'living_twins', 'Analytics'],
  [239, 'Procedural Physical Material Foley Synth (Glass/Timber/Stone)', 'craft_audio', 'Design'],
  [240, 'Cinematic Architect’s Director Cut Documentary Tour', 'living_twins', 'Design'],
  [241, 'Zero-Allocation Object Pool & Arena Allocator Profiler', 'crown_apex', 'Systems'],
  [242, 'Deterministic Record-and-Replay Bug Flight Recorder', 'crown_apex', 'Systems'],
  [243, 'Colorimetric Wide-Gamut OKLCH Display-P3 -> sRGB Mapping', 'crown_apex', 'Design'],
  [244, 'Optical Hinting, Hanging Punctuation & 8px Baseline Caliper', 'crown_apex', 'Design'],
  [245, 'Power-User Vim/Emacs Modal Navigation (:realm / f Hints)', 'crown_apex', 'Systems'],
  [246, 'Zero-Trust Cryptographic ECDSA + Pure-JS QR Recruiter Passport', 'crown_apex', 'Security'],
  [247, 'Sovereign Bundle Tree-Shaker & Hover-Intent Prefetch Predictor', 'crown_apex', 'Systems'],
  [248, 'Universal Tactile Assistive Suite (Braille / MathML / Haptics)', 'crown_apex', 'Design'],
  [249, 'Property-Based QuickCheck Shrinking & Golden-Pixel CI Suite', 'crown_apex', 'Systems'],
  [250, 'The Tier-10 Celestial Empyrean Apex — 25,000-Point Singularity', 'crown_apex', 'Design']
];

export const TIER10_REALMS = RAW_REALM_DEFS.map(([id, title, tab, track]) => ({
  id,
  title,
  tab,
  track,
  pointStart: (id - 1) * 100 + 1,
  pointEnd: id * 100,
  actRoman: TIER10_ACTS.find((a) => id >= a.realms[0] && id <= a.realms[1])?.roman || 'XXV'
}));

export const CURATED_JOURNEYS = {
  recruiter: {
    name: 'Recruiter 3-Minute Proof',
    realms: [193, 195, 196, 197, 231, 232, 246, 250]
  },
  causal: {
    name: 'Data Scientist & Causal ML',
    realms: [121, 140, 211, 212, 213, 214, 217, 218, 219, 237]
  },
  systems: {
    name: 'Systems, GPU & Browser Kernel',
    realms: [191, 192, 201, 203, 221, 222, 223, 226, 227, 228, 230, 241]
  },
  craft: {
    name: 'Design Craft & Exhibition',
    realms: [181, 182, 183, 184, 186, 187, 190, 204, 207, 239, 240, 243, 248]
  }
};

export function getRealmMeta(realmId) {
  const num = Number(realmId);
  return TIER10_REALMS.find((r) => r.id === num) || null;
}

/**
 * Jump cleanly to any Tier 9-10 Realm (101-250) inside the War-Room OS.
 */
export function jumpToTier10Realm(realmId) {
  const meta = getRealmMeta(realmId);
  if (!meta) return false;
  window.__OBS_ACTIVE_REALM = meta.id;
  document.getElementById('chapter-warroom')?.scrollIntoView({ behavior: 'smooth' });
  const tabBtn = document.querySelector(`.wr-tab[data-wr="${meta.tab}"]`);
  if (tabBtn) {
    tabBtn.classList.remove('wr-tab-hidden');
    tabBtn.click();
  }
  window.dispatchEvent(new CustomEvent('obs:select-realm', { detail: { realmId: meta.id, meta } }));
  return true;
}
