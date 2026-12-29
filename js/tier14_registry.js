/**
 * Canonical Tier-14 Celestial Zenith Registry (Acts XLVI-LX · Realms 451-600 · Points 45,001-60,000).
 * Unified seamlessly with Tier 9-12 (Realms 101-450) for complete 600-Realm (60,000-point) Omniverse navigation.
 */
import { ALL_450_ACTS, ALL_450_REALMS, TIER12_REALMS, jumpToTier12Realm } from './tier12_registry.js';

export const TIER14_ACTS = [
  { act: 46, roman: 'XLVI', title: "Robotics Kinematics, Inverse Dynamics & SLAM Autonomy", realms: [451, 460], tab: 'zenith_robotics_ca' },
  { act: 47, roman: 'XLVII', title: "Cellular Automata, Morphogenesis & Emergent Systems", realms: [461, 470], tab: 'zenith_robotics_ca' },
  { act: 48, roman: 'XLVIII', title: "Category Theory, Monads, Optics & Functional Type Engines", realms: [471, 480], tab: 'zenith_cat_compress' },
  { act: 49, roman: 'XLIX', title: "Compression Theory, Information Limits & Modern Codes", realms: [481, 490], tab: 'zenith_cat_compress' },
  { act: 50, roman: 'L', title: "General Relativity, Lensing & Computational Astrophysics", realms: [491, 500], tab: 'zenith_relativity_cv' },
  { act: 51, roman: 'LI', title: "Computer Vision, Computational Photography & Epipolar Geometry", realms: [501, 510], tab: 'zenith_relativity_cv' },
  { act: 52, roman: 'LII', title: "OS Kernel Internals, Virtual Memory & Container Scheduling", realms: [511, 520], tab: 'zenith_os_pqc' },
  { act: 53, roman: 'LIII', title: "Number Theory, Lattices & Post-Quantum Cryptography", realms: [521, 530], tab: 'zenith_os_pqc' },
  { act: 54, roman: 'LIV', title: "Statistical Mechanics, Phase Transitions & Renormalization", realms: [531, 540], tab: 'zenith_ising_games' },
  { act: 55, roman: 'LV', title: "Game Theory, Evolutionary Dynamics & Multi-Agent Equilibria", realms: [541, 550], tab: 'zenith_ising_games' },
  { act: 56, roman: 'LVI', title: "Compute Shaders, Isosurfaces & Procedural Worlds", realms: [551, 560], tab: 'zenith_shaders_arch_neuro' },
  { act: 57, roman: 'LVII', title: "Parametric CAD, Origami Kinematics & Structural Shells", realms: [561, 570], tab: 'zenith_shaders_arch_neuro' },
  { act: 58, roman: 'LVIII', title: "Cognitive Psychophysics & Neuro-Sensory Labs", realms: [571, 580], tab: 'zenith_shaders_arch_neuro' },
  { act: 59, roman: 'LIX', title: "Meta-Compilers, Unified DSL Notebook & 600-Realm DAG", realms: [581, 590], tab: 'zenith_meta_60k' },
  { act: 60, roman: 'LX', title: "Tier-14 Celestial Zenith & 60,000-Point Omni-Convergence", realms: [591, 600], tab: 'zenith_60k_crown' }
];

