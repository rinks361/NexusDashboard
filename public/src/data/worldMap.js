// Simplified authentic global continent/island coastlines in [lon, lat] degrees
export const CONTINENTS = [
  // North & Central America
  [
    [-168, 65], [-162, 71], [-152, 71], [-140, 70], [-128, 70], [-115, 69],
    [-98, 69], [-85, 68], [-78, 63], [-64, 60], [-56, 52], [-64, 46],
    [-70, 42], [-75, 36], [-81, 31], [-80, 25], [-83, 29], [-89, 30],
    [-96, 28], [-97, 22], [-90, 21], [-87, 16], [-83, 10], [-78, 8],
    [-81, 9], [-86, 12], [-93, 15], [-105, 19], [-110, 24], [-116, 32],
    [-122, 37], [-125, 48], [-134, 57], [-148, 60], [-161, 56], [-166, 61],
    [-168, 65],
  ],
  // Greenland
  [
    [-54, 60], [-52, 68], [-64, 76], [-48, 82], [-22, 82], [-18, 75],
    [-26, 69], [-42, 62], [-54, 60],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-52, 5], [-49, 0], [-35, -6],
    [-38, -14], [-41, -22], [-48, -28], [-54, -34], [-62, -40], [-67, -46],
    [-68, -54], [-73, -53], [-75, -45], [-72, -35], [-71, -22], [-77, -12],
    [-81, -5], [-79, 2], [-78, 9],
  ],
  // UK & Ireland
  [
    [-6, 50], [-5, 55], [-6, 58], [-2, 58], [1, 53], [1, 51], [-6, 50],
  ],
  // Continental Europe & Scandinavia
  [
    [-9, 37], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [9, 57],
    [11, 58], [5, 61], [10, 65], [18, 69], [28, 71], [32, 69], [28, 65],
    [22, 60], [28, 60], [22, 57], [19, 54], [14, 54], [20, 52], [29, 46],
    [28, 41], [23, 38], [18, 40], [16, 38], [12, 42], [9, 44], [4, 43],
    [0, 39], [-5, 36], [-9, 37],
  ],
  // Africa
  [
    [-17, 15], [-16, 23], [-9, 32], [-5, 36], [10, 37], [15, 32],
    [25, 32], [33, 31], [36, 24], [42, 13], [51, 12], [47, 3],
    [40, -5], [40, -15], [35, -24], [29, -32], [19, -35], [15, -27],
    [12, -16], [12, -6], [9, 4], [2, 6], [-8, 5], [-14, 10], [-17, 15],
  ],
  // Madagascar
  [
    [44, -25], [44, -18], [49, -12], [50, -17], [47, -25], [44, -25],
  ],
  // Eurasia (Middle East, India, Russia, East & SE Asia)
  [
    [32, 41], [41, 43], [48, 46], [55, 52], [62, 66], [72, 72],
    [94, 75], [116, 73], [140, 72], [170, 69], [178, 65], [162, 59],
    [156, 51], [142, 53], [135, 44], [129, 35], [126, 38], [122, 39],
    [121, 31], [118, 24], [109, 20], [108, 12], [104, 2], [100, 7],
    [98, 15], [91, 22], [85, 19], [79, 9], [73, 18], [68, 24],
    [60, 25], [56, 26], [51, 29], [58, 22], [52, 16], [44, 13],
    [39, 22], [35, 31], [36, 36], [28, 37], [28, 41], [32, 41],
  ],
  // Japan
  [
    [130, 31], [132, 34], [138, 35], [141, 40], [144, 44], [141, 45],
    [139, 40], [136, 36], [130, 33], [130, 31],
  ],
  // Sumatra / Java / Borneo
  [
    [95, 5], [102, 1], [106, -6], [114, -8], [104, -5], [98, 1], [95, 5],
  ],
  [
    [109, -3], [117, -3], [118, 5], [113, 4], [109, 1], [109, -3],
  ],
  // New Guinea
  [
    [132, -2], [141, -3], [150, -9], [142, -9], [135, -5], [132, -2],
  ],
  // Australia
  [
    [114, -22], [122, -17], [130, -12], [136, -12], [137, -15], [142, -11],
    [146, -18], [153, -26], [151, -34], [145, -38], [138, -36], [131, -32],
    [122, -34], [115, -34], [114, -26], [114, -22],
  ],
  // New Zealand
  [
    [167, -46], [171, -43], [175, -38], [178, -37], [174, -41], [169, -46], [167, -46],
  ],
  // Antarctica Rim
  [
    [-180, -73], [-140, -74], [-100, -72], [-62, -64], [-45, -75], [0, -70],
    [45, -68], [90, -67], [135, -67], [170, -72], [180, -73],
  ],
];

