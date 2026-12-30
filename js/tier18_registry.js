/**
 * Canonical Tier-18 Celestial Omniscience Registry (Acts CI-CL · Realms 1001-1500 · Points 1,00,001-1,50,000).
 * Keeps startup instant; loads the 500-Realm shard lazily from ./data/observatory_150k_realms.json.
 */
import { ALL_1000_ACTS, getAll1000Realms, jumpToTier16Realm } from './tier16_registry.js';

export const TIER18_ACTS = [
  { act: 101, roman: 'CI', title: "Thin-Airfoil Vortex Lattice Lift & Pitching Moment", realms: [1001, 1010], tab: 'omniscience_aero', track: "Aerodynamics" },
  { act: 102, roman: 'CII', title: "Prandtl-Meyer Supersonic Expansion Fan Mach Solver", realms: [1011, 1020], tab: 'omniscience_aero', track: "Aerodynamics" },
  { act: 103, roman: 'CIII', title: "Oblique Shock Polar Theta-Beta-Mach Relations", realms: [1021, 1030], tab: 'omniscience_aero', track: "Aerodynamics" },
  { act: 104, roman: 'CIV', title: "Blasius Laminar Flat-Plate Boundary Layer Profile", realms: [1031, 1040], tab: 'omniscience_aero', track: "Aerodynamics" },
  { act: 105, roman: 'CV', title: "De Laval Converging-Diverging Nozzle Critical Area Ratio", realms: [1041, 1050], tab: 'omniscience_aero', track: "Aerodynamics" },
  { act: 106, roman: 'CVI', title: "6-Group Delayed-Neutron Point Kinetics Reactor Transient", realms: [1051, 1060], tab: 'omniscience_nuclear', track: "Nuclear" },
  { act: 107, roman: 'CVII', title: "Xenon-135 Iodine-Pit Reactivity Poisoning Trajectory", realms: [1061, 1070], tab: 'omniscience_nuclear', track: "Nuclear" },
  { act: 108, roman: 'CVIII', title: "Bateman Coupled Radioactive Decay Chain Solver", realms: [1071, 1080], tab: 'omniscience_nuclear', track: "Nuclear" },
  { act: 109, roman: 'CIX', title: "1D Helmholtz Neutron Diffusion Critical Buckling", realms: [1081, 1090], tab: 'omniscience_nuclear', track: "Nuclear" },
  { act: 110, roman: 'CX', title: "Klein-Nishina Compton Gamma Scattering Cross Section", realms: [1091, 1100], tab: 'omniscience_nuclear', track: "Nuclear" },
  { act: 111, roman: 'CXI', title: "1D Quarter-Wave Bragg Photonic Bandgap Transfer Matrix", realms: [1101, 1110], tab: 'omniscience_metamaterials', track: "Metamaterials" },
  { act: 112, roman: 'CXII', title: "Veselago Negative-Index (n < 0) Snell Refraction Ray", realms: [1111, 1120], tab: 'omniscience_metamaterials', track: "Metamaterials" },
  { act: 113, roman: 'CXIII', title: "Split-Ring Resonator Negative Permeability Curve", realms: [1121, 1130], tab: 'omniscience_metamaterials', track: "Metamaterials" },
  { act: 114, roman: 'CXIV', title: "1D Diatomic Phononic Crystal Optical/Acoustic Dispersion", realms: [1131, 1140], tab: 'omniscience_metamaterials', track: "Metamaterials" },
  { act: 115, roman: 'CXV', title: "Re-Entrant Auxetic Honeycomb Negative Poisson Mesh", realms: [1141, 1150], tab: 'omniscience_metamaterials', track: "Metamaterials" },
  { act: 116, roman: 'CXVI', title: "Homotopy Type Theory Path-Induction Groupoid Checker", realms: [1151, 1160], tab: 'omniscience_hott', track: "TypeTheory" },
  { act: 117, roman: 'CXVII', title: "Galois Abstract Interpretation Interval [lo, hi] Analyzer", realms: [1161, 1170], tab: 'omniscience_hott', track: "TypeTheory" },
  { act: 118, roman: 'CXVIII', title: "Dependent Martin-Lof Normal-By-Evaluation Kernel", realms: [1171, 1180], tab: 'omniscience_hott', track: "TypeTheory" },
  { act: 119, roman: 'CXIX', title: "Fischer-Plotkin Continuation Passing Style (CPS) Lowering", realms: [1181, 1190], tab: 'omniscience_hott', track: "TypeTheory" },
  { act: 120, roman: 'CXX', title: "Lafont Interaction-Net Optimal Lambda Beta-Reducer", realms: [1191, 1200], tab: 'omniscience_hott', track: "TypeTheory" },
  { act: 121, roman: 'CXXI', title: "Cahn-Hilliard Spinodal Decomposition Phase Field PDE", realms: [1201, 1210], tab: 'omniscience_cahn_soft', track: "SoftMatter" },
  { act: 122, roman: 'CXXII', title: "2D Nematic Liquid-Crystal Frank +1/2/-1/2 Defects", realms: [1211, 1220], tab: 'omniscience_cahn_soft', track: "SoftMatter" },
  { act: 123, roman: 'CXXIII', title: "Flory-Huggins Binary Polymer Chi-Temperature Spinodal", realms: [1221, 1230], tab: 'omniscience_cahn_soft', track: "SoftMatter" },
  { act: 124, roman: 'CXXIV', title: "Kramers-Kronig Causal Dielectric Dispersion Integral", realms: [1231, 1240], tab: 'omniscience_cahn_soft', track: "SoftMatter" },
  { act: 125, roman: 'CXXV', title: "Kardar-Parisi-Zhang (KPZ) Roughening Front Scaling", realms: [1241, 1250], tab: 'omniscience_cahn_soft', track: "SoftMatter" },
  { act: 126, roman: 'CXXVI', title: "Moran Stochastic Finite-Population Allele Fixation", realms: [1251, 1260], tab: 'omniscience_genetics', track: "BioGenetics" },
  { act: 127, roman: 'CXXVII', title: "FitzHugh-Nagumo 2D Cardiac Spiral-Wave Re-Entry", realms: [1261, 1270], tab: 'omniscience_genetics', track: "BioGenetics" },
  { act: 128, roman: 'CXXVIII', title: "Protein Backbone Ramachandran (Phi, Psi) Allowed Regions", realms: [1271, 1280], tab: 'omniscience_genetics', track: "BioGenetics" },
  { act: 129, roman: 'CXXIX', title: "Delaunay Spatial Transcriptomics Tissue Neighborhood Graph", realms: [1281, 1290], tab: 'omniscience_genetics', track: "BioGenetics" },
  { act: 130, roman: 'CXXX', title: "CRISPR-Cas9 Cleavage Gene-Drive Resistance Escape", realms: [1291, 1300], tab: 'omniscience_genetics', track: "BioGenetics" },
  { act: 131, roman: 'CXXXI', title: "WGS-84 Vincenty Ellipsoidal Geodesic Distance Solver", realms: [1301, 1310], tab: 'omniscience_geodesy', track: "Geodesy" },
  { act: 132, roman: 'CXXXII', title: "3-Axis Magnetometer Hard/Soft-Iron Ellipsoid Fit", realms: [1311, 1320], tab: 'omniscience_geodesy', track: "Geodesy" },
  { act: 133, roman: 'CXXXIII', title: "IMU Allan Variance Bias-Instability Tau Characterization", realms: [1321, 1330], tab: 'omniscience_geodesy', track: "Geodesy" },
  { act: 134, roman: 'CXXXIV', title: "GPS Satellite Constellation PDOP/GDOP Matrix Conditioning", realms: [1331, 1340], tab: 'omniscience_geodesy', track: "Geodesy" },
  { act: 135, roman: 'CXXXV', title: "Strapdown Quaternion Attitude Mechanization Integrator", realms: [1341, 1350], tab: 'omniscience_geodesy', track: "Geodesy" },
  { act: 136, roman: 'CXXXVI', title: "10,000-D Hyperdimensional VSA XOR/Bundle Similarity", realms: [1351, 1360], tab: 'omniscience_vsa_radiosity', track: "VSA_Graphics" },
  { act: 137, roman: 'CXXXVII', title: "Neuromorphic Event-Camera Asynchronous Flow Cluster", realms: [1361, 1370], tab: 'omniscience_vsa_radiosity', track: "VSA_Graphics" },
  { act: 138, roman: 'CXXXVIII', title: "Radiosity Hemicube Patch Form-Factor Jacobi Exchange", realms: [1371, 1380], tab: 'omniscience_vsa_radiosity', track: "VSA_Graphics" },
  { act: 139, roman: 'CXXXIX', title: "Smooth Penumbra Soft-Shadow Raymarched SDF Sphere Trace", realms: [1381, 1390], tab: 'omniscience_vsa_radiosity', track: "VSA_Graphics" },
  { act: 140, roman: 'CXL', title: "Surrogate-Gradient Leaky Integrate-and-Fire Spiking Backprop", realms: [1391, 1400], tab: 'omniscience_vsa_radiosity', track: "VSA_Graphics" },
  { act: 141, roman: 'CXLI', title: "Dolev-Yao Needham-Schroeder Lowe Replay Attacker", realms: [1401, 1410], tab: 'omniscience_protocols', track: "FormalProofs" },
  { act: 142, roman: 'CXLII', title: "Reduced Ordered Binary Decision Diagram (ROBDD) Builder", realms: [1411, 1420], tab: 'omniscience_protocols', track: "FormalProofs" },
  { act: 143, roman: 'CXLIII', title: "Petri-Net Karp-Miller Coverability & Liveness Check", realms: [1421, 1430], tab: 'omniscience_protocols', track: "FormalProofs" },
  { act: 144, roman: 'CXLIV', title: "Timed Automata Difference-Bound Matrix (DBM) Zones", realms: [1431, 1440], tab: 'omniscience_protocols', track: "FormalProofs" },
  { act: 145, roman: 'CXLV', title: "LTL To Buchi Generalized Automaton Empty-Cycle Check", realms: [1441, 1450], tab: 'omniscience_protocols', track: "FormalProofs" },
  { act: 146, roman: 'CXLVI', title: "Offscreen Frame-Time Jitter & Worker Pool Watchdog", realms: [1451, 1460], tab: 'omniscience_150k_crown', track: "Tier-18 Omniscience" },
  { act: 147, roman: 'CXLVII', title: "Indic Devanagari / Bengali APCA Typography Parity", realms: [1461, 1470], tab: 'omniscience_150k_crown', track: "Tier-18 Omniscience" },
  { act: 148, roman: 'CXLVIII', title: "150-Act Full-Tree SHA-256 Registry Merkle Attestation", realms: [1471, 1480], tab: 'omniscience_150k_crown', track: "Tier-18 Omniscience" },
  { act: 149, roman: 'CXLIX', title: "Cross-Universe 1,50,000 <-> 1,50,000 State Portal", realms: [1481, 1490], tab: 'omniscience_150k_crown', track: "Tier-18 Omniscience" },
  { act: 150, roman: 'CL', title: "The 1,50,000-Point Tier-18 Celestial Omniscience Crown", realms: [1491, 1500], tab: 'omniscience_150k_crown', track: "Tier-18 Omniscience" }
];

