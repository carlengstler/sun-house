// Exports art/sun-house.blend to www/models/sun-house.glb using Blender in the background:
//   npm run models
// Save the .blend in Blender first. Set BLENDER=<path to blender.exe> to choose a Blender version.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');

function findBlender() {
  if (process.env.BLENDER) return process.env.BLENDER;
  const base = 'C:\\Program Files\\Blender Foundation';
  if (fs.existsSync(base)) {
    const versions = fs.readdirSync(base).filter(d => fs.existsSync(path.join(base, d, 'blender.exe')))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (versions.length) return path.join(base, versions[versions.length - 1], 'blender.exe');
  }
  if (fs.existsSync('/Applications/Blender.app')) return '/Applications/Blender.app/Contents/MacOS/Blender';
  return 'blender';
}

const blender = findBlender();
const blend = path.join(root, 'art', 'sun-house.blend');
const glb = path.join(root, 'www', 'models', 'sun-house.glb');
console.log(`Blender: ${blender}`);
const r = spawnSync(blender, ['--background', blend, '--python', path.join(__dirname, 'export_glb.py'), '--', glb], { encoding: 'utf8' });
const lines = `${r.stdout || ''}${r.stderr || ''}`.split(/\r?\n/).filter(l => /Tiles found|WARNING|EXPORTED|Error|Traceback/.test(l));
console.log(lines.join('\n') || (r.error ? String(r.error) : 'No output from Blender'));
process.exit(lines.some(l => l.startsWith('EXPORTED')) ? 0 : 1);
