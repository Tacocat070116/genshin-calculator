const { spawnSync } = require('node:child_process');
const path = require('node:path');

// These upstream suites require a real Dawn/WebGPU device. They remain
// available via npm test / npm run test:gpu and are not reported as verified
// by CPU-only CI. GPU planning, shader generation, and mock-device suites run.
const deviceSuites = [
  'gpuFusedNode', 'gpuRotationOptimizer', 'artifactActionRV',
  'artifactActionPredictor', 'artifactActionProjection', 'prepPoolDawn',
];
const pattern = `[/\\\\](${deviceSuites.join('|')})\\.test\\.js$`;
console.log(`CPU CI: ${deviceSuites.length} physical WebGPU suites are excluded (see README).`);
const result = spawnSync(process.execPath, [
  '--experimental-vm-modules',
  path.resolve(__dirname, '../node_modules/jest/bin/jest.js'),
  '--runInBand', '--testPathIgnorePatterns', pattern,
  ...process.argv.slice(2),
], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exit(result.status ?? 1);
