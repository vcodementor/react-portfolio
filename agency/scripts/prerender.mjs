// Puts the page text into the built HTML, so it shows before scripts run and search engines can read it.
import { readFileSync, writeFileSync } from 'node:fs';
import { render } from '../dist/server/entry-server.js';

const file = new URL('../dist/client/index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
if (!html.includes('<!--ssr-outlet-->')) throw new Error('index.html lost its <!--ssr-outlet--> marker');
writeFileSync(file, html.replace('<!--ssr-outlet-->', () => render()));
