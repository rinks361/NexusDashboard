import { createCodeTerminalWindow } from './codeTerminal.js';
import { createTelemetryGraphsWindow } from './telemetryGraphs.js';
import { createNetworkTopologyWindow } from './networkTopology.js';
import { createWireframe3dWindow } from './wireframe3d.js';
import { createHexMemoryWindow } from './hexMemory.js';
import { createRadarSweepWindow } from './radarSweep.js';
import { createSystemLogsWindow } from './systemLogs.js';
import { createSystemDiagramWindow } from './systemDiagram.js';
import { createAnalyticsGraphsWindow } from './analyticsGraphs.js';
import { createOrbitalTelemetryWindow } from './orbitalTelemetry.js';
import { createSignalWaterfallWindow } from './signalWaterfall.js';

export const WINDOW_REGISTRY = {
  codeTerminal: {
    type: 'codeTerminal',
    title: 'KERNEL // CODE_STREAM',
    shortDesc: 'Live syntax code & CLI shell',
    create: createCodeTerminalWindow,
  },
  systemDiagram: {
    type: 'systemDiagram',
    title: 'SCHEMATIC // ARCH_MAP',
    shortDesc: 'Interactive circuit & bus diagrams',
    create: createSystemDiagramWindow,
  },
  analyticsGraphs: {
    type: 'analyticsGraphs',
    title: 'ANALYTICS // DATA_LAB',
    shortDesc: 'Flux, heatmap, radar & clusters',
    create: createAnalyticsGraphsWindow,
  },
  orbitalTelemetry: {
    type: 'orbitalTelemetry',
    title: 'TELEMETRY // ORB_DECK',
    shortDesc: 'Arc gauges, attitude & feeds',
    create: createOrbitalTelemetryWindow,
  },
  signalWaterfall: {
    type: 'signalWaterfall',
    title: 'RF_SPEC // WATERFALL',
    shortDesc: 'RF spectrogram & 64-QAM plot',
    create: createSignalWaterfallWindow,
  },
  telemetryGraphs: {
    type: 'telemetryGraphs',
    title: 'TELEMETRY // VEC_OSC',
    shortDesc: 'Oscilloscope, FFT & splines',
    create: createTelemetryGraphsWindow,
  },
  networkTopology: {
    type: 'networkTopology',
    title: 'NET_MESH // TOPOLOGY',
    shortDesc: 'Interactive node packet graph',
    create: createNetworkTopologyWindow,
  },
  wireframe3d: {
    type: 'wireframe3d',
    title: 'GEO_SCAN // 3D_VECTOR',
    shortDesc: '3D terrain, orbital & lattice',
    create: createWireframe3dWindow,
  },
  hexMemory: {
    type: 'hexMemory',
    title: 'MEM_DUMP // HEX_CORE',
    shortDesc: 'Interactive sector hex decrypt',
    create: createHexMemoryWindow,
  },
  radarSweep: {
    type: 'radarSweep',
    title: 'RADAR // POLAR_SCAN',
    shortDesc: 'Polar sweep & target lock',
    create: createRadarSweepWindow,
  },
  systemLogs: {
    type: 'systemLogs',
    title: 'SYS_MON // DAEMON_LOG',
    shortDesc: 'Hardware meters & live logs',
    create: createSystemLogsWindow,
  },
};
