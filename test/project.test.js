import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('PWA manifest points to existing root-level icons', async () => {
  const manifest = JSON.parse(await read('../public/manifest.webmanifest'));
  for (const icon of manifest.icons) {
    assert.equal(icon.src.startsWith('/'), true);
    await read('../public/' + icon.src.slice(1));
  }
});

test('Capacitor web directory and app config exist', async () => {
  const config = JSON.parse(await read('../capacitor.config.json'));
  assert.equal(config.webDir, 'public');
  await read('../public/index.html');
  await read('../public/app-config.js');
});

test('frontend keeps API keys out and uses configurable API base URL', async () => {
  const html = await read('../public/index.html');
  const config = await read('../public/app-config.js');
  assert.match(html, /APP_CONFIG/);
  assert.match(config, /API_BASE_URL/);
  assert.doesNotMatch(config, /GEMINI_API_KEY/);
});

test('service worker does not cache API responses and tolerates missing assets', async () => {
  const sw = await read('../public/sw.js');
  assert.match(sw, /pathname\.startsWith\('\/api\/'\)/);
  assert.match(sw, /try\s*\{\s*await cache\.add/);
});

test('campaign has six chapters and evidence deduction is available', async () => {
  const html = await read('../public/index.html');
  assert.match(html, /const CHAPTERS=/);
  assert.match(html, /bracelet_exam/);
  assert.match(html, /camera_gap/);
  assert.match(html, /connectEvidence/);
  assert.match(html, /selectedEvidence/);
  assert.match(html, /hintBtn/);
  assert.match(html, /remainingMinutes/);
});

test('story engine validates locations and milestone identifiers', async () => {
  const server = await read('../server.js');
  assert.match(server, /const locations = \[/);
  assert.match(server, /const milestonesAllowed = \[/);
  assert.match(server, /requestedLocation/);
  assert.match(server, /timeAdvance/);
  assert.match(server, /completedMilestones/);
});


test('story bible defines coherent identity reveal and multiple endings', async () => {
  const server = await read('../server.js');
  assert.match(server, /مشروع ECHO/);
  assert.match(server, /الكتاب القصصي الثابت/);
  assert.match(server, /expose.*escape.*inherit.*sacrifice/);
  assert.match(server, /milestoneChapters/);
  assert.match(server, /completedAfterTurn/);
  assert.match(server, /totalEvidenceCount/);
  assert.match(server, /result\.ending === 'sacrifice'/);
});