const RAW_TIER14_DEFS = [
  [451, "6-DOF Manipulator FABRIK Inverse Kinematics & Singularity Bounds", 'zenith_robotics_ca', "Robotics", 46],
  [452, "Extended Kalman Filter EKF-SLAM Loop Closure & Landmark Covariance", 'zenith_robotics_ca', "Robotics", 46],
  [453, "Asymptotically Optimal RRT* Holonomic Motion Planner", 'zenith_robotics_ca', "Robotics", 46],
  [454, "Task-Space Impedance Control & Spring-Damper Compliance", 'zenith_robotics_ca', "Robotics", 46],
  [455, "Reynolds Boids Swarm Cohesion, Separation & Alignment", 'zenith_robotics_ca', "Robotics", 46],
  [456, "Bipedal Zero-Moment Point (ZMP) LIPM Walking Gait", 'zenith_robotics_ca', "Robotics", 46],
  [457, "3D Probabilistic OctoMap Occupancy Raycasting", 'zenith_robotics_ca', "Robotics", 46],
  [458, "Point-to-Plane Iterative Closest Point (ICP) LiDAR Registration", 'zenith_robotics_ca', "Robotics", 46],
  [459, "Minimum-Jerk Quintic Spline Trajectory Optimizer", 'zenith_robotics_ca', "Robotics", 46],
  [460, "Pure-Pursuit & Stanley Geometric Autonomous Steering", 'zenith_robotics_ca', "Robotics", 46],
  [461, "Gray-Scott Reaction-Diffusion Turing Morphogenesis (f, k)", 'zenith_robotics_ca', "Emergence", 47],
  [462, "Continuous Space-Time Lenia Artificial Life Glider Kernel", 'zenith_robotics_ca', "Emergence", 47],
  [463, "Langton Self-Reproducing Loop & Wireworld Logic", 'zenith_robotics_ca', "Emergence", 47],
  [464, "Belousov-Zhabotinsky Spiral Wave Chemical Oscillator", 'zenith_robotics_ca', "Emergence", 47],
  [465, "Vicsek Active-Matter Orientational Phase Alignment", 'zenith_robotics_ca', "Emergence", 47],
  [466, "Bak-Tang-Wiesenfeld Abelian Sandpile Self-Organized Criticality", 'zenith_robotics_ca', "Emergence", 47],
  [467, "Schelling Bounded-Neighborhood Segregation Lattice", 'zenith_robotics_ca', "Emergence", 47],
  [468, "Iterated Prisoner Dilemma Axelrod Evolution Tournament", 'zenith_robotics_ca', "Emergence", 47],
  [469, "Autocatalytic Artificial Chemistry Reaction Graph", 'zenith_robotics_ca', "Emergence", 47],
  [470, "Kuramoto Coupled Oscillator Phase Synchronization Order R(t)", 'zenith_robotics_ca', "Emergence", 47],
  [471, "Functor Identity & Composition Law Automated Property Checker", 'zenith_cat_compress', "Category", 48],
  [472, "Profunctor Lens & Prism Compositional Immutable State Optics", 'zenith_cat_compress', "Category", 48],
  [473, "Free Monad & Algebraic Effect Handler Interpreter", 'zenith_cat_compress', "Category", 48],
  [474, "Recursion Schemes Catamorphism, Anamorphism & Hylomorphism", 'zenith_cat_compress', "Category", 48],
  [475, "Yoneda Lemma Universal Isomorphism Equivalence Tester", 'zenith_cat_compress', "Category", 48],
  [476, "String Diagram Monoidal Bicategory Tensor Composer", 'zenith_cat_compress', "Category", 48],
  [477, "Huet Type Zipper & One-Hole Context Derivative", 'zenith_cat_compress', "Category", 48],
  [478, "SKI / BCKW Linear Combinator Bracket Abstraction Reducer", 'zenith_cat_compress', "Category", 48],
  [479, "Bidirectional Invertible Parser-Printer Combinator", 'zenith_cat_compress', "Category", 48],
  [480, "Curry-Howard Type-Level Peano Induction Proof Verifier", 'zenith_cat_compress', "Category", 48],
  [481, "Asymmetric Numeral Systems (rANS / tANS) Entropy Coder", 'zenith_cat_compress', "Compression", 49],
  [482, "Burrows-Wheeler Transform (BWT) + Move-To-Front Pipeline", 'zenith_cat_compress', "Compression", 49],
  [483, "LZ77 Sliding-Window Match Tuple (Distance, Length) Compressor", 'zenith_cat_compress', "Compression", 49],
  [484, "Arithmetic Coding Sub-Interval Rational Precision Encoder", 'zenith_cat_compress', "Compression", 49],
  [485, "Canonical Adaptive Huffman Prefix-Free Codebook Tree", 'zenith_cat_compress', "Compression", 49],
  [486, "Arikan Polar Codes Channel Polarization & Successive Cancellation", 'zenith_cat_compress', "Compression", 49],
  [487, "Fountain LT / Raptor Degree-Distribution Erasure Decoder", 'zenith_cat_compress', "Compression", 49],
  [488, "Shannon Empirical Order-1 Entropy & Lempel-Ziv Complexity", 'zenith_cat_compress', "Compression", 49],
  [489, "Saliency Gradient Seam-Carving Content-Aware Image Shrink", 'zenith_cat_compress', "Compression", 49],
  [490, "8x8 2D-DCT JPEG Luminance Quantization & Gibbs Ringing", 'zenith_cat_compress', "Compression", 49],
  [491, "Schwarzschild Null-Geodesic Light Bending & Photon Sphere (1.5 rs)", 'zenith_relativity_cv', "Relativity", 50],
  [492, "Relativistic Accretion Disk Doppler Beaming & Redshift Image", 'zenith_relativity_cv', "Relativity", 50],
  [493, "Tolman-Oppenheimer-Volkoff (TOV) Neutron Star Mass-Radius EOS", 'zenith_relativity_cv', "Relativity", 50],
  [494, "Kerr Black Hole Ergosphere & Frame-Dragging Precession", 'zenith_relativity_cv', "Relativity", 50],
  [495, "Barnes-Hut O(N log N) Quadtree / Octree Galaxy Tidal Merger", 'zenith_relativity_cv', "Relativity", 50],
  [496, "Radio Pulsar Dispersion Measure Cold-Plasma De-Dispersion", 'zenith_relativity_cv', "Relativity", 50],
  [497, "Binary Inspiral Gravitational-Wave Strain Chirp Spectrogram", 'zenith_relativity_cv', "Relativity", 50],
  [498, "Lane-Emden Polytropic Stellar Hydrostatic Equilibrium Solver", 'zenith_relativity_cv', "Relativity", 50],
  [499, "Friedmann-Lemaitre-Robertson-Walker (FLRW) Cosmic Expansion", 'zenith_relativity_cv', "Relativity", 50],
  [500, "Exoplanet Radial Velocity Keplerian Orbit & Transit Curve Fit", 'zenith_relativity_cv', "Relativity", 50],
  [501, "Normalized 8-Point Epipolar Fundamental Matrix & Sampson Error", 'zenith_relativity_cv', "Vision", 51],
  [502, "Lucas-Kanade Pyramidal Sparse Optical Flow Tracker", 'zenith_relativity_cv', "Vision", 51],
  [503, "Dynamic Programming Seam-Carving Forward Energy Matrix", 'zenith_relativity_cv', "Vision", 51],
  [504, "Edge-Preserving Bilateral & Guided Filter Tone Mapping", 'zenith_relativity_cv', "Vision", 51],
  [505, "Semi-Global Stereo Matching (SGM) Disparity Depth Map", 'zenith_relativity_cv', "Vision", 51],
  [506, "RANSAC Homography Projection & Panorama Inlier Consensus", 'zenith_relativity_cv', "Vision", 51],
  [507, "Poisson Gradient-Domain Seamless Image Blending Solver", 'zenith_relativity_cv', "Vision", 51],
  [508, "Light-Field Synthetic Aperture Bokeh & Depth Refocusing", 'zenith_relativity_cv', "Vision", 51],
  [509, "Harris Corner Tensor Response & Non-Max Suppression", 'zenith_relativity_cv', "Vision", 51],
  [510, "Lambertian Photometric Stereo Surface Normal Integrator", 'zenith_relativity_cv', "Vision", 51],
  [511, "4-Level x86_64 Page-Table MMU Walk (PGD/PUD/PMD/PTE) & TLB", 'zenith_os_pqc', "OS Kernel", 52],
  [512, "Linux Buddy System & SLUB Object Cache Fragmentation Lab", 'zenith_os_pqc', "OS Kernel", 52],
  [513, "Completely Fair Scheduler (CFS) Red-Black Tree vruntime Balance", 'zenith_os_pqc', "OS Kernel", 52],
  [514, "Copy-on-Write (CoW) fork() Page Fault & Anonymous Dirty Accounting", 'zenith_os_pqc', "OS Kernel", 52],
  [515, "Linux epoll Edge-Triggered vs Level-Triggered Readiness Queue", 'zenith_os_pqc', "OS Kernel", 52],
  [516, "cgroup v2 CPU Bandwidth Throttling & OOM-Score Kill Ordering", 'zenith_os_pqc', "OS Kernel", 52],
  [517, "ext4 Extent B-Tree & JBD2 Write-Ahead Journal Commit", 'zenith_os_pqc', "OS Kernel", 52],
  [518, "ARC vs LIRS vs S3-FIFO Scan-Resistant Page Eviction Arena", 'zenith_os_pqc', "OS Kernel", 52],
  [519, "eBPF XDP Verifier Bounded-Loop Abstract Interpreter", 'zenith_os_pqc', "OS Kernel", 52],
  [520, "Cache-Timing Speculative Side-Channel Flush+Reload Signal", 'zenith_os_pqc', "OS Kernel", 52],
  [521, "ML-KEM (Kyber) Module-LWE Polynomial Ring Noise Margin", 'zenith_os_pqc', "Post-Quantum", 53],
  [522, "LLL Lattice Basis Reduction & Babai Nearest-Plane CVP Solver", 'zenith_os_pqc', "Post-Quantum", 53],
  [523, "Deterministic Miller-Rabin Witness Primality Prover (64-bit)", 'zenith_os_pqc', "Post-Quantum", 53],
  [524, "Pollard Rho Floyd Cycle Discrete Logarithm & Integer Factoring", 'zenith_os_pqc', "Post-Quantum", 53],
  [525, "Quadratic Sieve Smooth Factor-Base GF(2) Linear Congruence", 'zenith_os_pqc', "Post-Quantum", 53],
  [526, "Continued Fraction Chakravala Solver for Pell Equations", 'zenith_os_pqc', "Post-Quantum", 53],
  [527, "Tonelli-Shanks Quadratic Residue Modular Square Root", 'zenith_os_pqc', "Post-Quantum", 53],
  [528, "Ulam & Eisenstein Prime Helical Pattern Density Analyzer", 'zenith_os_pqc', "Post-Quantum", 53],
  [529, "Garner Chinese Remainder Theorem (CRT) Fast Reconstructor", 'zenith_os_pqc', "Post-Quantum", 53],
  [530, "SPHINCS+ Stateless Hash-Based WOTS+ & Hypertree Signer", 'zenith_os_pqc', "Post-Quantum", 53],
  [531, "2D Ising Spin Lattice Metropolis vs Wolff Cluster (Tc = 2.269)", 'zenith_ising_games', "StatMech", 54],
  [532, "q-State Potts First vs Second Order Criticality Detector", 'zenith_ising_games', "StatMech", 54],
  [533, "Site & Bond Percolation Newman-Ziff Spanning Cluster Threshold", 'zenith_ising_games', "StatMech", 54],
  [534, "2D XY Model Berezinskii-Kosterlitz-Thouless Vortex Unbinding", 'zenith_ising_games', "StatMech", 54],
  [535, "Edwards-Anderson Spin-Glass Frustrated Plaquette Plaquettes", 'zenith_ising_games', "StatMech", 54],
  [536, "1D Fokker-Planck Double-Well Kramers Escape Rate Solver", 'zenith_ising_games', "StatMech", 54],
  [537, "Linear-Response Onsager Reciprocal Transport Symmetry", 'zenith_ising_games', "StatMech", 54],
  [538, "Jarzynski Free-Energy Equality Out-of-Equilibrium Work", 'zenith_ising_games', "StatMech", 54],
  [539, "Kadanoff Block-Spin Renormalization Group Flow Fixed Points", 'zenith_ising_games', "StatMech", 54],
  [540, "Boltzmann H-Theorem Coarse-Grained Entropy Convergence", 'zenith_ising_games', "StatMech", 54],
  [541, "Replicator-Mutator Rock-Paper-Scissors Simplex Orbit Attractor", 'zenith_ising_games', "GameTheory", 55],
  [542, "Colonel Blotto Continuous-Strategy Budget Mixed Nash Solver", 'zenith_ising_games', "GameTheory", 55],
  [543, "Stackelberg Leader-Follower Subgame Perfect Equilibrium", 'zenith_ising_games', "GameTheory", 55],
  [544, "Shapley-Shubik & Banzhaf Weighted Voting Coalition Power", 'zenith_ising_games', "GameTheory", 55],
  [545, "Mean-Field Games Crowd Congestion Fokker-Planck Coupling", 'zenith_ising_games', "GameTheory", 55],
  [546, "Isaacs Homicidal Chauffeur Pursuit-Evasion Reachability", 'zenith_ising_games', "GameTheory", 55],
  [547, "Noise-Resilient Iterated Prisoner Tit-For-Tat Forgiveness", 'zenith_ising_games', "GameTheory", 55],
  [548, "Linear-Program Correlated Equilibrium Joint Strategy polytope", 'zenith_ising_games', "GameTheory", 55],
  [549, "Uniform-Price vs Pay-As-Bid Multi-Unit Treasury Auction", 'zenith_ising_games', "GameTheory", 55],
  [550, "Maynard Smith Hawk-Dove Evolutionary Stable Strategy (ESS)", 'zenith_ising_games', "GameTheory", 55],
  [551, "Compute Dispatch Workgroup Tile Occupancy & Shared Memory Bank", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [552, "WGSL Static Uniformity & Out-of-Bounds Barrier Linter", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [553, "Marching Cubes 256-Case Lookup Isosurface Triangulator", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [554, "Divergence-Free 3D Curl-Noise Particle Advection Streamlines", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [555, "Worley Cellular Voronoi Sub-Surface Water Caustics", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [556, "Order-2 Spherical Harmonics L2 Diffuse Irradiance Probe", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [557, "Spatiotemporal Variance-Guided Filtering (SVGF) Ray Denoiser", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [558, "Screen-Space Cone-Traced SDF Ambient Occlusion", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [559, "Cascaded Shadow Map Logarithmic-Linear Frustum Split", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [560, "Virtual Texture Sparse Mipmap Feedback Page Table", 'zenith_shaders_arch_neuro', "GPU Worlds", 56],
  [561, "Non-Uniform Rational B-Spline (NURBS) Cox-de Boor Evaluator", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [562, "Triply Periodic Minimal Surface (Gyroid / Schwarz-P) Slice", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [563, "Miura-Ori Negative Poisson Ratio Rigid Origami Fold Matrix", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [564, "Snelson Tensegrity Equilibrium Prestressed Cable Network", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [565, "Vogel Golden-Angle (137.508 deg) Phyllotaxis Botanical Packing", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [566, "Theo Jansen Strandbeest Chebyshev 11-Bar Linkage Kinematics", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [567, "Islamic Girih Strapwork Decagonal Quasicrystal Subdivision", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [568, "Geodesic Frequency-N Polyhedral Dome Strut Length Schedule", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [569, "Helical Parametric Staircase & Schroeder Quadratic Diffuser", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [570, "Euler-Bernoulli Cantilever Beam FEM Stiffness Matrix Solver", 'zenith_shaders_arch_neuro', "ParametricCAD", 57],
  [571, "Opt-In Shepard-Risset Infinite-Rising Pitch Illusion (Zero Autoplay)", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [572, "Tritone Paradox Spectral Envelope Ambiguity Calibrator", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [573, "Kanizsa Subjective Contour & Mach-Band Lateral Inhibition", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [574, "Ratcliff Drift-Diffusion Model (DDM) Choice RT Distribution", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [575, "Rao-Ballard Predictive Coding Hierarchical Error Network", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [576, "Interactive Fitts Law Target Throughput (Bits/Sec) Tester", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [577, "Stroop Color-Word Conflict Interference Latency Profiler", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [578, "Adaptive 2-Up 1-Down Weber Contrast JND Threshold Staircase", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [579, "Saccadic Scanpath & Itti-Koch Visual Saliency Map", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [580, "Borbely Two-Process Circadian & Homeostatic Alertness", 'zenith_shaders_arch_neuro', "Psychophysics", 58],
  [581, "Unified SQL + Vector Chart + Procedural Canvas Live Notebook", 'zenith_meta_60k', "MetaSystems", 59],
  [582, "Deterministic Cross-Engine 60-Act Benchmark Harness", 'zenith_meta_60k', "MetaSystems", 59],
  [583, "Interactive 600-Realm Dependency DAG Topology Graph", 'zenith_meta_60k', "MetaSystems", 59],
  [584, "Bit-Packed URL Session State Snapshot & Instant Replay", 'zenith_meta_60k', "MetaSystems", 59],
  [585, "Automated EN / HI / BN Technical Glossary Alignment Tool", 'zenith_meta_60k', "MetaSystems", 59],
  [586, "Zero-Mouse Vim Ex-Command Macro Recorder & Replayer", 'zenith_meta_60k', "MetaSystems", 59],
  [587, "OKLCH / Swiss Print CSS Custom-Property Token Exporter", 'zenith_meta_60k', "MetaSystems", 59],
  [588, "Automated WAI-ARIA Accessibility & Heading Hierarchy Tree", 'zenith_meta_60k', "MetaSystems", 59],
  [589, "SharedArrayBuffer / Worker Pool Heap Pressure Watchdog", 'zenith_meta_60k', "MetaSystems", 59],
  [590, "Observatory 60K Sovereign Diff & Integrity Verifier", 'zenith_meta_60k', "MetaSystems", 59],
  [591, "Complete 600-Realm Spatial Constellation Atlas Explorer", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [592, "Sub-Second 60-Act Self-Verifying Property & Bounds Suite", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [593, "Twin-Universe Context Bridge to Sovereign Atelier 2.0 (40K)", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [594, "64-Repo Live GitHub, Tableau Public & Streamlit Proof Matrix", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [595, "Service-Worker Incremental Precache Compactor & Parity Lock", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [596, "Print-Ready 60,000-Point Monograph & LaTeX Outline Press", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [597, "Zero-PII, Strict CSP & Zero-Autoplay Continuous Sentinel", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [598, "Cross-Act Educational Curriculum & Certification Mapper", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [599, "Legacy-Safe Fallback Graceful Degradation Verifier", 'zenith_60k_crown', "Tier-14 Zenith", 60],
  [600, "The 60,000-Point Tier-14 Celestial Zenith Singularity Crown", 'zenith_60k_crown', "Tier-14 Zenith", 60]
];

export const TIER14_REALMS = RAW_TIER14_DEFS.map(([id, title, tab, track, actNum]) => ({
  id,
  title,
  tab,
  track,
  pointStart: (id - 1) * 100 + 1,
  pointEnd: id * 100,
  actRoman: TIER14_ACTS.find((a) => a.act === actNum)?.roman || 'LX'
}));

export const ALL_600_ACTS = [...ALL_450_ACTS, ...TIER14_ACTS];
export const ALL_600_REALMS = [...ALL_450_REALMS, ...TIER14_REALMS];

export const TIER14_JOURNEYS = {
  robotics_cosmos: {
    name: 'Robotics, Ising & Relativity',
    realms: [451, 452, 461, 462, 491, 495, 531, 533, 565, 570]
  },
  compilers_crypto: {
    name: 'Compression, OS & Post-Quantum',
    realms: [471, 472, 481, 482, 483, 511, 513, 521, 522, 523]
  },
  games_neuro: {
    name: 'Game Theory, NURBS & Psychophysics',
    realms: [541, 544, 549, 553, 561, 563, 571, 574, 576, 581]
  },
  zenith_60k: {
    name: 'Tier-14 60K Zenith Convergence',
    realms: [591, 592, 593, 594, 596, 597, 598, 599, 600]
  }
};

export function getTier14RealmMeta(realmId) {
  const num = Number(realmId);
  return TIER14_REALMS.find((r) => r.id === num) || ALL_450_REALMS.find((r) => r.id === num) || null;
}

export function jumpToTier14Realm(realmId) {
  const num = Number(realmId);
  if (num <= 450) return jumpToTier12Realm(num);
  const meta = getTier14RealmMeta(num);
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
