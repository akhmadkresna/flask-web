// The episode list for the dev tools, read from episodes.py so a new episode is checked without editing any tool.
import fs from 'node:fs';
export const EPISODES = [...fs.readFileSync(new URL('../episodes.py', import.meta.url), 'utf8').matchAll(/^ {8}"slug": "([^"]+)"/gm)].map((m) => m[1]);
