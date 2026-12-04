export const TECHNOBABBLE_PROMPTS = [
  {
    id: 'phase-skew',
    code: 'REQ-4092',
    severity: 'WARN',
    title: 'QUANTUM PHASE-LOCK DRIFT DETECTED',
    body: 'Sub-harmonic lattice variance on transatlantic fiber ring exceeded 0.042 sigma. Re-align photonic phase interpolator or isolate rogue ingress vector?',
    meta: ['NODE: FRA-07', 'SKEW: 0.042σ', 'ENC: AES-GCM'],
    ttlSec: 14,
    actions: [
      {
        label: 'RE-ALIGN PHASE',
        tone: 'primary',
        responseText: 'Photonic phase interpolator locked to 0.001σ',
        effect: 'satlock',
        bgScene: 'warpTunnel',
        durationSec: 6.5,
        mood: 'ENGAGED',
        seqTitle: 'PHOTONIC PHASE ALIGNMENT',
        expression: 'CALIBRATING OPTICAL INTERPOLATOR // 0.001σ LOCKED',
        terminalLines: ['[PHASE] Locking transatlantic optical interpolator...', '[OK // VERIFIED] Residual jitter stabilized at 0.001σ'],
      },
      {
        label: 'PURGE CACHE',
        tone: 'warn',
        responseText: 'Flushing ephemeral XDP ring buffers & re-seeding',
        effect: 'surge',
        bgScene: 'matrixRain',
        durationSec: 6.0,
        mood: 'OVERDRIVE',
        seqTitle: 'XDP BUFFER FLUSH // ENTROPY SEED',
        expression: 'PURGING RING-0 BUFFERS // RE-SEEDING ENTROPY POOL',
        terminalLines: ['[XDP] Draining 64MiB zero-copy ingress rings...', '[OK // VERIFIED] Entropy pool re-seeded at 256b/B'],
      },
      {
        label: 'ISOLATE BUS',
        tone: 'ghost',
        responseText: 'Spawning schematic isolation matrix',
        effect: 'spawn:systemDiagram',
        bgScene: 'firewallMesh',
        durationSec: 6.5,
        mood: 'DEFENSE',
        seqTitle: 'BUS ISOLATION BARRIER',
        expression: 'ENGAGING HEX ISOLATION PERIMETER // REROUTING BUS',
        terminalLines: ['[ISOLATE] Quarantine gate armed on ingress mux...', '[OK // VERIFIED] Schematic bus partitioned cleanly'],
      },
    ],
  },
  {
    id: 'cipher-handshake',
    code: 'REQ-7184',
    severity: 'INFO',
    title: 'EPHEMERAL KEY EPOCH ROTATION',
    body: 'Forward-secrecy enclave requests operator countersignature before rotating Curve448 session matrices across 18 tier-1 orbital relays.',
    meta: ['CURVE: ED448', 'EPOCHS: 4096', 'SYNC: NOMINAL'],
    ttlSec: 14,
    actions: [
      {
        label: 'DECRYPT & SIGN',
        tone: 'primary',
        responseText: 'Launching live hardware cipher verification',
        effect: 'decrypt',
        bgScene: 'matrixRain',
        durationSec: 7.0,
        mood: 'ANALYZING',
        seqTitle: 'CURVE448 KEY EPOCH ROTATION',
        expression: 'ROTATING ED448 SESSION MATRICES ACROSS 18 RELAYS',
        terminalLines: ['[KMS] Generating ephemeral Ed448 enclave keys...', '[OK // VERIFIED] 4096 session matrices rotated cleanly'],
      },
      {
        label: 'ROTATE SILENT',
        tone: 'ghost',
        responseText: 'Broadcasting signed rotation manifest',
        effect: 'exec',
        bgScene: 'neuralField',
        durationSec: 6.0,
        mood: 'ENGAGED',
        seqTitle: 'SILENT MANIFEST BROADCAST',
        expression: 'PROPAGATING SIGNED KEY MANIFEST THROUGH MESH',
        terminalLines: ['[MESH] Silent key-rotation manifest signed...', '[OK // VERIFIED] All 18 peers acknowledged epoch'],
      },
    ],
  },
  {
    id: 'anomalous-beacon',
    code: 'REQ-9931',
    severity: 'CRITICAL',
    title: 'UNSCHEDULED SUBSPACE CARRIER SPIKE',
    body: 'Spectral demodulator flagged high-entropy QAM-64 bursts in the 28.4 GHz Ka-band window. Potential spoofed telemetry relay attempting handshake.',
    meta: ['BAND: 28.4GHz', 'SNR: 34.8dB', 'THREAT: HIGH'],
    ttlSec: 13,
    actions: [
      {
        label: 'DEPLOY FIREWALL',
        tone: 'warn',
        responseText: 'Engaging XDP perimeter containment rules',
        effect: 'breach',
        bgScene: 'firewallMesh',
        durationSec: 6.5,
        mood: 'DEFENSE',
        seqTitle: 'ACTIVE HEX-SHIELD CONTAINMENT',
        expression: 'DEFLECTING SPOOFED KA-BAND BEACONS // SHIELD ACTIVE',
        terminalLines: ['[SEC] Deploying XDP_DROP filters on 28.4GHz ingress...', '[OK // VERIFIED] Spoofed handshake vectors deflected'],
      },
      {
        label: 'TRACE ORIGIN',
        tone: 'primary',
        responseText: 'Initiating multi-hop geodesic origin trace',
        effect: 'trace',
        bgScene: 'orbitalRadar',
        durationSec: 7.0,
        mood: 'ANALYZING',
        seqTitle: 'DEEP-SPACE LIDAR ORIGIN TRACE',
        expression: 'TRIANGULATING ROGUE CARRIER SOURCE VIA LIDAR',
        terminalLines: ['[LIDAR] Sweeping azimuth corridors for 28.4GHz emitter...', '[OK // VERIFIED] Source vector locked & logged'],
      },
      {
        label: 'INSPECT RF',
        tone: 'ghost',
        responseText: 'Opening live RF spectrogram & constellation',
        effect: 'spawn:signalWaterfall',
        bgScene: 'warpTunnel',
        durationSec: 6.0,
        mood: 'ANALYZING',
        seqTitle: 'KA-BAND SPECTRUM CONDUIT',
        expression: 'DEMODULATING 64-QAM PHASE CONSTELLATION STREAM',
        terminalLines: ['[RF] Locking 64-QAM demodulator onto 28.442 GHz...', '[OK // VERIFIED] Waterfall capture active'],
      },
    ],
  },
  {
    id: 'tensor-manifold',
    code: 'REQ-2048',
    severity: 'INFO',
    title: 'NEURAL MANIFOLD WEIGHT CONVERGENCE',
    body: 'Distributed inference cluster reached 99.94% gradient parity. Authorize hot-swap of spectral anomaly weights into ring-0 classifier?',
    meta: ['DIMS: 128x128', 'LOSS: 4.1e-8', 'FP8: ACTIVE'],
    ttlSec: 15,
    actions: [
      {
        label: 'COMMIT WEIGHTS',
        tone: 'primary',
        responseText: 'Spectral tensor manifold hot-swapped live',
        effect: 'cycle-graphics',
        bgScene: 'neuralField',
        durationSec: 7.0,
        mood: 'OVERDRIVE',
        seqTitle: 'NEURAL MANIFOLD HOT-SWAP',
        expression: 'CONVERGING 128-DIM SYNAPSE LATTICE // 99.94% PARITY',
        terminalLines: ['[NEURAL] Hot-swapping FP8-E4M3 tensor weights...', '[OK // VERIFIED] Ring-0 classifier updated zero-downtime'],
      },
      {
        label: 'VIEW ANALYTICS',
        tone: 'ghost',
        responseText: 'Opening multi-axis analytics data lab',
        effect: 'spawn:analyticsGraphs',
        bgScene: 'neuralField',
        durationSec: 6.0,
        mood: 'ANALYZING',
        seqTitle: 'SPECTRAL CLUSTER TELEMETRY',
        expression: 'PROJECTING COVARIANCE CLUSTERS & RADAR AXES',
        terminalLines: ['[DATA_LAB] Mounting live covariance manifold...', '[OK // VERIFIED] Multi-axis analytics stream online'],
      },
    ],
  },
  {
    id: 'orbital-handover',
    code: 'REQ-5520',
    severity: 'WARN',
    title: 'LEO CONSTELLATION NADIR HANDOVER',
    body: 'SAT-ALPHA approaching horizon mask at 14.2° elevation. Confirm laser cross-link handover to SAT-OMEGA before Doppler window closes.',
    meta: ['SAT: OMEGA-9', 'DOPPLER: -4.2kHz', 'LINK: 800G'],
    ttlSec: 14,
    actions: [
      {
        label: 'LOCK HANDOVER',
        tone: 'primary',
        responseText: 'Laser cross-link acquired on SAT-OMEGA',
        effect: 'satlock',
        bgScene: 'orbitalRadar',
        durationSec: 6.5,
        mood: 'ENGAGED',
        seqTitle: 'LEO CROSS-LINK HANDOVER',
        expression: 'TRACKING SAT-OMEGA DOPPLER WINDOW // -4.2kHz LOCK',
        terminalLines: ['[SAT] Compensating -4.218kHz Doppler shift...', '[OK // VERIFIED] Optical cross-link locked to SAT-OMEGA'],
      },
      {
        label: 'ORB TELEMETRY',
        tone: 'ghost',
        responseText: 'Deploying aerospace orbital attitude deck',
        effect: 'spawn:orbitalTelemetry',
        bgScene: 'orbitalRadar',
        durationSec: 6.0,
        mood: 'ANALYZING',
        seqTitle: 'ORBITAL ATTITUDE TELEMETRY',
        expression: 'STREAMING GYRO ATTITUDE & CRYO TELEMETRY DECK',
        terminalLines: ['[ORB] Syncing attitude horizon & arc telemetry...', '[OK // VERIFIED] Orbital deck locked'],
      },
      {
        label: 'BOOST UPLINK',
        tone: 'warn',
        responseText: 'Amplifying optical transponder gain +220%',
        effect: 'surge',
        bgScene: 'warpTunnel',
        durationSec: 6.5,
        mood: 'OVERDRIVE',
        seqTitle: '800G OPTICAL GAIN OVERDRIVE',
        expression: 'AMPLIFYING OPTICAL TRANSPONDER GAIN +220%',
        terminalLines: ['[OPTIC] Stepping laser transponder gain +220%...', '[OK // VERIFIED] Link margin nominal at 38.4 dB'],
      },
    ],
  },
  {
    id: 'merkle-divergence',
    code: 'REQ-6309',
    severity: 'WARN',
    title: 'MERKLE LEDGER STATE DIVERGENCE',
    body: 'Zero-trust vault replica in ZRH-01 reported 2-block finality lag on cryptographic audit tree. Reconcile state hash or re-seed memory sector?',
    meta: ['VAULT: ZRH-01', 'LAG: 14ms', 'HASH: BLAKE3'],
    ttlSec: 14,
    actions: [
      {
        label: 'RECONCILE TREE',
        tone: 'primary',
        responseText: 'Executing distributed Merkle parity sweep',
        effect: 'trace',
        bgScene: 'matrixRain',
        durationSec: 6.5,
        mood: 'ANALYZING',
        seqTitle: 'MERKLE BLAKE3 PARITY SWEEP',
        expression: 'RECONCILING DISTRIBUTED MERKLE TREE WITH ZRH-01',
        terminalLines: ['[MERKLE] Verifying BLAKE3 state proofs across quorum...', '[OK // VERIFIED] Zero-block lag restored on ZRH-01'],
      },
      {
        label: 'DUMP HEX CORE',
        tone: 'warn',
        responseText: 'Opening raw enclave memory block inspector',
        effect: 'spawn:hexMemory',
        bgScene: 'matrixRain',
        durationSec: 6.0,
        mood: 'ENGAGED',
        seqTitle: 'ENCLAVE HEX SECTOR DUMP',
        expression: 'INSPECTING RAW ENCLAVE MEMORY BLOCKS',
        terminalLines: ['[MEM] Mapping protected enclave sector pages...', '[OK // VERIFIED] Hex memory inspector online'],
      },
      {
        label: 'RE-SEED BLOCK',
        tone: 'ghost',
        responseText: 'Cryptographic enclave block re-seeded',
        effect: 'reseed-hex',
        bgScene: 'firewallMesh',
        durationSec: 6.0,
        mood: 'DEFENSE',
        seqTitle: 'CRYPTO ENCLAVE RE-SEED',
        expression: 'ROTATING ENCLAVE MEMORY NONCES & SECTOR KEYS',
        terminalLines: ['[ENCLAVE] Re-seeding sector memory blocks...', '[OK // VERIFIED] Parity checksums locked'],
      },
    ],
  },
  {
    id: 'bgp-anycast',
    code: 'REQ-8812',
    severity: 'INFO',
    title: 'SUBSEA ANYCAST ROUTE OPTIMIZATION',
    body: 'Photonic path solver discovered a -11.4ms geodesic shortcut across TRANS-ATL trunk. Shift core BGP routing weights to optimal corridor?',
    meta: ['DELTA: -11.4ms', 'ASNs: 18', 'LOSS: 0.00%'],
    ttlSec: 15,
    actions: [
      {
        label: 'SHIFT CORRIDOR',
        tone: 'primary',
        responseText: 'BGP anycast corridor shifted to photonic trunk',
        effect: 'trace',
        bgScene: 'warpTunnel',
        durationSec: 7.0,
        mood: 'ENGAGED',
        seqTitle: 'TRANS-ATL PHOTONIC CORRIDOR',
        expression: 'REROUTING ANYCAST BGP WEIGHTS TO -11.4ms TRUNK',
        terminalLines: ['[BGP] Pushing optimal geodesic table to 18 ASNs...', '[OK // VERIFIED] TRANS-ATL latency reduced by 11.4ms'],
      },
      {
        label: 'SURGE TEST',
        tone: 'warn',
        responseText: 'Running wire-speed throughput stress burst',
        effect: 'surge',
        bgScene: 'warpTunnel',
        durationSec: 6.5,
        mood: 'OVERDRIVE',
        seqTitle: 'WIRE-SPEED THROUGHPUT BURST',
        expression: 'EXECUTING 1.6T OPTICAL LINE-RATE STRESS TEST',
        terminalLines: ['[NET] Saturating optical conduit for parity verification...', '[OK // VERIFIED] Zero packet drop at line rate'],
      },
    ],
  },
  {
    id: 'ring0-trampoline',
    code: 'REQ-3307',
    severity: 'CRITICAL',
    title: 'RING-0 HYPERVISOR SYSCALL OVERRIDE',
    body: 'Unverified AVX-512 vector trampoline requested direct DMA write access to enclave page 0x7F40. Grant ephemeral token or trigger containment?',
    meta: ['RING: 0', 'PAGE: 0x7F40', 'ISA: AVX-512'],
    ttlSec: 13,
    actions: [
      {
        label: 'GRANT TOKEN',
        tone: 'primary',
        responseText: 'Authorizing signed Ring-0 enclave override',
        effect: 'decrypt',
        bgScene: 'matrixRain',
        durationSec: 6.5,
        mood: 'ENGAGED',
        seqTitle: 'RING-0 ENCLAVE AUTHORIZATION',
        expression: 'SIGNING EPHEMERAL RING-0 DMA OVERRIDE TOKEN',
        terminalLines: ['[RING0] Attesting AVX-512 trampoline signature...', '[OK // VERIFIED] Signed override token committed'],
      },
      {
        label: 'CONTAIN PAGE',
        tone: 'warn',
        responseText: 'Engaging kernel memory isolation barrier',
        effect: 'breach',
        bgScene: 'firewallMesh',
        durationSec: 6.5,
        mood: 'DEFENSE',
        seqTitle: 'KERNEL MEMORY CONTAINMENT',
        expression: 'ISOLATING ENCLAVE PAGE 0x7F40 // SHIELD ARMED',
        terminalLines: ['[SEC] Locking DMA page guard on 0x7F40...', '[OK // VERIFIED] Unverified trampoline quarantined'],
      },
      {
        label: 'BIO-AUTH CHECK',
        tone: 'ghost',
        responseText: 'Launching biometric clearance iris scanner',
        effect: 'spawn:bioAuth',
        bgScene: 'neuralField',
        durationSec: 6.0,
        mood: 'ANALYZING',
        seqTitle: 'BIOMETRIC CLEARANCE VERIFY',
        expression: 'RUNNING NEURAL IRIS CLEARANCE AUTHENTICATION',
        terminalLines: ['[AUTH] Initiating retinal biometric handshake...', '[OK // VERIFIED] Operator clearance OMEGA-7 confirmed'],
      },
    ],
  },
  {
    id: 'mesh-topology-morph',
    code: 'REQ-1140',
    severity: 'INFO',
    title: 'HOLOGRAPHIC SCHEMATIC RE-SYNTHESIS',
    body: 'Adaptive architecture mapper synthesized an updated low-jitter routing topology for APAC-NE photonic cores. Apply visual schematic overlay?',
    meta: ['REGION: APAC-NE', 'CORES: 64', 'JITTER: 0.2ms'],
    ttlSec: 15,
    actions: [
      {
        label: 'MORPH GRAPHICS',
        tone: 'primary',
        responseText: 'Swooping all active telemetry diagrams & scans',
        effect: 'cycle-graphics',
        bgScene: 'neuralField',
        durationSec: 6.5,
        mood: 'ENGAGED',
        seqTitle: 'TOPOLOGY MATRIX RE-SYNTHESIS',
        expression: 'RESYNTHESIZING 64-CORE PHOTONIC MESH TOPOLOGY',
        terminalLines: ['[ARCH] Applying low-jitter routing schematic...', '[OK // VERIFIED] All telemetry views synchronized'],
      },
      {
        label: 'OPEN 3D VECTOR',
        tone: 'ghost',
        responseText: 'Spawning 3D volumetric vector scanner',
        effect: 'spawn:wireframe3d',
        bgScene: 'warpTunnel',
        durationSec: 6.0,
        mood: 'ANALYZING',
        seqTitle: '3D VOLUMETRIC MESH SCAN',
        expression: 'DEPLOYING 3D TOROIDAL & TERRAIN VECTOR SCANNER',
        terminalLines: ['[GEO] Initializing 3D volumetric scanner...', '[OK // VERIFIED] Vector mesh calibrated'],
      },
    ],
  },
  {
    id: 'entropy-harvest',
    code: 'REQ-4905',
    severity: 'INFO',
    title: 'VACUUM ENTROPY HARVEST COMPLETE',
    body: 'Hardware TRNG pool saturated at 256.00 bits/byte. Ready to inject fresh entropy seed into active cryptographic pipelines and telemetry decoders.',
    meta: ['ENTROPY: 1.000', 'POOL: 64MiB', 'TRNG: READY'],
    ttlSec: 15,
    actions: [
      {
        label: 'INJECT SEED',
        tone: 'primary',
        responseText: 'Fresh hardware entropy injected across mesh',
        effect: 'surge',
        bgScene: 'matrixRain',
        durationSec: 6.5,
        mood: 'OVERDRIVE',
        seqTitle: 'TRNG ENTROPY SEED INJECTION',
        expression: 'INJECTING 256-BIT HARDWARE ENTROPY ACROSS MESH',
        terminalLines: ['[TRNG] Injecting 64MiB saturated entropy seed...', '[OK // VERIFIED] All cipher pipelines re-seeded'],
      },
      {
        label: 'INSPECT PACKETS',
        tone: 'ghost',
        responseText: 'Opening live deep-packet inspector',
        effect: 'spawn:packetInspector',
        bgScene: 'orbitalRadar',
        durationSec: 6.0,
        mood: 'ANALYZING',
        seqTitle: 'DEEP PACKET INSPECTION',
        expression: 'CAPTURING ENCRYPTED QUIC-3 & TLS1.3 FRAMES',
        terminalLines: ['[DPI] Attaching wire-speed packet dissector...', '[OK // VERIFIED] Live frame capture streaming'],
      },
    ],
  },
];