export const ALL_1500_ACTS = [...ALL_1000_ACTS, ...TIER18_ACTS];

let _tier18Cache = null;
let _tier18Loading = null;

export async function loadTier18Realms() {
  if (_tier18Cache) return _tier18Cache;
  if (!_tier18Loading) {
    _tier18Loading = fetch('./data/observatory_150k_realms.json?v=150')
      .then((r) => (r.ok ? r.json() : []))
      .then((arr) => {
        _tier18Cache = Array.isArray(arr) ? arr : [];
        return _tier18Cache;
      })
      .catch(() => []);
  }
  return _tier18Loading;
}

export async function getAll1500Realms() {
  const [r1000, r500] = await Promise.all([getAll1000Realms(), loadTier18Realms()]);
  return [...r1000, ...r500];
}

export const TIER18_JOURNEYS = {
  aero_nuclear_meta: {
    name: 'Aero, Nuclear & Metamaterials',
    realms: [1001, 1011, 1051, 1061, 1101, 1111]
  },
  hott_cahn_genetics: {
    name: 'HoTT, Cahn-Hilliard & Genetics',
    realms: [1151, 1161, 1201, 1221, 1251, 1271]
  },
  geodesy_vsa_proofs: {
    name: 'Geodesy, 10K-D VSA & Dolev-Yao',
    realms: [1301, 1331, 1351, 1371, 1401, 1411]
  },
  omniscience_150k: {
    name: 'Tier-18 1,50,000 Omniscience',
    realms: [1451, 1471, 1481, 1491, 1500]
  }
};

export async function jumpToTier18Realm(realmId) {
  const num = Number(realmId);
  if (num <= 1000) return jumpToTier16Realm(num);
  const shard = await loadTier18Realms();
  const meta = shard.find((r) => r.id === num);
  const tab = meta?.tab || TIER18_ACTS.find((a) => num >= a.realms[0] && num <= a.realms[1])?.tab;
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
