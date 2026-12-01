// Paws & Path MVP demo recording. One continuous browser context, recorded to video.
// Usage: node demo.mjs [sectionA,sectionB]   (no arg = full demo)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'http://localhost:3000';
const DIR = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const SHOTS = path.join(DIR, 'shots');
const VIDEO_DIR = path.join(DIR, 'video');
fs.rmSync(SHOTS, { recursive: true, force: true });
fs.mkdirSync(SHOTS, { recursive: true });
fs.mkdirSync(VIDEO_DIR, { recursive: true });
const only = process.argv[2] ? process.argv[2].split(',') : null;
const W = 1440, H = 900;

// Visible cursor + caption bar, re-created on every page load.
const overlayScript = () => {
  const install = () => {
    if (!document.body || document.getElementById('__demo_cursor')) return;
    const c = document.createElement('div');
    c.id = '__demo_cursor';
    c.style.cssText = 'position:fixed;z-index:2147483647;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(255,214,0,.55);border:2px solid #222;pointer-events:none;transition:transform .12s;left:-50px;top:-50px;box-shadow:0 0 0 3px rgba(255,255,255,.7)';
    document.body.appendChild(c);
    const cap = document.createElement('div');
    cap.id = '__demo_caption';
    cap.style.cssText = 'position:fixed;z-index:2147483646;left:50%;bottom:18px;transform:translateX(-50%);max-width:80%;padding:10px 22px;border-radius:999px;background:rgba(10,20,60,.86);color:#fff;font:600 18px/1.3 system-ui,Segoe UI,sans-serif;pointer-events:none;box-shadow:0 6px 20px rgba(0,0,0,.35);text-align:center;display:none';
    document.body.appendChild(cap);
    const saved = sessionStorage.getItem('__demo_caption');
    if (saved) { cap.textContent = saved; cap.style.display = 'block'; }
    const pos = JSON.parse(sessionStorage.getItem('__demo_pos') || 'null');
    if (pos) { c.style.left = pos[0] + 'px'; c.style.top = pos[1] + 'px'; }
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; sessionStorage.setItem('__demo_pos', JSON.stringify([e.clientX, e.clientY])); }, true);
    addEventListener('mousedown', () => { c.style.transform = 'scale(.6)'; c.style.background = 'rgba(255,80,0,.8)'; }, true);
    addEventListener('mouseup', () => { c.style.transform = ''; c.style.background = 'rgba(255,214,0,.55)'; }, true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install); else install();
  new MutationObserver(install).observe(document.documentElement, { childList: true, subtree: true });
};

const browser = await chromium.launch({ channel: 'chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=Translate'] });
const ctx = await browser.newContext({
  viewport: { width: W, height: H },
  recordVideo: only ? undefined : { dir: VIDEO_DIR, size: { width: W, height: H } },
  locale: 'en-US',
});
await ctx.addInitScript(overlayScript);
const page = await ctx.newPage();
page.setDefaultTimeout(8000);

