import {Config} from '@remotion/cli/config';
import fs from 'node:fs';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');

const candidateBrowsers = [
  process.env.CHROME_PATH,
  'C:\\Users\\SHIVAM KUMAR\\AppData\\Local\\ms-playwright\\chromium-1228\\chrome-win64\\chrome.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
].filter(Boolean) as string[];

const foundBrowser = candidateBrowsers.find((p) => fs.existsSync(p));
if (foundBrowser) {
  Config.setBrowserExecutable(foundBrowser);
}
