const CACHE_NAME = 'pritam-observatory-infinity-v500';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=500',
  './app.js?v=500',
  './js/prepaint.js',
  './js/godmode_shaders_flight.js?v=17',
  './js/godmode_skyline_ml.js?v=17',
  './js/godmode_ai_audio_recruiter.js?v=17',
  './js/omniverse_shaders_physics.js?v=17',
  './js/omniverse_labs_arcade.js?v=17',
  './js/omniverse_studio_a11y.js?v=17',
  './js/ultimatum_webgpu_director.js?v=17',
  './js/ultimatum_warroom_deep.js?v=17',
  './js/ultimatum_labs_verticals.js?v=17',
  './js/ultimatum_swarm_storage_fed.js?v=17',
  './js/ascension_shared.js?v=17',
  './js/ascension_shaders_physics.js?v=17',
  './js/ascension_compute_core.js?v=17',
  './js/ascension_ml_science.js?v=17',
  './js/ascension_verticals_biz.js?v=17',
  './js/ascension_verticals_ops.js?v=17',
  './js/ascension_data_eng_arcade.js?v=17',
  './js/ascension_infra_trust.js?v=17',
  './js/ascension_sovereign_codex.js?v=25',
  './js/ascension_worker.js?v=17',
  './js/tier10_shared.js',
  './js/tier10_registry.js',
  './js/empyrean_design_os.js?v=25',
  './js/empyrean_infra_suites.js?v=25',
  './js/empyrean_physics_neural.js?v=27',
  './js/empyrean_causal_ml.js?v=25',
  './js/empyrean_systems_twins.js?v=25',
  './js/tier12_registry.js',
  './js/supremacy_quantum_compilers.js?v=45',
  './js/supremacy_rl_crypto_phys.js?v=45',
  './js/supremacy_quant_earth_db.js?v=45',
  './js/supremacy_geom_mech_res.js?v=45',
  './js/supremacy_resilience_apex.js?v=45',
  './js/tier14_registry.js',
  './js/zenith_robotics_ca_cat.js?v=60',
  './js/zenith_relativity_cv_os.js?v=60',
  './js/zenith_ising_games_worlds.js?v=60',
  './js/zenith_meta_60k.js?v=60',
  './js/tier16_registry.js',
  './js/transcendence_worker.js',
  './js/transcendence_cfd_fem_plasma.js?v=100',
  './js/transcendence_space_crypto_chaos.js?v=100',
  './js/transcendence_math_qec_museum.js?v=100',
  './js/transcendence_100k_crown.js?v=100',
  './data/observatory_100k_realms.json',
  './js/tier18_registry.js',
  './js/omniscience_aero_nuclear_meta.js?v=150',
  './js/omniscience_hott_soft_bio.js?v=150',
  './js/omniscience_geodesy_vsa_formal.js?v=150',
  './js/omniscience_150k_crown.js?v=150',
  './data/observatory_150k_realms.json',
  './js/tier20_registry.js',
  './js/absolute_qed_acoustics_topo.js?v=200',
  './js/absolute_dynamo_compiler_mhd.js?v=200',
  './js/absolute_optics_astro_econ.js?v=200',
  './js/absolute_200k_crown.js?v=200',
  './data/observatory_200k_realms.json',
  './js/tier30_infinity_registry.js',
  './js/infinity_gauge_topo_optics.js?v=500',
  './js/infinity_climate_byz_turbulence.js?v=500',
  './js/infinity_neuro_active_inf.js?v=500',
  './js/infinity_500k_crown.js?v=500',
  './data/observatory_300k_realms.json',
  './data/observatory_400k_realms.json',
  './data/observatory_500k_realms.json',
  './data/repos_catalog.json',
  './data/contributions_3d.json',
  './assets/favicon.svg',
  './assets/Pritam_Palit_Resume.pdf',
  './404.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./404.html')))
  );
});
