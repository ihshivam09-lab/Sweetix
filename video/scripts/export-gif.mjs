import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const inputMp4 = path.join(root, 'out', 'sweetix-launch-1080p.mp4');
const palettePng = path.join(root, 'out', 'tmp-palette.png');
const outputGif = path.join(root, 'out', 'sweetix-teaser.gif');

const ffmpegBin = path.join(
  root,
  'node_modules',
  '@remotion',
  'compositor-win32-x64-msvc',
  process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg'
);
const ffprobeBin = path.join(
  root,
  'node_modules',
  '@remotion',
  'compositor-win32-x64-msvc',
  process.platform === 'win32' ? 'ffprobe.exe' : 'ffprobe'
);

if (!fs.existsSync(inputMp4)) {
  throw new Error(`Missing rendered MP4: ${inputMp4}`);
}

console.log('Probing 1080p MP4...');
execFileSync(
  ffprobeBin,
  [
    '-v',
    'error',
    '-show_entries',
    'format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,sample_rate,channels',
    '-of',
    'default=noprint_wrappers=1',
    inputMp4,
  ],
  {stdio: 'inherit'}
);

console.log('Generating high-quality Slack GIF teaser (out/sweetix-teaser.gif)...');
try {
  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-ss',
      '38.6',
      '-t',
      '6.2',
      '-i',
      inputMp4,
      '-r',
      '12',
      '-vf',
      'scale=640:-1:flags=lanczos,palettegen=max_colors=128',
      palettePng,
    ],
    {stdio: 'inherit'}
  );
  execFileSync(
    ffmpegBin,
    [
      '-y',
      '-ss',
      '38.6',
      '-t',
      '6.2',
      '-i',
      inputMp4,
      '-i',
      palettePng,
      '-r',
      '12',
      '-lavfi',
      'scale=640:-1:flags=lanczos[x];[x][1:v]paletteuse=dither=bayer:bayer_scale=3',
      outputGif,
    ],
    {stdio: 'inherit'}
  );
} finally {
  if (fs.existsSync(palettePng)) {
    fs.unlinkSync(palettePng);
  }
}

const stats = fs.statSync(outputGif);
console.log(`GIF teaser ready: ${outputGif} (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`);
