import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, {recursive: true});

const remotionCli = path.join(
  root,
  'node_modules',
  '@remotion',
  'cli',
  'remotion-cli.js'
);

const stills = [
  {name: 'still-1-hook.png', frame: 115},
  {name: 'still-2-brand.png', frame: 345},
  {name: 'still-3-desktop.png', frame: 540},
  {name: 'still-3b-desktop-checkout.png', frame: 690},
  {name: 'still-4-mobile-otp.png', frame: 815},
  {name: 'still-4b-mobile-status.png', frame: 1065},
  {name: 'still-5-outro.png', frame: 1265},
];

for (const still of stills) {
  const outPath = path.join(outDir, still.name);
  console.log(`Rendering ${still.name} @ frame ${still.frame}...`);
  execFileSync(
    process.execPath,
    [remotionCli, 'still', 'src/index.ts', 'SweetixLaunch', outPath, `--frame=${still.frame}`],
    {stdio: 'inherit'}
  );
}

console.log('All verification stills rendered.');
