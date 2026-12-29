/**
 * Canonical Tier-16 Celestial Transcendence Registry (Acts LXI-C · Realms 601-1000 · Points 60,001-1,00,000).
 * Keeps initial boot O(1) lightweight; loads the 400-Realm shard lazily from ./data/observatory_100k_realms.json.
 */
import { ALL_600_ACTS, ALL_600_REALMS, jumpToTier14Realm } from './tier14_registry.js';

export const TIER16_ACTS = [
  { act: 61, roman: 'LXI', title: "Computational Fluid Dynamics & Lattice Boltzmann D2Q9", realms: [601, 610], tab: 'transcendence_physics_chem', track: "CFD" },
  { act: 62, roman: 'LXII', title: "Finite Element Structural Mechanics & Continuum Stress", realms: [611, 620], tab: 'transcendence_physics_chem', track: "FEM" },
  { act: 63, roman: 'LXIII', title: "Algorithmic Music, Tuning Lattices & Microtonal DSP", realms: [621, 630], tab: 'transcendence_physics_chem', track: "MusicDSP" },
  { act: 64, roman: 'LXIV', title: "Plasma Physics, Fusion Tokamak & Magnetohydrodynamics", realms: [631, 640], tab: 'transcendence_physics_chem', track: "Plasma" },
  { act: 65, roman: 'LXV', title: "Quantum Chemistry, Molecular Orbitals & DFT Foundations", realms: [641, 650], tab: 'transcendence_physics_chem', track: "QChem" },
  { act: 66, roman: 'LXVI', title: "Network Science, Spectral Graph Theory & Flows", realms: [651, 660], tab: 'transcendence_graphs_autodiff', track: "Networks" },
  { act: 67, roman: 'LXVII', title: "Procedural Terrain, Tectonic Uplift & Hydraulic Erosion", realms: [661, 670], tab: 'transcendence_graphs_autodiff', track: "Terrain" },
  { act: 68, roman: 'LXVIII', title: "Geometric Algebra (Clifford Cl(3,0)) & Spatial Rotors", realms: [671, 680], tab: 'transcendence_graphs_autodiff', track: "CliffordGA" },
  { act: 69, roman: 'LXIX', title: "Information Geometry, Fisher Metric & Manifold Learning", realms: [681, 690], tab: 'transcendence_graphs_autodiff', track: "InfoGeom" },
  { act: 70, roman: 'LXX', title: "Symbolic Computer Algebra & Reverse Autodiff Tapes", realms: [691, 700], tab: 'transcendence_graphs_autodiff', track: "CAS" },
  { act: 71, roman: 'LXXI', title: "Celestial Ephemeris, CR3BP & Spaceflight Guidance", realms: [701, 710], tab: 'transcendence_space_quic', track: "Spaceflight" },
  { act: 72, roman: 'LXXII', title: "Autonomous Vehicles, D* Lite & Multi-Robot Coordination", realms: [711, 720], tab: 'transcendence_space_quic', track: "Autonomy" },
  { act: 73, roman: 'LXXIII', title: "High-Frequency Concurrency & Lock-Free Data Structures", realms: [721, 730], tab: 'transcendence_space_quic', track: "LockFree" },
  { act: 74, roman: 'LXXIV', title: "Networking Protocols, QUIC Congestion & Routing Algebra", realms: [731, 740], tab: 'transcendence_space_quic', track: "Networking" },
  { act: 75, roman: 'LXXV', title: "Cryptanalysis, Constant-Time Code & Timing Side Channels", realms: [741, 750], tab: 'transcendence_space_quic', track: "Cryptanalysis" },
  { act: 76, roman: 'LXXVI', title: "Radiative Colorimetry & Spectral PBR Rendering", realms: [751, 760], tab: 'transcendence_optics_chaos', track: "SpectralPBR" },
  { act: 77, roman: 'LXXVII', title: "Computational Linguistics, CFG Parsing & Alignment", realms: [761, 770], tab: 'transcendence_optics_chaos', track: "CompLing" },
  { act: 78, roman: 'LXXVIII', title: "Stochastic Differential Equations & Path Integrals", realms: [771, 780], tab: 'transcendence_optics_chaos', track: "SDEs" },
  { act: 79, roman: 'LXXIX', title: "Control Engineering, Bode Margins & LQR Riccati", realms: [781, 790], tab: 'transcendence_optics_chaos', track: "ControlEng" },
  { act: 80, roman: 'LXXX', title: "Strange Attractors, Bifurcations & Complex Fractals", realms: [791, 800], tab: 'transcendence_optics_chaos', track: "Chaos" },
  { act: 81, roman: 'LXXXI', title: "Convex Optimization, Proximal ADMM & Conic IPM", realms: [801, 810], tab: 'transcendence_opt_quasicrystal', track: "ConvexOpt" },
  { act: 82, roman: 'LXXXII', title: "Analog & Digital Filter Design, Z-Plane & DSP", realms: [811, 820], tab: 'transcendence_opt_quasicrystal', track: "FilterDSP" },
  { act: 83, roman: 'LXXXIII', title: "Computational Number Geometry, Lattices & Fractals", realms: [821, 830], tab: 'transcendence_opt_quasicrystal', track: "NumGeom" },
  { act: 84, roman: 'LXXXIV', title: "Geochemical Cycles, Ecology & Tipping Points", realms: [831, 840], tab: 'transcendence_opt_quasicrystal', track: "GeoBio" },
  { act: 85, roman: 'LXXXV', title: "Spectral Collocation, Quadrature & Symplectic Flows", realms: [841, 850], tab: 'transcendence_opt_quasicrystal', track: "NumMethods" },
  { act: 86, roman: 'LXXXVI', title: "Data-Driven System Identification & Koopman Modes", realms: [851, 860], tab: 'transcendence_sindy_qec', track: "SINDy" },
  { act: 87, roman: 'LXXXVII', title: "Procedural Typography, Bezier Math & Rasterization", realms: [861, 870], tab: 'transcendence_sindy_qec', track: "Typography" },
  { act: 88, roman: 'LXXXVIII', title: "Spatial Audio, Room Acoustics & Ambisonics", realms: [871, 880], tab: 'transcendence_sindy_qec', track: "Ambisonics" },
  { act: 89, roman: 'LXXXIX', title: "HCI Undo Architectures, CRDTs & Collaborative Sync", realms: [881, 890], tab: 'transcendence_sindy_qec', track: "CollabHCI" },
  { act: 90, roman: 'XC', title: "Fault-Tolerant Quantum Codes & Magic-State Distillation", realms: [891, 900], tab: 'transcendence_sindy_qec', track: "QEC" },
  { act: 91, roman: 'XCI', title: "Biophysical Morphogenesis & Vascular Optimization", realms: [901, 910], tab: 'transcendence_bio_museum', track: "Biophysics" },
  { act: 92, roman: 'XCII', title: "Constraint Satisfaction, Exact Cover & Combinatorial Puzzles", realms: [911, 920], tab: 'transcendence_bio_museum', track: "Puzzles" },
  { act: 93, roman: 'XCIII', title: "Reliability Engineering, Hazard Physics & Survival", realms: [921, 930], tab: 'transcendence_bio_museum', track: "Reliability" },
  { act: 94, roman: 'XCIV', title: "Optical Caustics, Thin Lenses & Wavefront Interferometry", realms: [931, 940], tab: 'transcendence_bio_museum', track: "WaveOptics" },
  { act: 95, roman: 'XCV', title: "Interactive Science Exhibition & Mathematical Museum", realms: [941, 950], tab: 'transcendence_bio_museum', track: "Museum" },
  { act: 96, roman: 'XCVI', title: "100K Portfolio Telemetry, Frame Pacing & Memory Profiler", realms: [951, 960], tab: 'transcendence_100k_crown', track: "Telemetry100K" },
  { act: 97, roman: 'XCVII', title: "Multilingual Indic Typography & Accessible Parity", realms: [961, 970], tab: 'transcendence_100k_crown', track: "A11y100K" },
  { act: 98, roman: 'XCVIII', title: "Cryptographic Proof of Integrity & 67-Repo Sync", realms: [971, 980], tab: 'transcendence_100k_crown', track: "Crypto100K" },
  { act: 99, roman: 'XCIX', title: "Cross-Universe 100K Twin Bridge & Encyclopedia Press", realms: [981, 990], tab: 'transcendence_100k_crown', track: "CrossTwin" },
  { act: 100, roman: 'C', title: "Tier-16 Celestial Transcendence & 1,00,000-Point Singularity", realms: [991, 1000], tab: 'transcendence_100k_crown', track: "Tier-16" }
];