export const DIAGRAM_BLUEPRINTS = [
  {
    name: 'QUANTUM_BUS // ARCH_V4',
    nodes: [
      { label: 'INGRESS_MUX', sub: '400GbE XDP', nx: 0.16, ny: 0.26, kind: 'io' },
      { label: 'SAT_DEMUX', sub: 'Ka-28GHz', nx: 0.16, ny: 0.74, kind: 'io' },
      { label: 'CRYPTO_HSM', sub: 'Ed448 / GCM', nx: 0.44, ny: 0.24, kind: 'sec' },
      { label: 'TENSOR_CORE', sub: 'FP8 Classify', nx: 0.44, ny: 0.72, kind: 'core' },
      { label: 'PHOTONIC_SW', sub: 'Zero-Copy', nx: 0.70, ny: 0.48, kind: 'core' },
      { label: 'VAULT_RING0', sub: 'Enclave 0x7F', nx: 0.88, ny: 0.28, kind: 'sec' },
      { label: 'UPLINK_TX', sub: '1.6T Mesh', nx: 0.88, ny: 0.72, kind: 'io' },
    ],
    links: [
      [0, 2], [0, 4], [1, 3], [1, 4], [2, 4], [3, 4], [4, 5], [4, 6], [2, 5],
    ],
  },
  {
    name: 'SUBSEA_PIPELINE // IXP_CORE',
    nodes: [
      { label: 'NYC_LANDING', sub: '400G Trunk', nx: 0.15, ny: 0.25, kind: 'io' },
      { label: 'LON_OPTIC', sub: '800G DWDM', nx: 0.15, ny: 0.75, kind: 'io' },
      { label: 'BGP_SOLVER', sub: 'Anycast v4', nx: 0.42, ny: 0.48, kind: 'core' },
      { label: 'SCRUB_GATE', sub: 'eBPF Drop', nx: 0.66, ny: 0.24, kind: 'sec' },
      { label: 'MERKLE_SYNC', sub: 'BLAKE3 Log', nx: 0.66, ny: 0.74, kind: 'sec' },
      { label: 'FRA_DECIX', sub: '1.6T Core', nx: 0.88, ny: 0.48, kind: 'core' },
    ],
    links: [
      [0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [3, 4],
    ],
  },
  {
    name: 'NEURAL_PIPELINE // SENTINEL',
    nodes: [
      { label: 'PCAP_TAP', sub: 'Ring Buffer', nx: 0.14, ny: 0.50, kind: 'io' },
      { label: 'FFT_EMBED', sub: 'Hann 128d', nx: 0.36, ny: 0.24, kind: 'core' },
      { label: 'ENTROPY_EST', sub: 'Shannon-256', nx: 0.36, ny: 0.76, kind: 'core' },
      { label: 'MAHALANOBIS', sub: 'Subspace', nx: 0.62, ny: 0.50, kind: 'core' },
      { label: 'ALERT_BUS', sub: 'Zero-Trust', nx: 0.86, ny: 0.26, kind: 'sec' },
      { label: 'TELEM_SINK', sub: 'AVX-512', nx: 0.86, ny: 0.74, kind: 'io' },
    ],
    links: [
      [0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [1, 4],
    ],
  },
  {
    name: 'ZERO_TRUST // ENCLAVE_MAP',
    nodes: [
      { label: 'EDGE_PROXY', sub: 'TLS 1.3', nx: 0.16, ny: 0.26, kind: 'io' },
      { label: 'ATTEST_KMS', sub: 'TPM 2.0', nx: 0.16, ny: 0.74, kind: 'sec' },
      { label: 'POLICY_PEP', sub: 'Ring-0 Hook', nx: 0.46, ny: 0.50, kind: 'sec' },
      { label: 'KEY_SHARD_A', sub: 'ZRH-01', nx: 0.76, ny: 0.22, kind: 'core' },
      { label: 'KEY_SHARD_B', sub: 'TYO-01', nx: 0.76, ny: 0.50, kind: 'core' },
      { label: 'KEY_SHARD_C', sub: 'IAD-09', nx: 0.76, ny: 0.78, kind: 'core' },
    ],
    links: [
      [0, 2], [1, 2], [2, 3], [2, 4], [2, 5], [0, 3], [1, 5],
    ],
  },
];

const RAND_POOL = [
  ['INGRESS_MUX', '400G XDP'],
  ['CRYPTO_HSM', 'Curve448'],
  ['TENSOR_CORE', 'FP8-AVX'],
  ['PHOTONIC_SW', 'Optical'],
  ['MERKLE_SYNC', 'BLAKE3'],
  ['VAULT_RING0', 'DMA Guard'],
  ['SAT_DEMUX', 'Ka-28GHz'],
  ['BGP_ANYCAST', 'AS64512'],
  ['TRNG_SEED', '256-bit'],
  ['EBPF_SCRUB', 'Line-Rate'],
  ['ORBITAL_TX', 'Laser-IX'],
  ['QUANTUM_LUT', 'Phase-01'],
  ['DOPPLER_PLL', 'Sub-kHz'],
  ['ENTROPY_GATE', '256b/B'],
];

export function generateRandomBlueprint() {
  const pool = [...RAND_POOL].sort(() => Math.random() - 0.5);
  const pick = (i) => pool[i % pool.length];
  const kinds = ['io', 'core', 'sec'];
  const layoutRoll = Math.floor(Math.random() * 4);
  const idNum = Math.floor(100 + Math.random() * 899);

  if (layoutRoll === 0) {
    // 3-tier mesh
    return {
      name: `SYNTH_MESH // GEN_${idNum}`,
      nodes: [
        { label: pick(0)[0], sub: pick(0)[1], nx: 0.16, ny: 0.26, kind: 'io' },
        { label: pick(1)[0], sub: pick(1)[1], nx: 0.16, ny: 0.74, kind: 'io' },
        { label: pick(2)[0], sub: pick(2)[1], nx: 0.48, ny: 0.22, kind: kinds[Math.floor(Math.random() * 3)] },
        { label: pick(3)[0], sub: pick(3)[1], nx: 0.48, ny: 0.52, kind: 'core' },
        { label: pick(4)[0], sub: pick(4)[1], nx: 0.48, ny: 0.80, kind: 'sec' },
        { label: pick(5)[0], sub: pick(5)[1], nx: 0.84, ny: 0.30, kind: 'sec' },
        { label: pick(6)[0], sub: pick(6)[1], nx: 0.84, ny: 0.72, kind: 'io' },
      ],
      links: [[0, 2], [0, 3], [1, 3], [1, 4], [2, 5], [3, 5], [3, 6], [4, 6], [2, 3]],
    };
  }

  if (layoutRoll === 1) {
    // Hub-and-spoke star
    return {
      name: `STAR_FABRIC // GEN_${idNum}`,
      nodes: [
        { label: pick(0)[0], sub: pick(0)[1], nx: 0.50, ny: 0.50, kind: 'core' },
        { label: pick(1)[0], sub: pick(1)[1], nx: 0.18, ny: 0.22, kind: 'io' },
        { label: pick(2)[0], sub: pick(2)[1], nx: 0.18, ny: 0.78, kind: 'io' },
        { label: pick(3)[0], sub: pick(3)[1], nx: 0.50, ny: 0.16, kind: 'sec' },
        { label: pick(4)[0], sub: pick(4)[1], nx: 0.82, ny: 0.22, kind: 'sec' },
        { label: pick(5)[0], sub: pick(5)[1], nx: 0.82, ny: 0.78, kind: 'io' },
        { label: pick(6)[0], sub: pick(6)[1], nx: 0.50, ny: 0.84, kind: 'sec' },
      ],
      links: [[1, 0], [2, 0], [3, 0], [0, 4], [0, 5], [0, 6], [1, 3], [4, 5]],
    };
  }

  if (layoutRoll === 2) {
    // Dual-rail pipeline
    return {
      name: `DUAL_RAIL // GEN_${idNum}`,
      nodes: [
        { label: pick(0)[0], sub: pick(0)[1], nx: 0.16, ny: 0.28, kind: 'io' },
        { label: pick(1)[0], sub: pick(1)[1], nx: 0.40, ny: 0.28, kind: 'core' },
        { label: pick(2)[0], sub: pick(2)[1], nx: 0.64, ny: 0.28, kind: 'sec' },
        { label: pick(3)[0], sub: pick(3)[1], nx: 0.86, ny: 0.28, kind: 'io' },
        { label: pick(4)[0], sub: pick(4)[1], nx: 0.16, ny: 0.72, kind: 'io' },
        { label: pick(5)[0], sub: pick(5)[1], nx: 0.40, ny: 0.72, kind: 'sec' },
        { label: pick(6)[0], sub: pick(6)[1], nx: 0.64, ny: 0.72, kind: 'core' },
        { label: pick(7)[0], sub: pick(7)[1], nx: 0.86, ny: 0.72, kind: 'io' },
      ],
      links: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [1, 5], [2, 6]],
    };
  }

  // Diamond gateway
  return {
    name: `GATE_MATRIX // GEN_${idNum}`,
    nodes: [
      { label: pick(0)[0], sub: pick(0)[1], nx: 0.14, ny: 0.50, kind: 'io' },
      { label: pick(1)[0], sub: pick(1)[1], nx: 0.38, ny: 0.22, kind: 'sec' },
      { label: pick(2)[0], sub: pick(2)[1], nx: 0.38, ny: 0.78, kind: 'core' },
      { label: pick(3)[0], sub: pick(3)[1], nx: 0.64, ny: 0.22, kind: 'core' },
      { label: pick(4)[0], sub: pick(4)[1], nx: 0.64, ny: 0.78, kind: 'sec' },
      { label: pick(5)[0], sub: pick(5)[1], nx: 0.86, ny: 0.50, kind: 'io' },
    ],
    links: [[0, 1], [0, 2], [1, 3], [2, 4], [1, 4], [2, 3], [3, 5], [4, 5]],
  };
}

const PROMPT_SUBJ = [
  'PHOTONIC PHASE-LOCK', 'RING-0 HYPERVISOR', 'SUBSPACE CARRIER', 'MERKLE QUORUM',
  'ORBITAL TRANSPONDER', 'TENSOR MANIFOLD', 'ZERO-TRUST ENCLAVE', 'ANYCAST BGP MATRIX',
];

const PROMPT_ISSUE = [
  'EXCEEDED HARMONIC JITTER THRESHOLD', 'REQUESTED EPHEMERAL KEY ATTESTATION',
  'DETECTED ENTROPY SPIKE IN SECTOR', 'REPORTED DOPPLER FRAME SKEW',
  'INITIATED CROSS-LINK HANDOVER', 'FLAGGED UNVERIFIED VECTOR BURST',
];

const PROMPT_EFFECTS = [
  {
    label: 'ALIGN VECTOR',
    tone: 'primary',
    responseText: 'Harmonic vector phase locked to nominal',
    effect: 'satlock',
    bgScene: 'orbitalRadar',
    durationSec: 6.5,
    mood: 'ENGAGED',
    seqTitle: 'VECTOR PHASE ALIGNMENT',
    expression: 'LOCKING ORBITAL HARMONIC VECTOR // LIDAR SWEEP ACTIVE',
    terminalLines: ['[VECTOR] Acquiring harmonic phase lock...', '[OK // VERIFIED] Azimuth deviation < 0.002°'],
  },
  {
    label: 'TRACE CORRIDOR',
    tone: 'primary',
    responseText: 'Launching multi-hop geodesic trace',
    effect: 'trace',
    bgScene: 'warpTunnel',
    durationSec: 6.5,
    mood: 'ANALYZING',
    seqTitle: 'PHOTONIC CORRIDOR TRACE',
    expression: 'TRACING HIGH-SPEED OPTICAL CONDUIT ACROSS RELAYS',
    terminalLines: ['[TRACE] Probing photonic subsea corridor...', '[OK // VERIFIED] Multi-hop path locked with 0% loss'],
  },
  {
    label: 'DECRYPT BLOCK',
    tone: 'primary',
    responseText: 'Opening live cipher verification deck',
    effect: 'decrypt',
    bgScene: 'matrixRain',
    durationSec: 6.5,
    mood: 'ANALYZING',
    seqTitle: 'QUANTUM CIPHER CASCADE',
    expression: 'RUNNING LIVE HARDWARE CIPHER DECRYPTION',
    terminalLines: ['[CRYPTO] Unfolding Curve448 key schedule...', '[OK // VERIFIED] Sector block unlocked'],
  },
  {
    label: 'SURGE UPLINK',
    tone: 'warn',
    responseText: 'Boosting photonic trunk capacity +220%',
    effect: 'surge',
    bgScene: 'warpTunnel',
    durationSec: 6.0,
    mood: 'OVERDRIVE',
    seqTitle: 'OPTICAL UPLINK OVERDRIVE',
    expression: 'ALLOCATING +220% PHOTONIC CONDUIT BANDWIDTH',
    terminalLines: ['[UPLINK] Engaging optical overdrive mode...', '[OK // VERIFIED] Conduit throughput boosted +220%'],
  },
  {
    label: 'CONTAIN SECTOR',
    tone: 'warn',
    responseText: 'Engaging XDP perimeter containment',
    effect: 'breach',
    bgScene: 'firewallMesh',
    durationSec: 6.5,
    mood: 'DEFENSE',
    seqTitle: 'HEX SHIELD CONTAINMENT',
    expression: 'DEPLOYING HEXAGONAL DEFENSE BARRIER // DEFLECTING',
    terminalLines: ['[SEC] Raising hexagonal XDP defense grid...', '[OK // VERIFIED] Anomalous sector contained'],
  },
  {
    label: 'MORPH GRAPHICS',
    tone: 'ghost',
    responseText: 'Resynthesizing active telemetry schematics',
    effect: 'cycle-graphics',
    bgScene: 'neuralField',
    durationSec: 6.5,
    mood: 'ENGAGED',
    seqTitle: 'SYNAPSE MESH RESYNTHESIS',
    expression: 'MORPHING NEURAL MANIFOLD & TELEMETRY TOPOLOGY',
    terminalLines: ['[SYNAPSE] Re-weighting telemetry manifold...', '[OK // VERIFIED] Visual subsystems synchronized'],
  },
  {
    label: 'SCAN BIOMETRICS',
    tone: 'ghost',
    responseText: 'Opening neural iris biometric scanner',
    effect: 'spawn:bioAuth',
    bgScene: 'neuralField',
    durationSec: 6.0,
    mood: 'ANALYZING',
    seqTitle: 'BIOMETRIC CLEARANCE SCAN',
    expression: 'VERIFYING OPERATOR RETINAL SIGNATURE // OMEGA-7',
    terminalLines: ['[AUTH] Scanning biometric iris vector...', '[OK // VERIFIED] Identity clearance confirmed'],
  },
];

export function generateProceduralPrompt() {
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const code = `REQ-${Math.floor(1000 + Math.random() * 8999)}`;
  const severity = pick(['INFO', 'WARN', 'CRITICAL']);
  const subj = pick(PROMPT_SUBJ);
  const issue = pick(PROMPT_ISSUE);
  const hubCode = pick(['NYC-01', 'FRA-07', 'TYO-01', 'LON-03', 'SIN-09', 'ZRH-01', 'SFO-04']);
  const sigma = (0.012 + Math.random() * 0.08).toFixed(3);
  const band = (18 + Math.random() * 24).toFixed(1);

  const shuffled = [...PROMPT_EFFECTS].sort(() => Math.random() - 0.5);
  const actions = shuffled.slice(0, Math.random() > 0.4 ? 3 : 2);

  return {
    id: `proc-${code}`,
    code,
    severity,
    title: `${subj} ${issue}`,
    body: `Telemetry arbiter on ${hubCode} observed ${sigma}σ residual variance across ${band} GHz optical channels. Select automated remediation policy or inspect subsystem state.`,
    meta: [`NODE: ${hubCode}`, `SKEW: ${sigma}σ`, `BAND: ${band}GHz`],
    ttlSec: 13 + Math.floor(Math.random() * 3),
    actions,
  };
}

export const TELEMETRY_CHANNELS = [
  { key: 'Q_FLUX', unit: 'TW', base: 4.82, jitter: 0.35, decimals: 2, warnHigh: 5.12 },
  { key: 'PHASE_SIG', unit: 'σ', base: 0.014, jitter: 0.009, decimals: 3, warnHigh: 0.021 },
  { key: 'SOLAR_KP', unit: 'Kp', base: 3.1, jitter: 0.8, decimals: 1, warnHigh: 3.7 },
  { key: 'RING0_LAT', unit: 'µs', base: 0.28, jitter: 0.11, decimals: 2, warnHigh: 0.37 },
  { key: 'KEY_EPOCH', unit: '/s', base: 1420, jitter: 180, decimals: 0, warnHigh: 1560 },
  { key: 'DOPPLER', unit: 'kHz', base: -4.18, jitter: 0.42, decimals: 2, warnHigh: -3.85 },
  { key: 'CRYO_K', unit: 'mK', base: 14.2, jitter: 0.9, decimals: 1, warnHigh: 14.9 },
  { key: 'LINK_SNR', unit: 'dB', base: 34.6, jitter: 1.4, decimals: 1, warnHigh: 35.8 },
  { key: 'PKT_DROP', unit: '%', base: 0.002, jitter: 0.003, decimals: 3, warnHigh: 0.004 },
  { key: 'OPTIC_TX', unit: 'dBm', base: 2.41, jitter: 0.18, decimals: 2, warnHigh: 2.55 },
  { key: 'ECC_ERR', unit: 'cnt', base: 0, jitter: 0, decimals: 0, warnHigh: 1 },
  { key: 'BUS_CLK', unit: 'GHz', base: 5.64, jitter: 0.08, decimals: 2, warnHigh: 5.70 },
  { key: 'ENTROPY_B', unit: 'b/B', base: 7.98, jitter: 0.03, decimals: 2, warnHigh: 8.00 },
  { key: 'EBPF_DROP', unit: 'kp/s', base: 42.6, jitter: 14.2, decimals: 1, warnHigh: 54.0 },
  { key: 'PHOTON_RX', unit: 'dBm', base: -6.4, jitter: 0.7, decimals: 1, warnHigh: -5.8 },
  { key: 'QUORUM_MS', unit: 'ms', base: 1.82, jitter: 0.45, decimals: 2, warnHigh: 2.18 },
  { key: 'AVX_TEMP', unit: '°C', base: 54.2, jitter: 4.1, decimals: 1, warnHigh: 57.5 },
  { key: 'ION_DRIFT', unit: 'm/s', base: 12.4, jitter: 2.8, decimals: 1, warnHigh: 14.6 },
  { key: 'RSA_QUEUE', unit: 'ops', base: 318, jitter: 64, decimals: 0, warnHigh: 370 },
  { key: 'XDP_RING', unit: '%', base: 64.5, jitter: 18.0, decimals: 1, warnHigh: 78.0 },
];

const GAUGE_LABEL_SETS = [
  ['COHERENCE', 'FLUX_PW', 'MARGIN_K'],
  ['PARITY_OK', 'OPTIC_TX', 'PHASE_LOCK'],
  ['ENTROPY', 'SAT_GAIN', 'THERMAL_OK'],
  ['QUORUM', 'XDP_LOAD', 'SIGNAL_Q'],
];

export function pickRandomTelemetryConfig() {
  const shuffled = [...TELEMETRY_CHANNELS].sort(() => Math.random() - 0.5);
  const gauges = GAUGE_LABEL_SETS[Math.floor(Math.random() * GAUGE_LABEL_SETS.length)];
  return {
    channels: shuffled.slice(0, 12),
    gaugeLabels: gauges,
  };
}
