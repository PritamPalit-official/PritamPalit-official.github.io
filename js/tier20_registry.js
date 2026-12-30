/**
 * Canonical Tier-20 Celestial Absolute Registry (Acts CLI-CC · Realms 1501-2000 · Points 1,50,001-2,00,000).
 * Keeps initial boot instant via lazy JSON sharding & fast trigram index across all 2,000 Realms.
 */
import { ALL_1500_ACTS, getAll1500Realms, jumpToTier18Realm } from './tier18_registry.js';

export const TIER20_ACTS = [
  { act: 151, roman: 'CLI', title: "Mandelstam s+t+u = Sum(m_i^2) Scattering Kinematics", realms: [1501, 1510], tab: 'absolute_qed', track: "QED_Particles" },
  { act: 152, roman: 'CLII', title: "QED 1-Loop Running Fine-Structure Constant alpha(Q^2)", realms: [1511, 1520], tab: 'absolute_qed', track: "QED_Particles" },
  { act: 153, roman: 'CLIII', title: "Relativistic Dirac Bispinor Chirality Projection", realms: [1521, 1530], tab: 'absolute_qed', track: "QED_Particles" },
  { act: 154, roman: 'CLIV', title: "Feynman Tree-Level e+e- -> mu+mu- Cross Section", realms: [1531, 1540], tab: 'absolute_qed', track: "QED_Particles" },
  { act: 155, roman: 'CLV', title: "SU(3) QCD Asymptotic Freedom Beta-Function Flow", realms: [1541, 1550], tab: 'absolute_qed', track: "QED_Particles" },
  { act: 156, roman: 'CLVI', title: "Ffowcs-Williams Hawkings Dipole-Quadrupole Scaling", realms: [1551, 1560], tab: 'absolute_aeroacoustics', track: "Aeroacoustics" },
  { act: 157, roman: 'CLVII', title: "Supersonic Mach Cone Sonic Boom N-Wave Signature", realms: [1561, 1570], tab: 'absolute_aeroacoustics', track: "Aeroacoustics" },
  { act: 158, roman: 'CLVIII', title: "Helmholtz Acoustic Cavity Resonance Mode Spectrum", realms: [1571, 1580], tab: 'absolute_aeroacoustics', track: "Aeroacoustics" },
  { act: 159, roman: 'CLIX', title: "Aeroelastic Flutter Theodorsen Unsteady Circulation", realms: [1581, 1590], tab: 'absolute_aeroacoustics', track: "Aeroacoustics" },
  { act: 160, roman: 'CLX', title: "Strouhal Karman Shedding Tone Frequency Predictor", realms: [1591, 1600], tab: 'absolute_aeroacoustics', track: "Aeroacoustics" },
  { act: 161, roman: 'CLXI', title: "Simplicial Homology Smith Normal Form Betti Numbers", realms: [1601, 1610], tab: 'absolute_cohomology', track: "AlgTopology" },
  { act: 162, roman: 'CLXII', title: "\u010cech vs Rips Cohomology Persistence Barcode Stability", realms: [1611, 1620], tab: 'absolute_cohomology', track: "AlgTopology" },
  { act: 163, roman: 'CLXIII', title: "De Rham Hodge Laplacian Harmonic 1-Form Cycles", realms: [1621, 1630], tab: 'absolute_cohomology', track: "AlgTopology" },
  { act: 164, roman: 'CLXIV', title: "Mayer-Vietoris Split Exact Sequence Rank Solver", realms: [1631, 1640], tab: 'absolute_cohomology', track: "AlgTopology" },
  { act: 165, roman: 'CLXV', title: "Seifert-van Kampen Fundamental Group Presentation", realms: [1641, 1650], tab: 'absolute_cohomology', track: "AlgTopology" },
  { act: 166, roman: 'CLXVI', title: "Parker Alpha-Omega Solar/Planetary Dynamo Cycle", realms: [1651, 1660], tab: 'absolute_dynamo', track: "Dynamo_MHD" },
  { act: 167, roman: 'CLXVII', title: "Bullard Homopolar Disk Self-Exciting Chaos", realms: [1661, 1670], tab: 'absolute_dynamo', track: "Dynamo_MHD" },
  { act: 168, roman: 'CLXVIII', title: "Elsasser Alfv\u00e9n Elsasser Wave Collision Turbulence", realms: [1671, 1680], tab: 'absolute_dynamo', track: "Dynamo_MHD" },
  { act: 169, roman: 'CLXIX', title: "Magnetic Reconnection Sweet-Parker vs Petschek Rate", realms: [1681, 1690], tab: 'absolute_dynamo', track: "Dynamo_MHD" },
  { act: 170, roman: 'CLXX', title: "Hartmann Magnetohydrodynamic Channel Velocity Profile", realms: [1691, 1700], tab: 'absolute_dynamo', track: "Dynamo_MHD" },
  { act: 171, roman: 'CLXXI', title: "Lengauer-Tarjan Immediate Dominator Tree Construction", realms: [1701, 1710], tab: 'absolute_ssa_ir', track: "SSA_Compilers" },
  { act: 172, roman: 'CLXXII', title: "Cytron Iterated Dominance Frontier Phi Insertion", realms: [1711, 1720], tab: 'absolute_ssa_ir', track: "SSA_Compilers" },
  { act: 173, roman: 'CLXXIII', title: "Sparse Conditional Constant Propagation (SCCP) Lattice", realms: [1721, 1730], tab: 'absolute_ssa_ir', track: "SSA_Compilers" },
  { act: 174, roman: 'CLXXIV', title: "Global Value Numbering Congruence Partitioning", realms: [1731, 1740], tab: 'absolute_ssa_ir', track: "SSA_Compilers" },
  { act: 175, roman: 'CLXXV', title: "Linear-Scan vs Chaitin Spill Heuristic RegAlloc", realms: [1741, 1750], tab: 'absolute_ssa_ir', track: "SSA_Compilers" },
  { act: 176, roman: 'CLXXVI', title: "Sparse-Set Archetype ECS Cache-Line Chunk Iteration", realms: [1751, 1760], tab: 'absolute_cyber_ecs', track: "Engine_ECS" },
  { act: 177, roman: 'CLXXVII', title: "Lock-Free Ring Telemetry Arena Zero-GC Pressure", realms: [1761, 1770], tab: 'absolute_cyber_ecs', track: "Engine_ECS" },
  { act: 178, roman: 'CLXXVIII', title: "Spatial Hash Broadphase Sweep-and-Prune AABB", realms: [1771, 1780], tab: 'absolute_cyber_ecs', track: "Engine_ECS" },
  { act: 179, roman: 'CLXXIX', title: "Fixed-Timestep Accumulator Physics Interpolation", realms: [1781, 1790], tab: 'absolute_cyber_ecs', track: "Engine_ECS" },
  { act: 180, roman: 'CLXXX', title: "Data-Oriented SoA vs AoS SIMD Vector Throughput", realms: [1791, 1800], tab: 'absolute_cyber_ecs', track: "Engine_ECS" },
  { act: 181, roman: 'CLXXXI', title: "Bondi Spherical Transonic Gas Accretion Profile", realms: [1801, 1810], tab: 'absolute_astro_gr', track: "Astro_GR" },
  { act: 182, roman: 'CLXXXII', title: "Millisecond Pulsar Hellings-Downs Timing Residual", realms: [1811, 1820], tab: 'absolute_astro_gr', track: "Astro_GR" },
  { act: 183, roman: 'CLXXXIII', title: "Roche Lobe Lagrange L1 Overflow Mass Transfer", realms: [1821, 1830], tab: 'absolute_astro_gr', track: "Astro_GR" },
  { act: 184, roman: 'CLXXXIV', title: "Synchrotron Power-Law Cooling Break Spectrum", realms: [1831, 1840], tab: 'absolute_astro_gr', track: "Astro_GR" },
  { act: 185, roman: 'CLXXXV', title: "Cosmological Baryon Acoustic Oscillation Horizon", realms: [1841, 1850], tab: 'absolute_astro_gr', track: "Astro_GR" },
  { act: 186, roman: 'CLXXXVI', title: "Arrow-Debreu Walrasian Tatonnement Fixed-Point Search", realms: [1851, 1860], tab: 'absolute_computational_econ', track: "CompEcon" },
  { act: 187, roman: 'CLXXXVII', title: "Diamond-Mortensen-Pissarides Labor Matching Beveridge", realms: [1861, 1870], tab: 'absolute_computational_econ', track: "CompEcon" },
  { act: 188, roman: 'CLXXXVIII', title: "Aiyagari Incomplete-Markets Precautionary Wealth", realms: [1871, 1880], tab: 'absolute_computational_econ', track: "CompEcon" },
  { act: 189, roman: 'CLXXXIX', title: "Nash Bargaining Kalai-Smorodinsky Threat-Point Shift", realms: [1881, 1890], tab: 'absolute_computational_econ', track: "CompEcon" },
  { act: 190, roman: 'CXC', title: "Vickrey-Clarke-Groves Dynamic Groves Mechanism Pivot", realms: [1891, 1900], tab: 'absolute_computational_econ', track: "CompEcon" },
  { act: 191, roman: 'CXCI', title: "Sub-Millisecond 2,000-Realm Inverted Trigram Index", realms: [1901, 1910], tab: 'absolute_meta_search', track: "TrigramEngine" },
  { act: 192, roman: 'CXCII', title: "Virtualized Windowed DOM List Constant 15-Row Pool", realms: [1911, 1920], tab: 'absolute_meta_search', track: "TrigramEngine" },
  { act: 193, roman: 'CXCIII', title: "3D Constellation Click-to-Act Orbit Deep-Link Router", realms: [1921, 1930], tab: 'absolute_meta_search', track: "TrigramEngine" },
  { act: 194, roman: 'CXCIV', title: "Worker Message-Port Zero-Copy Transferable Bus", realms: [1931, 1940], tab: 'absolute_meta_search', track: "TrigramEngine" },
  { act: 195, roman: 'CXCV', title: "EN / HI / BN Dual-Tier Unicode Parity Lock", realms: [1941, 1950], tab: 'absolute_meta_search', track: "TrigramEngine" },
  { act: 196, roman: 'CXCVI', title: "200-Act Self-Verifying Property & Bounds Suite", realms: [1951, 1960], tab: 'absolute_200k_crown', track: "Tier-20 Absolute" },
  { act: 197, roman: 'CXCVII', title: "Cross-Universe 2,00,000 <-> 2,00,000 Twin Protocol", realms: [1961, 1970], tab: 'absolute_200k_crown', track: "Tier-20 Absolute" },
  { act: 198, roman: 'CXCVIII', title: "Complete 2,000-Realm Encyclopedia Markdown Press", realms: [1971, 1980], tab: 'absolute_200k_crown', track: "Tier-20 Absolute" },
  { act: 199, roman: 'CXCIX', title: "Zero-Eval Strictly Audited Precache Manifest Seal", realms: [1981, 1990], tab: 'absolute_200k_crown', track: "Tier-20 Absolute" },
  { act: 200, roman: 'CC', title: "The 2,00,000-Point Tier-20 Celestial Absolute Crown", realms: [1991, 2000], tab: 'absolute_200k_crown', track: "Tier-20 Absolute" }
];