export const ALL_1000_ACTS = [...ALL_600_ACTS, ...TIER16_ACTS];

let _tier16RealmsCache = null;
let _tier16Loading = null;

export async function loadTier16Realms() {
  if (_tier16RealmsCache) return _tier16RealmsCache;
  if (!_tier16Loading) {
    _tier16Loading = fetch('./data/observatory_100k_realms.json?v=100')
      .then((r) => (r.ok ? r.json() : []))
      .then((arr) => {
        _tier16RealmsCache = Array.isArray(arr) ? arr : [];
        return _tier16RealmsCache;
      })
      .catch(() => []);
  }
  return _tier16Loading;
}

export async function getAll1000Realms() {
  const shard = await loadTier16Realms();
  return [...ALL_600_REALMS, ...shard];
}

export const TIER16_JOURNEYS = {
  fluids_plasma_qchem: {
    name: 'CFD Fluids, FEM, Plasma & QChem',
    realms: [601, 602, 611, 612, 631, 632, 641, 642, 651, 661]
  },
  math_space_chaos: {
    name: 'Clifford GA, CR3BP & Strange Attractors',
    realms: [671, 681, 691, 701, 721, 751, 771, 781, 791, 801]
  },
  opt_qec_museum: {
    name: 'ADMM Opt, Steane QEC & Science Museum',
    realms: [801, 821, 851, 861, 881, 891, 901, 911, 931, 941]
  },
  transcendence_100k: {
    name: 'Tier-16 1,00,000 Transcendence Crown',
    realms: [951, 961, 971, 981, 991, 995, 999, 1000]
  }
};

export async function jumpToTier16Realm(realmId) {
  const num = Number(realmId);
  if (num <= 600) return jumpToTier14Realm(num);
  const shard = await loadTier16Realms();
  const meta = shard.find((r) => r.id === num);
  if (!meta) {
    const act = TIER16_ACTS.find((a) => num >= a.realms[0] && num <= a.realms[1]);
    if (!act) return false;
    window.__OBS_ACTIVE_REALM = num;
    document.getElementById('chapter-warroom')?.scrollIntoView({ behavior: 'smooth' });
    const btn = document.querySelector(`.wr-tab[data-wr="${act.tab}"]`);
    if (btn) { btn.classList.remove('wr-tab-hidden'); btn.click(); }
    return true;
  }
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