export const CYBER_HUBS = [
  { id: 'nyc', code: 'NYC-01', name: 'NEW YORK // NEXUS', lat: 40.71, lon: -74.01, ip: '198.51.100.14', region: 'US-EAST', sector: 'FIN-GRID', threatLevel: 'ELEVATED', uplink: '400G', asn: 'AS64512' },
  { id: 'sfo', code: 'SFO-04', name: 'SAN FRANCISCO // BAY', lat: 37.77, lon: -122.42, ip: '203.0.113.42', region: 'US-WEST', sector: 'AI-CORE', threatLevel: 'NOMINAL', uplink: '800G', asn: 'AS64519' },
  { id: 'iad', code: 'IAD-09', name: 'ASHBURN // BACKBONE', lat: 39.04, lon: -77.49, ip: '198.51.100.99', region: 'US-EAST', sector: 'IXP-ROOT', threatLevel: 'GUARDED', uplink: '1.2T', asn: 'AS64501' },
  { id: 'yyz', code: 'YYZ-02', name: 'TORONTO // SHIELD', lat: 43.65, lon: -79.38, ip: '192.0.2.88', region: 'NA-NORTH', sector: 'CRYPTO-RELAY', threatLevel: 'NOMINAL', uplink: '200G', asn: 'AS64522' },
  { id: 'gru', code: 'GRU-02', name: 'SAO PAULO // NODE', lat: -23.55, lon: -46.63, ip: '203.0.113.107', region: 'SA-EAST', sector: 'SUBSEA-IX', threatLevel: 'GUARDED', uplink: '400G', asn: 'AS64531' },
  { id: 'lon', code: 'LON-03', name: 'LONDON // THAMES', lat: 51.51, lon: -0.13, ip: '192.0.2.33', region: 'EU-WEST', sector: 'QUANTUM-GW', threatLevel: 'ELEVATED', uplink: '800G', asn: 'AS64540' },
  { id: 'fra', code: 'FRA-07', name: 'FRANKFURT // DE-CIX', lat: 50.11, lon: 8.68, ip: '198.51.100.77', region: 'EU-CENT', sector: 'CORE-SWITCH', threatLevel: 'HIGH', uplink: '1.6T', asn: 'AS64544' },
  { id: 'zrh', code: 'ZRH-01', name: 'ZURICH // VAULT', lat: 47.37, lon: 8.54, ip: '203.0.113.19', region: 'EU-ALP', sector: 'ZERO-TRUST', threatLevel: 'NOMINAL', uplink: '400G', asn: 'AS64548' },
  { id: 'ams', code: 'AMS-05', name: 'AMSTERDAM // MESH', lat: 52.37, lon: 4.90, ip: '192.0.2.115', region: 'EU-NORTH', sector: 'BGP-OPTIC', threatLevel: 'GUARDED', uplink: '800G', asn: 'AS64551' },
  { id: 'kef', code: 'KEF-06', name: 'REYKJAVIK // GEO-COLD', lat: 64.15, lon: -21.94, ip: '198.51.100.201', region: 'ARC-SAT', sector: 'ORBITAL-RX', threatLevel: 'NOMINAL', uplink: '200G', asn: 'AS64559' },
  { id: 'arn', code: 'ARN-02', name: 'STOCKHOLM // BALTIC', lat: 59.33, lon: 18.07, ip: '203.0.113.64', region: 'EU-NORD', sector: 'SIG-INT', threatLevel: 'GUARDED', uplink: '400G', asn: 'AS64563' },
  { id: 'tlv', code: 'TLV-08', name: 'TEL AVIV // SENTINEL', lat: 32.08, lon: 34.78, ip: '192.0.2.172', region: 'ME-WEST', sector: 'SEC-OPS', threatLevel: 'HIGH', uplink: '400G', asn: 'AS64570' },
  { id: 'jnb', code: 'JNB-04', name: 'JOHANNESBURG // RELAY', lat: -26.20, lon: 28.05, ip: '198.51.100.155', region: 'AF-SOUTH', sector: 'SAT-UPLINK', threatLevel: 'NOMINAL', uplink: '200G', asn: 'AS64575' },
  { id: 'bom', code: 'BOM-04', name: 'MUMBAI // GATEWAY', lat: 19.08, lon: 72.88, ip: '203.0.113.211', region: 'IN-WEST', sector: 'OCEAN-FIBER', threatLevel: 'GUARDED', uplink: '800G', asn: 'AS64580' },
  { id: 'sin', code: 'SIN-09', name: 'SINGAPORE // STRAIT', lat: 1.35, lon: 103.82, ip: '198.51.100.89', region: 'APAC-SE', sector: 'ROUTING-HUB', threatLevel: 'ELEVATED', uplink: '1.2T', asn: 'AS64585' },
  { id: 'tyo', code: 'TYO-01', name: 'TOKYO // SHINJUKU', lat: 35.68, lon: 139.77, ip: '203.0.113.7', region: 'APAC-NE', sector: 'PHOTONIC-IX', threatLevel: 'ELEVATED', uplink: '1.6T', asn: 'AS64590' },
  { id: 'icn', code: 'ICN-05', name: 'SEOUL // HYPER-NET', lat: 37.57, lon: 126.98, ip: '192.0.2.205', region: 'APAC-NE', sector: 'NEURAL-GRID', threatLevel: 'NOMINAL', uplink: '800G', asn: 'AS64593' },
  { id: 'syd', code: 'SYD-03', name: 'SYDNEY // SOUTHERN', lat: -33.87, lon: 151.21, ip: '198.51.100.240', region: 'OCEANIA', sector: 'DEEP-SPACE', threatLevel: 'NOMINAL', uplink: '400G', asn: 'AS64599' },
];

export function randomHub(excludeId = null) {
  const pool = excludeId ? CYBER_HUBS.filter((h) => h.id !== excludeId) : CYBER_HUBS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function randomTraceRoute(hops = 5) {
  const available = [...CYBER_HUBS];
  const chain = [];
  for (let i = 0; i < Math.min(hops, available.length); i++) {
    const idx = Math.floor(Math.random() * available.length);
    chain.push(available.splice(idx, 1)[0]);
  }
  return chain;
}