let shotN = 0;
const log = [];
const t0 = Date.now();
const stamp = () => { const s = Math.round((Date.now() - t0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const wait = (ms) => page.waitForTimeout(ms);
async function shot(name) {
  const f = `${String(++shotN).padStart(3, '0')}_${name}.png`;
  await page.screenshot({ path: path.join(SHOTS, f) }).catch(() => {});
}
async function caption(text) {
  log.push(`${stamp()}  ${text}`);
  console.log(`[${stamp()}] ${text}`);
  await page.evaluate((t) => {
    sessionStorage.setItem('__demo_caption', t);
    const el = document.getElementById('__demo_caption');
    if (el) { el.textContent = t; el.style.display = t ? 'block' : 'none'; }
  }, text).catch(() => {});
}
async function moveTo(x, y) { await page.mouse.move(x, y, { steps: 18 }); await wait(250); }
async function click(target, opts = {}) {
  const loc = typeof target === 'string' ? page.locator(target).first() : target.first();
  await loc.scrollIntoViewIfNeeded({ timeout: opts.timeout ?? 8000 });
  const box = await loc.boundingBox({ timeout: opts.timeout ?? 8000 });
  if (!box) throw new Error('no box');
  await moveTo(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await wait(opts.after ?? 1200);
}
const btn = (name, exact) => page.getByRole('button', { name, exact });
const link = (name, exact) => page.getByRole('link', { name, exact });
async function type(loc, text) {
  await click(loc, { after: 200 });
  await loc.first().fill('');
  await loc.first().pressSequentially(text, { delay: 45 });
  await wait(400);
}
async function scrollPage(dy, steps = 6) {
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await wait(180); }
  await wait(600);
}
async function soft(name, fn) {
  try { await fn(); } catch (e) { console.log(`   !! ${name}: ${e.message.split('\n')[0]}`); await shot('FAIL_' + name.replace(/\W+/g, '_')); }
}
async function closePanel(escape = true) {
  for (let i = 0; i < 2; i++) {
    const c = page.getByRole('button', { name: /^close/i }).filter({ visible: true }).first();
    if (await c.isVisible().catch(() => false)) { await click(c, { after: 900, timeout: 2000 }).catch(() => {}); }
    else if (escape) { await page.keyboard.press('Escape'); await wait(500); }
  }
  await wait(600);
}
async function login(id, label, home) {
  await page.evaluate(() => { localStorage.removeItem('pawpaths_auth'); }).catch(() => {});
  await page.goto(`${BASE}/login`);
  await caption(`Log in as ${label}`);
  await wait(800);
  await type(page.locator('input[name=identifier]'), id);
  await type(page.locator('input[name=password]'), 'password');
  await click(page.locator('button[type=submit]'), { after: 300 });
  await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 20000 });
  if (home && new URL(page.url()).pathname !== home) await page.goto(BASE + home);
  await wait(2500);
}
async function logout() {
  const b = btn(/^log out$/i).filter({ visible: true });
  if (await b.first().isVisible().catch(() => false)) { await click(b, { after: 1500 }); }
  await page.evaluate(() => localStorage.removeItem('pawpaths_auth')).catch(() => {});
}
const run = (s) => !only || only.includes(s);
async function navTo(name) {
  const target = page.getByRole('link', { name, exact: true }).or(btn(name, true)).filter({ visible: true }).first();
  const href = await target.getAttribute('href').catch(() => null);
  await click(target, { after: 600 });
  if (href && new URL(page.url()).pathname !== href) { await wait(1500); if (new URL(page.url()).pathname !== href) await page.goto(BASE + href); }
  await page.waitForLoadState('networkidle').catch(() => {});
  await wait(2000);
}

// ───────────────────────────────── 1. PUBLIC SITE ─────────────────────────────
if (run('public')) {
  await page.goto(BASE);
  await wait(1500);
  await caption('Paws & Path: learn geography on an interactive 3D globe');
  await wait(3000); await shot('landing');
  await caption('Landing page: features, pricing plans and FAQ');
  await soft('scroll', async () => { await scrollPage(900); await wait(1200); await scrollPage(1100); await shot('landing_mid'); await wait(1000); await scrollPage(1300); await wait(1200); await scrollPage(1300); await shot('landing_pricing'); await wait(1000); });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' })); await wait(1500);
  await caption('Bilingual: switch between English and Vietnamese');
  await soft('lang', async () => { await click(btn('vi', true), { after: 2200 }); await shot('landing_vi'); await click(btn('en', true), { after: 1500 }); });
  await caption('Sign up: parents and schools register their own accounts');
  await soft('signup', async () => {
    await click(link(/^sign up$/i), { after: 2000 }); await shot('select_role');
    await click(page.locator('a[href="/register/parent"]'), { after: 1500 });
    await type(page.getByPlaceholder('Nguyen Van A'), 'Tran Thi Demo');
    await type(page.getByPlaceholder('ngvana@pawpaths.com'), 'demo.parent@example.com');
    await wait(1200); await shot('register_parent');
    await click(link(/change role/i), { after: 1200 });
    await click(page.locator('a[href="/register/school"]'), { after: 2000 }); await shot('register_school');
    await wait(1200);
  });
}

// ───────────────────────────────── 2. STUDENT ─────────────────────────────────
if (run('student')) {
  await login('student.demo', 'a Student', '/map');
  await caption('Daily login reward: a 7-day streak of Paw Coins and items');
  await wait(2500); await shot('student_reward');
  await soft('claim', async () => { await click(btn(/maybe later/i).locator('xpath=following-sibling::*[1]'), { after: 2500 }); await shot('student_claimed'); });
  await soft('whatsnew', async () => {
    await wait(1200);
    if (!(await page.getByText(/what's new/i).filter({ visible: true }).count())) await click(btn(/what's new/i), { after: 1500 });
    await caption("What's New: release notes for students");
    await wait(1500); await shot('student_whatsnew'); await closePanel();
  });
  await caption('Lobby: daily quests, streak shields and the companion pup');
  await wait(2500); await shot('student_lobby');
  await soft('pup', async () => { await click(btn(/puppy friend/i), { after: 2000 }); });
  await soft('quests', async () => { await click(btn(/check in: claim/i), { after: 2000 }); });

  await caption('Learn: 30+ short geography lessons with quick checks');
  await soft('learn', async () => {
    await click(btn(/^learn$/i).filter({ visible: true }), { after: 2000 }); await shot('student_learn');
    await click(btn(/what is geology/i), { after: 3000 }); await shot('student_lesson');
    for (let i = 0; i < 4; i++) {
      const next = btn(/^(start lesson|next)$/i).filter({ visible: true });
      if (await next.first().isVisible().catch(() => false)) { await click(next, { after: 2500 }); await shot('student_lesson_' + i); }
    }
    await closePanel();
  });
  await caption('Paw Coins shop: helpers, badges, frames, hats and backgrounds');
  await soft('shop', async () => {
    await click(btn(/^shop$/i).filter({ visible: true }), { after: 2000 });
    for (const tab of ['Badges', 'Frames', 'Hats', 'Backgrounds']) await click(page.getByRole('tab', { name: tab }), { after: 1300 });
    await shot('student_shop'); await closePanel();
  });
  await caption('Memory Quiz: spaced-repetition questions about what you discovered');
  await soft('quiz', async () => {
    await click(btn(/^quiz/i).filter({ visible: true }), { after: 2000 }); await shot('student_quiz');
    await click(btn(/start quiz/i), { after: 3000 }); await shot('student_quiz_q1');
    for (let q = 0; q < 2; q++) {
      await click(page.locator('[role=group] button').filter({ visible: true }).first(), { after: 2200 });
      await shot('student_quiz_answer' + q);
      const nx = page.locator('[role=dialog] button').filter({ hasText: /next|finish|result|continue/i }).filter({ visible: true });
      if (await nx.first().isVisible().catch(() => false)) await click(nx, { after: 2200 });
    }
    await shot('student_quiz_answer'); await closePanel(); await closePanel();
  });
  await caption('Memory Trip: drop a pin where you found each place');
  await soft('trip', async () => {
    await click(btn(/^memory trip/i).filter({ visible: true }), { after: 3500 }); await shot('student_trip');
    await click(btn(/start trip/i), { after: 3500 }); await shot('student_trip_q');
    await moveTo(1000, 470); await page.mouse.click(1000, 470); await wait(2500); await shot('student_trip_pin');
    await closePanel(); await closePanel();
  });
  await caption('Sticker album: collect facts and review them');
  await soft('album', async () => { await click(btn(/sticker album/i).filter({ visible: true }), { after: 2500 }); await shot('student_album'); await closePanel(); });
  await caption('Personalise: avatars and earned titles');
  await soft('avatar', async () => { await click(btn(/change avatar/i).filter({ visible: true }), { after: 2500 }); await shot('student_avatar'); await closePanel(); });
  await soft('title', async () => { await click(btn(/change title/i).filter({ visible: true }), { after: 2500 }); await shot('student_title'); await closePanel(); });

  await caption('Play: explore the world on a 3D globe');
  await soft('play', async () => { await click(btn(/play now/i), { after: 7000 }); await shot('game_globe'); });
  await soft('spin', async () => {
    await moveTo(760, 460); await page.mouse.down(); await page.mouse.move(600, 470, { steps: 30 }); await page.mouse.up(); await wait(2500);
    await moveTo(600, 470); await page.mouse.down(); await page.mouse.move(760, 460, { steps: 30 }); await page.mouse.up(); await wait(2500);
  });
  await caption('Click a country to fly in and see landmarks, wonders and lesson places');
  await soft('zoomin', async () => { await moveTo(720, 450); await page.mouse.click(720, 450); await wait(5000); await shot('game_country'); });
  await caption('Landmark cards: photo, facts, passport stamp and a 3D view');
  await soft('landmark', async () => {
    const lm = page.getByRole('button', { name: /open the (landmark|wonder)|angkor/i }).filter({ visible: true });
    if (await page.getByText(/view in 3d/i).filter({ visible: true }).count() === 0 && await lm.count()) await click(lm, { after: 3000 });
    await wait(2500); await shot('game_landmark');
  });
  await caption('Provinces: discover local plants, animals and minerals');
  await soft('province', async () => {
    await closePanel(false);
    const prov = page.getByRole('button', { name: /: \d+ of \d+ discovered/i }).filter({ visible: true });
    for (let i = 0; i < 4 && !(await prov.count()); i++) { await moveTo(780, 520); await page.mouse.wheel(0, -400); await wait(2500); }
    const named = prov.filter({ hasText: /siem reap/i });
    await click((await named.count()) ? named : prov, { after: 4500 });
    await shot('game_province');
    await page.mouse.wheel(0, 300); await wait(1500); await shot('game_province2');
  });
  await caption('Map styles: satellite, map, cartoon and pixel');
  await soft('styles', async () => {
    await closePanel(false);
    for (const s of ['Cartoon', 'Pixel', 'Map', 'Satellite']) { await click(btn(s, true).filter({ visible: true }), { after: 3000 }); await shot('game_style_' + s); }
  });
  await caption('Passport: collect a stamp for every country visited');
  await soft('passport', async () => { await click(btn(/open passport/i), { after: 3000 }); await shot('game_passport'); await closePanel(false); });
  await caption('Mastery tracks, advancements and the discovery book');
  await soft('mastery', async () => { await click(btn(/mastery tracks/i), { after: 3000 }); await shot('game_mastery'); await closePanel(false); });
  await soft('advancements', async () => { await click(btn(/^advancements/i), { after: 3000 }); await shot('game_adv'); await closePanel(false); });
  await soft('discovery', async () => { await click(btn(/discovery book/i), { after: 3000 }); await shot('game_discovery'); await closePanel(false); });
  await caption('Settings: graphics quality, weather layers and sound');
  await soft('settings', async () => { await click(btn('Settings', true), { after: 2500 }); await shot('game_settings'); await closePanel(false); });
  await caption('Mai, the in-game guide, explains what to do next');
  await soft('mai', async () => { await click(btn(/talk to mai/i), { after: 3500 }); await shot('game_mai'); await closePanel(false); });
  await page.evaluate(() => localStorage.removeItem('pawpaths_auth')).catch(() => {});
}

// ───────────────────────────────── 3. TEACHER ─────────────────────────────────
if (run('teacher')) {
  await login('teacher@pawspath.com', 'a Teacher', '/teacher-dashboard');
  await caption('Teacher dashboard: classes, assignments and quick links');
  await wait(2500); await shot('teacher_dash'); await scrollPage(600, 4); await scrollPage(-600, 4);
  await caption('Classes: roster, attendance and feedback, plus live map sessions');
  await soft('classes', async () => {
    await navTo('Classes'); await shot('teacher_classes');
    await click(btn(/^attendance$/i), { after: 2500 }); await shot('teacher_attendance'); await closePanel();
    await click(btn(/send feedback to demo student/i), { after: 2500 }); await shot('teacher_feedback'); await closePanel();
  });
  await caption('3D map slideshow for teaching in class');
  await soft('3dmap', async () => {
    await navTo('3D map'); await wait(3000); await shot('teacher_3dmap');
    await click(btn(/next slide/i), { after: 4000 }); await shot('teacher_3dmap_2');
    await click(btn(/asia: the largest continent/i), { after: 4500 }); await shot('teacher_3dmap_asia');
  });
  await caption('Assignments: create, filter, search and export to CSV');
  await soft('assignments', async () => {
    await navTo('Assignments'); await shot('teacher_assign');
    for (const f of ['Active', 'Closed', 'All']) await click(btn(f, true), { after: 1000 });
    await click(btn(/create assignment/i), { after: 2500 }); await shot('teacher_assign_create');
    await closePanel();
  });
  await caption('Student directory with search and feedback');
  await soft('students', async () => { await navTo('Students'); await type(page.getByPlaceholder(/search by name/i), 'Demo'); await wait(1500); await shot('teacher_students'); });
  await caption('Teacher and school profiles');
  await soft('profiles', async () => { await navTo('Teacher profile'); await shot('teacher_profile'); await scrollPage(600, 4); await navTo('School profile'); await shot('teacher_school'); });
  await logout();
}

// ───────────────────────────────── 4. SCHOOL ──────────────────────────────────
if (run('school')) {
  await login('school@pawspath.com', 'a School administrator', '/school');
  await caption('School dashboard: overview of students, classes and teachers');
  await wait(2500); await shot('school_dash');
  await caption('Classes: create classes and see class details');
  await soft('classes', async () => {
    await navTo('Classes'); await shot('school_classes');
    await click(btn(/view details for class 8a/i), { after: 2500 }); await shot('school_class_detail');
    await navTo('Classes'); await click(btn(/new class/i), { after: 2500 }); await shot('school_new_class');
  });
  await caption('Teachers: invite and manage the teaching staff');
  await soft('teachers', async () => { await navTo('Teachers'); await shot('school_teachers'); await click(btn(/add teacher/i), { after: 2000 }); await shot('school_add_teacher'); await closePanel(); });
  await caption('Students: add students manually or import a list');
  await soft('students', async () => { await navTo('Students'); await shot('school_students'); await click(btn(/add student/i), { after: 2000 }); await shot('school_add_student'); await closePanel(); });
  await caption('Subscription: school plans with VNPay checkout');
  await soft('sub', async () => { await navTo('Subscription'); await wait(1000); await shot('school_sub'); await scrollPage(500, 4); });
  await caption('School profile and billing details');
  await soft('profile', async () => { await navTo('School profile'); await shot('school_profile'); });
  await logout();
}

// ───────────────────────────────── 5. PARENT ──────────────────────────────────
if (run('parent')) {
  await login('parent@pawspath.com', 'a Parent', '/parent');
  await caption("Parent dashboard: each child's progress and daily screen-time limit");
  await wait(2500); await shot('parent_children');
  await soft('limit', async () => { const s = page.locator('select').first(); await click(s, { after: 300 }); await s.selectOption({ index: 2 }); await wait(1500); await page.keyboard.press('Escape'); });
  await soft('scroll', async () => { await scrollPage(600, 4); await shot('parent_children2'); await scrollPage(-600, 4); });
  await caption('Reports: learning reports for each child');
  await soft('reports', async () => { await navTo('Reports'); await shot('parent_reports'); await scrollPage(600, 4); });
  await caption('Subscription: Premium monthly and yearly plans');
  await soft('sub', async () => { await navTo('Subscription'); await shot('parent_sub'); });
  await caption('Profile: account details, linked children and notifications');
  await soft('profile', async () => { await navTo('Profile'); await shot('parent_profile'); await scrollPage(700, 5); await shot('parent_profile2'); });
  await logout();
}

// ───────────────────────────────── 6. ADMIN ───────────────────────────────────
if (run('admin')) {
  await login('admin@pawspath.com', 'an Admin', '/admin');
  await caption('Admin: feature usage analytics across all roles');
  await wait(2500); await shot('admin');
  await soft('ranges', async () => {
    for (const r of ['30 days', '90 days']) await click(btn(r, true), { after: 1500 });
    for (const a of ['Lobby', 'Map HUD', 'Map', 'Settings', 'All']) { await click(btn(a, true), { after: 1500 }); }
    await shot('admin_filtered');
    const s = page.locator('select').first(); await click(s, { after: 300 }); await s.selectOption({ label: 'Student' }); await wait(1500); await page.keyboard.press('Escape');
    await scrollPage(600, 4); await shot('admin_scrolled');
  });
  await caption('Thanks for watching: Paws & Path');
  await wait(3000);
  await logout();
}

await caption('');
const video = page.video();
await ctx.close();
await browser.close();
if (video) {
  const src = await video.path();
  const dest = path.join(VIDEO_DIR, 'paws-path-mvp-demo.webm');
  fs.copyFileSync(src, dest);
  console.log('VIDEO ' + dest);
}
fs.writeFileSync(path.join(DIR, 'chapters.txt'), log.join('\n'));
console.log('done in ' + stamp());