export const ALL_2000_ACTS = [...ALL_1500_ACTS, ...TIER20_ACTS];

let _tier20Cache = null;
let _tier20Loading = null;

export async function loadTier20Realms() {
  if (_tier20Cache) return _tier20Cache;
  if (!_tier20Loading) {
    _tier20Loading = fetch('./data/observatory_200k_realms.json?v=200')
      .then((r) => (r.ok ? r.json() : []))
      .then((arr) => {
        _tier20Cache = Array.isArray(arr) ? arr : [];
        return _tier20Cache;
      })
      .catch(() => []);
  }
  return _tier20Loading;
}

export async function getAll2000Realms() {
  const [r1500, r500] = await Promise.all([getAll1500Realms(), loadTier20Realms()]);
  return [...r1500, ...r500];
}

export const TIER20_JOURNEYS = {
  qed_acoustics_topo: {
    name: 'QED, Mach Boom & Betti Cohomology',
    realms: [1501, 1511, 1551, 1561, 1601, 1611]
  },
  dynamo_ssa_ecs: {
    name: 'Solar Dynamo, SSA Dominator & ECS',
    realms: [1651, 1671, 1701, 1711, 1751, 1791]
  },
  astro_econ_search: {
    name: 'Bondi GR, Walrasian & Trigram 2K',
    realms: [1801, 1811, 1851, 1861, 1901, 1911]
  },
  absolute_200k: {
    name: 'Tier-20 2,00,000 Absolute Crown',
    realms: [1951, 1961, 1981, 1991, 2000]
  }
};

export async function jumpToTier20Realm(realmId) {
  const num = Number(realmId);
  if (num <= 1500) return jumpToTier18Realm(num);
  const shard = await loadTier20Realms();
  const meta = shard.find((r) => r.id === num);
  const tab = meta?.tab || TIER20_ACTS.find((a) => num >= a.realms[0] && num <= a.realms[1])?.tab;
  if (!tab) return false;
  window.__OBS_ACTIVE_REALM = num;
  document.getElementById('chapter-warroom')?.scrollIntoView({ behavior: 'smooth' });
  const tabBtn = document.querySelector(`.wr-tab[data-wr="${tab}"]`);
  if (tabBtn) {
    tabBtn.classList.remove('wr-tab-hidden');
    tabBtn.click();
  }
  if (meta) window.dispatchEvent(new CustomEvent('obs:select-realm', { detail: { realmId: num, meta } }));
  return true;
}
