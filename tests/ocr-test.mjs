// End-to-end OCR test for englishQuiz: loads the real page in headless Chrome, uploads photos from
// tests/fixtures/ and checks the rows the page produces. Covers both kinds of photos:
//   - "pairs": English words with their Hebrew next to them        (new-words-*.jpg)
//   - "list":  English-only word list, meanings come from translation (word-list-*.jpg)
// The translation service (MyMemory) is stubbed, so the test is fast, repeatable and doesn't hit the real API.
//
// Setup (once):   cd tests && npm install
// Run:            cd tests && npm run ocr              (everything)   |   node ocr-test.mjs wordbank|random|layout|back|tabs|streak|pairs|list|translation|practice|chooser|header|persist|learn|shop|box|phoneback|avatar   (pairs/list take a file-name part too: node ocr-test.mjs list quarter)
// Chrome:         set CHROME_PATH if Chrome/Edge isn't in a default location.
//
// The photos in tests/fixtures/ are git-ignored on purpose (copyrighted workbook pages).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');   // the englishQuiz folder (what the test server serves at /)

const FIXTURES = {
  pairs: [{
    file: 'new-words-page29.jpg',
    // Hebrew is taken verbatim from the photo, commas included.
    pairs: {
      sweet: 'מתוק', July: 'יולי', candy: 'ממתק', everyone: 'כולם', then: 'אז', date: 'תאריך',
      flour: 'קמח', outside: 'בחוץ, החוצה', throw: 'לזרוק', do: 'לעשות, פועל עזר בהווה',
      give: 'לתת', ready: 'מוכן',
    },
  }, {
    // the same page sent over WhatsApp: smaller, a little tilted (the top row sits above the rest), small Hebrew.
    // Not every letter is read right: at least `atLeast` words, these exact pairs, these words found.
    file: 'new-words-page29-tilted.jpg',
    atLeast: 12,   // every word of the page
    found: ['July', 'sweet', 'everyone', 'flour'],   // the tilted top row (it used to be dropped as outside the table); flour is read at only 25%
    pairs: { then: 'אז', date: 'תאריך', give: 'לתת', ready: 'מוכן' },   // (the top row's Hebrew isn't read: it is translated)
  }, {
    file: 'new-words-card.jpg',          // sideways photo, Hebrew + Arabic under each word, a finger over the corner
    pairs: {
      card: 'כרטיס ברכה', for: 'ל-, עבור, למשך', market: 'שוק', sell: 'למכור',
      end: 'סוף', hear: 'לשמוע', present: 'מתנה', thing: 'דבר',
      flower: 'פרח', "I'm sorry": 'אני מצטער', pretty: 'יפה', village: 'כפר',
    },
  }, {
    file: 'new-words-always.jpg',        // same kind of card
    pairs: {
      always: 'תמיד', find: 'למצוא', paint: 'לצייר, לצבוע', safe: 'בטוח, מוגן',
      choose: 'לבחור', fix: 'לתקן', practice: 'להתאמן', 'table tennis': 'טניס שולחן',
      club: 'מועדון, חוג', or: 'או', problem: 'בעיה', use: 'להשתמש',
    },
  }, {
    file: 'new-words-country.jpg',       // same kind of card
    pairs: {
      country: 'מדינה', hour: 'שעה', many: 'הרבה', 'Olympic Games': 'משחקים אולימפיים',
      first: 'ראשון', how: 'איך', medal: 'מדליה', prepare: 'להתכונן',
      hard: 'קשה', later: 'מאוחר יותר, אחר כך', need: 'צריך', was: 'היה',
    },
  }, {
    file: 'new-words-again.jpg',         // same kind of card; "(be) called" keeps its bracketed word
    pairs: {
      again: 'שוב', 'be called': 'נקרא', move: 'לזוז, להזיז', race: 'מירוץ',
      artist: 'צייר', easy: 'קל', place: 'מקום', them: 'אותם, אותן',
      because: 'כי', interesting: 'מעניין', plate: 'צלחת', tomorrow: 'מחר',
    },
  }, {
    file: 'new-words-adult.jpg',
    pairs: {
      adult: 'מבוגר', get: 'לקבל', road: 'רחוב, כביש', think: 'לחשוב',
      ago: 'לפני', player: 'שחקן', some: 'כמה, קצת', true: 'נכון, אמת',
      build: 'לבנות', right: 'נכון', something: 'משהו', way: 'דרך',
    },
  }, {
    file: 'new-words-cry.jpg',
    pairs: {
      cry: 'לבכות', hurt: 'נפצע, כואב', keep: 'לשמור', of: 'של, ב-',
      excited: 'נרגש, מתרגש', ice: 'קרח', lie: 'לשכב', son: 'בן',
      'get up': 'לקום', important: 'חשוב', noise: 'רעש', winner: 'מנצח',
    },
  }, {
    file: 'new-words-anyone.jpg',
    pairs: {
      anyone: 'כל אחד, מישהו', heart: 'לב', point: 'להצביע', these: 'אלה',
      'come from': 'מ-, לבוא מ-', light: 'קל', rich: 'עשיר', top: 'צמרת, פיסגה, למעלה',
      finger: 'אצבע', list: 'רשימה', tent: 'אוהל', travel: 'לנסוע',
    },
  }, {
    file: 'new-words-anyone-title.jpg',  // the same card with its "New Words 1" title in the photo: text outside the box is ignored
    pairs: {
      anyone: 'כל אחד, מישהו', heart: 'לב', point: 'להצביע', these: 'אלה',
      'come from': 'מ-, לבוא מ-', light: 'קל', rich: 'עשיר', top: 'צמרת, פיסגה, למעלה',
      finger: 'אצבע', list: 'רשימה', tent: 'אוהל', travel: 'לנסוע',
    },
  }],
  list: [{
    file: 'word-list-vocab.jpg',
    words: "a hundred|a lot of|about|age|also|April|August|bathroom|building|candy|card|classroom|date|December|dining room|do|eighteen|eighty|end|every|everyone|far|fifteen|February|fifty|flat|flour|flower|for|forty|fourteen|give|goal|guitar|hear|her|hobby|I'm sorry|Israel|January|July|June|kick|like|March|market|May|month|nineteen|ninety|November|October|other|outside|piano|play|present|pretty|ready|same|sell|September|seventeen|seventy|sixteen|sixty|sofa|song|soon|special|student|study|subject|sweet|teach|their|then|thing|thirteen|thirty|throw|toilet|trip|twenty|village|wait|year".split('|'),
    maxMissing: 3,                       // OCR is not perfect (currently misses "other")
    marginJunk: ['תרגמו', 'נכונים'],     // Hebrew labels printed in the page margin - must never become a meaning
  }, {
    file: 'word-list-afternoon.jpg',     // "(v)" is a part-of-speech note and is dropped; "look (for)" keeps its word: "look for"
    words: "afternoon|all|another|any|anything|as usual|ask for|before|blouse|body|bookshop|breakfast|butter|call|camera|cook|corner|cream|cucumber|cup|customer|different|don't worry|enjoy|evening|everything|friendly|garlic|Good afternoon|Have a good day|jam|knee|less|long|look for|mix|mug|neck|next|night|note|oil|once|onion|only|out|pass|pepper|put|quick|raincoat|recipe|restaurant|rice|salt|save|sometimes|spoon|steak|sugar|supper|take care of|tea|that|toy|understand|vegetable|waiter|waitress|watermelon|website|weekend|Well done|which|wrong|Yes please|yogurt".split('|'),
    maxMissing: 0,
    marginJunk: [],
  }, {
    file: 'word-list-quarter.jpg',
    words: "a quarter past|a quarter to|adult|after|again|ago|always|artist|aunt|because|build|be called|choose|clock|club|country|cry|easy|excited|find|first|fix|get|get up|hard|hour|how|hurt|ice|important|interesting|keep|later|lie|many|medal|minute|money|more|move|need|neighbor|noise|of|Olympic Games|or|our|paint|parent|place|plate|player|poor|practice|prepare|prize|problem|race|right|road|safe|second|sick|sign|some|something|son|table tennis|them|think|time|tomorrow|true|us|use|was|way|winner".split('|'),
    maxMissing: 0,
    marginJunk: [],
  }, {
    file: 'word-list-anywhere.jpg',      // "Do you know ... ?" / "not very ..." lose their dots; "watch (n)" loses its note
    words: "anywhere|as|ate|begin|beginning|catch|center|cool|dancer|daughter|difficult|Do you know|doll|drive|dry|early|farmer|floor|good luck|grandchildren|granddaughter|grandparents|grandson|group|half|have a nice time|heavy|him|hold|holiday|How about|husband|inside|internet|jacket|jeans|just|language|last night|late|laugh|leather|lie down|make plans|maybe|movie|never|nobody|not very|often|painter|part|price|program|push|radio|real|runner|Say it again please|seat|See you later|singer|someone|speak|spend|storm|strong|taxi|than|the moon|there|those|ticket|tonight|turn on|uncle|until|watch|well|wife|writer|yesterday|young".split('|'),
    maxMissing: 0,
    marginJunk: [],
  }],
};

// which tests: none = the fast ones; "slow" = the slow ones; "all" = every test; "core" = a short check of the shared basics
// (main screen, back, saving, updates - ~15s); or test names. Several can be joined with commas: "core,pictures,shop".
// run-parallel.mjs runs a selection split over a few browsers at once (GitHub runs "all" that way after every push).
const only = process.argv[2];
const SLOW = new Set(['list', 'pairs', 'learn', 'keep']);   // OCR of photos, the whole learning path, app updates (each 45s-2.5min)
const CORE = new Set(['layout', 'back', 'persist', 'phoneback', 'keep']);
const picks = (only || 'fast').split(',').map(s => s.trim()).filter(Boolean);
const wanted = name => picks.some(p => p === 'all' || p === name || (p === 'fast' && !SLOW.has(name)) || (p === 'slow' && SLOW.has(name)) || (p === 'core' && CORE.has(name)));
const chromePath = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(p => p && fs.existsSync(p));
if (!chromePath) { console.error('Chrome/Edge not found. Set CHROME_PATH.'); process.exit(2); }

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, r));
const url = `http://localhost:${server.address().port}/`;

const cdnCache = path.join(here, 'node_modules', '.cdn-cache');   // git-ignored with node_modules
const failures = [];
const check = (ok, msg) => { console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) failures.push(msg); };

const browser = await puppeteer.launch({ executablePath: chromePath, headless: 'new', args: ['--no-sandbox'], protocolTimeout: 600000 });

// Opens the page with both translation services stubbed (Google first, MyMemory as fallback).
// mode(n, service) decides per request: 'ok' | 'fail'   (n counts all translation requests, service = 'google' | 'mm').
// marks the device as having used the app before, so the first-run "pick a name" box doesn't open (firstRun: let it)
async function newTestPage(ctx, firstRun = false) {
  const page = await ctx.newPage();
  if (!firstRun) await page.evaluateOnNewDocument(() => { try { if (/^http/.test(location.protocol)) localStorage.setItem('englishquiz-test', '1'); } catch (e) {} });
  // 🏠 the home screen: its squares (🎮 🏆 👫 the character, the name, ⚙️) are clicked from there, as a child would - a
  // click on one while another screen is open goes back to the home screen first. The old tabs are home-screen squares now.
  const rawClick = page.click.bind(page);
  page.click = async (sel, ...rest) => {
    const tab = /^#tab-(category|random|picture)$/.exec(sel);
    if (tab) return page.evaluate(m => openMode(m), tab[1]);
    if (sel === '#shop-btn' && !(await page.$eval('#start-screen', e => getComputedStyle(e).display !== 'none'))) await page.evaluate(() => showStart());
    if (/^#(games-btn|top-btn|friends-btn|menu-avatar|home-chars|home-shop|player-name|settings-btn)$/.test(sel)
        && !(await page.$eval('#home-screen', e => getComputedStyle(e).display !== 'none'))) await page.evaluate(() => showHome());
    return rawClick(sel, ...rest);
  };
  return page;
}

async function openPage(mode = () => 'ok', { fresh = false } = {}) {
  const ctx = await browser.createBrowserContext();       // fresh storage per test (the page saves the word list)
  const page = await newTestPage(ctx);
  const closePage = page.close.bind(page);
  page.close = async () => { await closePage(); await ctx.close(); };
  await page.setViewport({ width: 360, height: 800 });   // small phone
  page.pageErrors = []; page.tr = { total: 0, failed: 0, google: 0, mm: 0, bank: 0, check: 0 };
  page.on('pageerror', e => page.pageErrors.push(e.message));
  await page.setBypassServiceWorker(true);   // so every request below is seen (and can be stubbed) by the page
  await page.setRequestInterception(true);
  page.on('request', req => {
    const u = req.url();
    // the built-in word bank files: counted, and can be made to fail with mode(0, 'bank', url)
    if (u.includes('/wordbank/')) { page.tr.bank++; return mode(0, 'bank', u) === 'fail' ? req.abort('failed') : req.continue(); }
    // ☁️ never reach the real Firebase from the tests (it would take test names like "נועה" in the real players list):
    // the cloud script then doesn't load, and the game works as it does without a network
    if (/gstatic\.com\/firebasejs|firestore\.googleapis\.com|identitytoolkit\.googleapis\.com|securetoken\.googleapis\.com/.test(u)) return req.abort('failed');
    // the OCR library and its language files come from a CDN; keep a local copy so a slow CDN can't stall the tests
    if (/^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)\//.test(u)) {
      const f = path.join(cdnCache, encodeURIComponent(u));
      if (fs.existsSync(f)) return req.respond({ status: 200, contentType: u.endsWith('.js') ? 'text/javascript' : 'application/octet-stream', headers: { 'Access-Control-Allow-Origin': '*' }, body: fs.readFileSync(f) });
      return req.continue();
    }
    const service = u.includes('translate.googleapis.com') ? 'google' : u.includes('api.mymemory.translated.net') ? 'mm' : null;
    if (!service) return req.continue();
    if (/dt=bd|sl=iw/.test(u)) page.tr.check++;   // (the photo check's requests: other meanings, translating back)
    const n = ++page.tr.total; page.tr[service]++;
    if (mode(n, service, u) === 'fail') { page.tr.failed++; return req.abort('failed'); }
    // Google answers with vowel marks (niqqud); the page must strip them -> 'תרגום'.
    // With dt=bd it also returns dictionary entries (other meanings, grouped by part of speech).
    if (service === 'google') page.tr[req.method() === 'POST' ? 'batch' : 'single'] = (page.tr[req.method() === 'POST' ? 'batch' : 'single'] || 0) + 1;
    // 📦 a batch (POST, one word per line): one translation per line, in order
    const batchLines = service === 'google' && req.method() === 'POST' ? decodeURIComponent((req.postData() || '').replace(/^q=/, '').replace(/\+/g, ' ')).split('\n') : null;
    const body = batchLines ? [batchLines.map((w, i) => [(page.batchAnswer ? page.batchAnswer(w) : 'תַּרְגּוּם') + (i < batchLines.length - 1 ? '\n' : ''), w + '\n']), null, 'en']
      : service === 'google'
      ? (u.includes('dt=bd')
        ? [[['בחוץ', 'outside']], [['adverb', ['בָּחוּץ', 'הַחוּצָה'], [['בחוץ', ['outside'], 0.5], ['החוצה', ['outside'], 0.2]], 'outside'], ['noun', ['חוּץ'], [['חוץ', ['outside'], 0.1]], 'outside']]]
        : [[['תַּרְגּוּם', 'x', null, null, 2]], null, 'en'])
      : { responseData: { translatedText: 'תרגום' }, responseStatus: 200, matches: [] };
    req.respond({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify(body) });
  });
  page.on('response', async res => {
    const u = res.url(), f = path.join(cdnCache, encodeURIComponent(u));
    if (!/^https:\/\/(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)\//.test(u) || !res.ok() || fs.existsSync(f)) return;
    try { const body = await res.buffer(); fs.mkdirSync(cdnCache, { recursive: true }); fs.writeFileSync(f, body); } catch (e) {}
  });
  // New users start on the learning tab; most tests are about the word list, so they start on the random tab
  // (as a returning user who picked it). { fresh: true } opens the page as a brand-new user.
  if (!fresh) await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('englishquiz-mode')) localStorage.setItem('englishquiz-mode', 'random'); } catch (e) {} });
  // ...and they open on the inner page with the lists (where the app reopens if it was left there), not on the home screen
  if (!fresh) await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('englishquiz-session')) localStorage.setItem('englishquiz-session', '{"screen":"mode"}'); } catch (e) {} });
  // the random +50 box bonus would make point checks flaky: it never comes unless a test asks for it (the boxextra test)
  // 🔥 the once-a-day "do a quiz" pop-up: already shown today (testFire checks it)
  await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('englishquiz-fire-ask')) { const d = new Date(); localStorage.setItem('englishquiz-fire-ask', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`); } } catch (e) {} });
  await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('englishquiz-box-extra')) localStorage.setItem('englishquiz-box-extra', JSON.stringify({ n: 0, at: 1e9 })); } catch (e) {} });
  await page.goto(url, { waitUntil: 'load' });
  return page;
}

// Opens a page and reads the photo there. In headless Chrome under load the OCR engine now and then never finishes
// starting: it stops at "loading language traineddata 67%" (2 of its 3 languages), the English file never arriving.
// Reloading the same page does not help (on GitHub 3 reloads in a row stalled), but a new page does; so a start stuck
// for 40s is retried on a new page, up to 3 tries. A stall anywhere else is reported with the step it stopped at.
async function openAndRead(file) {
  const TRIES = 3;
  let page;
  for (let attempt = 1; attempt <= TRIES; attempt++) {
    page = await openPage();
    await page.evaluate(() => setMode('picture'));   // photos belong to the picture tab (random words is the default tab)
    await (await page.$('#photo-input')).uploadFile(path.resolve(here, 'fixtures', file));
    const started = await page.waitForFunction(() => { const t = document.getElementById('photo-status').innerText; return t && !/טוען OCR/.test(t); }, { timeout: 40000 }).then(() => true, () => false);
    const done = started && await page.waitForFunction(() => /מוכן|שגיאה/.test(document.getElementById('photo-status').innerText), { timeout: 90000 }).then(() => true, () => false);
    if (done) break;
    const at = await page.$eval('#photo-status', e => e.innerText);
    const retry = attempt < TRIES && /טוען OCR/.test(at);
    console.log(`  (reading ${file} stalled at: ${at}${retry ? ' - retrying on a new page' : ''})`);
    if (!retry) break;
    await page.close();
  }
  const status = await page.$eval('#photo-status', e => e.innerText);
  const rows = await page.$$eval('#words-table tbody tr', trs => trs.map(tr => [...tr.querySelectorAll('input')].map(i => i.value.trim())));
  return { page, status, rows };
}

const overflowOf = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

async function testPairs(fx) {
  console.log(`\n[pairs] English + Hebrew in the photo (${fx.file})`);
  const { page, status, rows } = await openAndRead(fx.file);
  const exp = fx.pairs, got = Object.fromEntries(rows.map(r => [r[0], r[1]]));
  check(/מוכן/.test(status), `OCR finished (${status})`);
  if (fx.atLeast) {   // a hard photo: enough words, the important ones right
    const lc = rows.map(r => r[0].toLowerCase());
    check(rows.length >= fx.atLeast, `at least ${fx.atLeast} words (got ${rows.length}: ${rows.map(r => r[0] + '=' + r[1]).join(', ')})`);
    for (const w of fx.found) check(lc.includes(w.toLowerCase()), `"${w}" is found`);
    for (const [en, he] of Object.entries(exp)) check(got[en] === he, `${en} -> ${he}${got[en] === he ? '' : `   (got: ${got[en] ?? 'missing'})`}`);
    check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
    await page.close();
    return;
  }
  check(rows.length === Object.keys(exp).length, `row count is ${Object.keys(exp).length} (got ${rows.length})`);
  for (const [en, he] of Object.entries(exp)) check(got[en] === he, `${en} -> ${he}${got[en] === he ? '' : `   (got: ${got[en] ?? 'missing'})`}`);
  check(page.tr.total - page.tr.check === 0, `no translation requests needed (made ${page.tr.total - page.tr.check})`);

  const parsed = await page.evaluate(() => parseWords(document.getElementById('words-input').value));
  check(!parsed.error && parsed.words.length === Object.keys(exp).length, `parseWords OK (${parsed.error || parsed.words?.length + ' words'})`);
  for (const w of parsed.words || []) if (exp[w.word]) check(w.correct === exp[w.word], `game correct answer for "${w.word}" is the full meaning`);
  const outside = (parsed.words || []).find(w => w.word === 'outside');
  if (exp.outside) check(outside && !outside.dynamics.includes('החוצה'), 'part of a meaning is not reused as a wrong answer');

  const ov = await overflowOf(page);
  check(ov <= 0, `no horizontal overflow at 360px (overflow: ${ov}px)`);
  await page.click('#start-btn');
  await new Promise(r => setTimeout(r, 500));
  const q = await page.$eval('#question-word', e => e.innerText.trim());
  check(Object.hasOwn(exp, q), `game starts with a word from the photo ("${q}")`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testList(fx) {
  console.log(`\n[list] English-only list, meanings from translation (${fx.file})`);
  const { page, status, rows } = await openAndRead(fx.file);
  const got = rows.map(r => r[0]), gotLc = got.map(w => w.toLowerCase());
  const missing = fx.words.filter(w => !gotLc.includes(w.toLowerCase()));
  const extra = got.filter(w => !fx.words.map(x => x.toLowerCase()).includes(w.toLowerCase()));
  check(/מוכן/.test(status), `OCR finished (${status})`);
  check(missing.length <= fx.maxMissing, `found ${fx.words.length - missing.length}/${fx.words.length} words (missing: ${missing.join(', ') || '-'})`);
  check(extra.length === 0, `no wrong/garbled words (extra: ${extra.join(', ') || '-'})`);
  // a word the game knows (the school list, then the levels, also as its singular) gets that Hebrew; the rest from the (stubbed) translation
  const known = await page.evaluate(async rs => { const m = await loadKnownHe(); return Object.fromEntries(rs.map(r => [r[0], knownOf(m, r[0])])); }, rows);
  const school = Object.fromEntries(Object.entries(known).filter(([, h]) => h).map(([w, h]) => [w.toLowerCase(), h]));
  const fromList = rows.filter(r => school[r[0].toLowerCase()] && r[1] === school[r[0].toLowerCase()]);
  const notTranslated = rows.filter(r => r[1] !== 'תרגום' && !fromList.includes(r));
  check(notTranslated.length === 0, `every word got its Hebrew (the school list's or a level's, or the stubbed translation), none blank or paired with page text${notTranslated.length ? ' (got: ' + notTranslated.map(r => `${r[0]}=${JSON.stringify(r[1])}`).join(', ') + ')' : ''}`);
  check(rows.filter(r => school[r[0].toLowerCase()] && !fromList.includes(r)).length === 0, `school-list words use the list (${fromList.length} of ${rows.length} words)`);
  const one = (page.tr.single || 0) - page.tr.check, rest = rows.length - fromList.length;
  check(page.tr.batch === (rest > 1 ? 1 : 0) && one === (rest === 1 ? 1 : 0) && page.tr.mm === 0, `the words not in the list translated in ONE Google request, none one by one, no MyMemory (batch: ${page.tr.batch}, one-word: ${one}, mymemory: ${page.tr.mm}, not in list: ${rest})`);
  const junk = rows.filter(r => fx.marginJunk.includes(r[1]));
  check(junk.length === 0, `Hebrew from the page margin is not used as a meaning${junk.length ? ' (' + junk.map(r => r[0]).join(', ') + ')' : ''}`);
  const ov = await overflowOf(page);
  check(ov <= 0, `no horizontal overflow at 360px (overflow: ${ov}px)`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// Rate limiting / flaky network: retries recover; a service that never answers leaves a blank, not the English word.
async function testTranslationRetry() {
  console.log('\n[translation] Google first, MyMemory fallback, retries, cache');
  const tr = (page, w) => page.evaluate(x => translateWithRetry(x), w);

  // 🏫 a photo word with no Hebrew is looked up in the school words list first (a meaning the player picked still wins)
  {
    const sp = await openPage();
    const sl = await sp.evaluate(async () => { chosen['rain'] = 'גשם שלי'; const it = [{ en: 'Umbrella' }, { en: 'Good luck!' }, { en: 'blorpish' }, { en: 'cat', he: 'חתולה' }, { en: 'rain' }]; await fillFromSchoolList(it); return it.map(x => x.list || ''); });
    check(sl[0] === 'מטריה' && sl[1] === 'בהצלחה' && !sl[2] && !sl[3] && !sl[4], `school list first: umbrella = "${sl[0]}", Good luck! = "${sl[1]}"; an unknown word, one with Hebrew in the photo, and a picked meaning are left alone (${JSON.stringify(sl)})`);
    // then the game's levels, a plural as its singular, and without "…" / "(n)"
    const lv = await sp.evaluate(async () => { const it = [{ en: 'dancer' }, { en: 'grandparents' }, { en: 'watch (n)' }, { en: 'Do you know … ?' }]; await fillFromSchoolList(it); return it.map(x => x.list || ''); });
    check(lv[0] === 'רקדן' && lv[1] === 'סבא וסבתא' && !!lv[2] && lv[3] === 'אתה יודע', `then the levels, singulars, no "…"/"(n)": dancer = "${lv[0]}", grandparents = "${lv[1]}", watch (n) = "${lv[2]}", Do you know … ? = "${lv[3]}"`);
    // 🟨 a known meaning isn't yellow even when Google's saved translation is the same; Google's own still is
    const ye = await sp.evaluate(async () => { const he = knownOf(await loadKnownHe(), 'begin'); trCache['begin'] = he; trCache['blorpish'] = 'משהו'; return [isAutoMeaning({ en: 'begin', he }), isAutoMeaning({ en: 'blorpish', he: 'משהו' })]; });
    check(!ye[0] && ye[1], `a meaning the game knows isn't yellow, Google's own is (${JSON.stringify(ye)})`);
    await sp.close();
  }

  // 📦 a photo's words in one request: each line is its word's translation; lines that don't match up are left to one-by-one
  {
    const bp = await openPage();
    bp.batchAnswer = w => ({ cat: 'חָתוּל', dog: 'כלב', sun: 'run' }[w] || 'מילה');
    const got = await bp.evaluate(async () => { const n = await translateBatch(['cat', 'dog', 'Cat', 'sun']); return { n, cat: trCache.cat, dog: trCache.dog, sun: trCache.sun || '' }; });
    check(got.n === 2 && got.cat === 'חתול' && got.dog === 'כלב' && !got.sun && bp.tr.batch === 1, `one request translates all the words (each once; a line that isn't Hebrew is left out) (${JSON.stringify(got)})`);
    bp.batchAnswer = w => 'אחת\nשתיים';   // a line that splits in two: the lines no longer match up
    const bad = await bp.evaluate(async () => { const n = await translateBatch(['red', 'blue']); return { n, red: trCache.red || '' }; });
    check(bad.n === 0 && !bad.red, `when the lines don't match up nothing is taken (one by one instead) (${JSON.stringify(bad)})`);
    // a phrase may take a couple more words in Hebrew, and a comma in it just goes; one word's meanings get " / "
    bp.batchAnswer = w => ({ 'Say it again please': 'תַּגִּיד אֶת זֶה שׁוּב, בְּבַקָּשָׁה.', run: 'רץ, לרוץ', big: 'גדול מאוד מאוד מאוד ענק' }[w] || 'מילה');
    const ph = await bp.evaluate(async () => { await translateBatch(['Say it again please', 'run', 'big']); return [trCache['say it again please'], trCache.run, trCache.big || '']; });
    check(ph[0] === 'תגיד את זה שוב בבקשה' && ph[1] === 'רץ / לרוץ' && !ph[2], `"Say it again please" = "${ph[0]}" (5 words are fine for a 4-word phrase); run = "${ph[1]}"; one word can't become 5 ("${ph[2]}")`);
    // a big list goes in parts: at most 100 words and 3000 letters a request
    bp.batchAnswer = w => 'מילה';
    const big = await bp.evaluate(async () => { const ws = Array.from({ length: 250 }, (_, i) => 'word' + i).concat(Array.from({ length: 30 }, (_, i) => 'x'.repeat(150) + i)); return translateBatch(ws); });
    check(big === 280 && bp.tr.batch === 1 + 1 + 1 + 4, `a big list is split: 250 short words and 30 long ones (4500 letters more) in 4 requests (${big} words, ${bp.tr.batch - 2} requests)`);
    const fb = await bp.evaluate(() => translateWithRetry('red'));
    check(fb === 'תרגום', `...and the word is then translated by itself (${fb})`);
    await bp.close();
  }

  let page = await openPage();
  const t0 = await tr(page, 'apple');
  check(t0 === 'תרגום', `Google answer is used, vowel marks stripped (got ${JSON.stringify(t0)})`);
  check(page.tr.google === 1 && page.tr.mm === 0, `only Google was asked (google ${page.tr.google}, mymemory ${page.tr.mm})`);
  await tr(page, 'apple');
  check(page.tr.total === 1, `a translated word is cached - no new request (total ${page.tr.total})`);
  await page.close();

  // (a made-up word: a real one would come from the offline dictionary first)
  page = await openPage((n, service) => (service === 'google' ? 'fail' : 'ok'));
  const t1 = await tr(page, 'blorpish');
  check(t1 === 'תרגום' && page.tr.google === 1 && page.tr.mm === 1, `falls back to MyMemory when Google is unreachable (got ${JSON.stringify(t1)}; google ${page.tr.google}, mymemory ${page.tr.mm})`);
  check(await page.evaluate(() => !('blorpish' in trCache)), "MyMemory's answer is used but not remembered (Google is asked again next time)");
  // a word the offline dictionary knows: its best translation (a verb as "to ..."), not MyMemory, and not remembered
  const t1b = await page.evaluate(async () => [await translateWithRetry('give'), await translateWithRetry('giraffe'), 'give' in trCache]);
  check(t1b[0] === 'לתת' && /^ג'ירפה?$|^ג'ירף$/.test(t1b[1]) && !t1b[2] && page.tr.mm === 1, `Google unreachable: the offline dictionary's translation, not remembered (got ${JSON.stringify(t1b)}, mymemory ${page.tr.mm})`);
  await page.close();

  page = await openPage(n => (n <= 4 ? 'fail' : 'ok'));
  const t2 = await tr(page, 'blorpish');
  check(t2 === 'תרגום' && page.tr.total === 5, `retries after both services failed twice (got ${JSON.stringify(t2)}, ${page.tr.total} requests)`);
  await page.close();

  page = await openPage(() => 'fail');
  const t3 = await tr(page, 'banana');
  check(t3 === null, `returns null when no service ever answers (got ${JSON.stringify(t3)}, ${page.tr.total} requests)`);
  await page.close();
}

// "Practise the words I missed": the summary offers the missed words, a clean round clears them, "all words" goes back.
async function testPractice() {
  console.log('\n[practice] practise missed words');
  const page = await openPage();
  await page.evaluate(() => { document.getElementById('words-input').value = 'apple\tתפוח\ndog\tכלב\ncat\tחתול\nsun\tשמש'; renderWords(); });
  await page.click('#start-btn');

  // Plays the round on screen. Words in `miss` are answered wrong first (like a student), then right.
  const playRound = async (miss = []) => {
    for (let guard = 0; guard < 20; guard++) {
      const st = await page.evaluate(() => ({ summary: getComputedStyle(document.getElementById('summary-screen')).display !== 'none', word: wordsData[currentIndex]?.word, correct: wordsData[currentIndex]?.correct }));
      if (st.summary) return;
      await page.evaluate((miss, st) => {
        const btns = [...document.querySelectorAll('#answers-container button')];
        if (miss.includes(st.word)) btns.find(b => b.innerText !== st.correct).click();
        btns.find(b => b.innerText === st.correct).click();
      }, miss, st);
      await new Promise(r => setTimeout(r, 650));
    }
  };
  const vis = sel => page.$eval(sel, e => getComputedStyle(e).display !== 'none');
  const text = sel => page.$eval(sel, e => e.innerText.trim());

  await playRound(['dog', 'sun']);
  check(await vis('#practice-missed-btn') && /\(2\)/.test(await text('#practice-missed-btn')), `summary offers to practise the 2 missed words ("${await text('#practice-missed-btn')}")`);
  check(!(await vis('#all-words-btn')), '"all words" button is hidden in a normal round');

  await page.click('#practice-missed-btn');
  const words = await page.evaluate(() => wordsData.map(w => w.word).sort());
  check(JSON.stringify(words) === JSON.stringify(['dog', 'sun']), `practice round has only the missed words (${words.join(', ')})`);
  check(await text('#total-progress') === '2', `progress shows 2 questions (${await text('#total-progress')})`);

  await playRound([]);   // clean round
  check(!(await vis('#practice-missed-btn')), 'no missed words left -> practice button is hidden');
  check(await vis('#all-words-btn'), '"all words" button is shown after practising');

  await page.click('#all-words-btn');
  check(await text('#total-progress') === '4', `"all words" returns to the full list (${await text('#total-progress')} questions)`);

  await playRound(['cat']);                       // missed words are tracked fresh each round
  check(/\(1\)/.test(await text('#practice-missed-btn')), `a new round starts counting from zero ("${await text('#practice-missed-btn')}")`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// The ▾ button: other meanings from the dictionary, light-yellow auto-translated cells, remembered choice.
async function testChooser() {
  console.log('\n[chooser] pick another meaning');
  let page = await openPage();
  await page.evaluate(async () => {
    const he = await translateWithRetry('outside');            // automatic translation -> counts as unconfirmed
    document.getElementById('words-input').value = 'outside\t' + he;
    renderWords();
  });
  const cell = () => page.$eval('#words-table tbody tr td:nth-child(2) input', e => ({ bg: getComputedStyle(e).backgroundColor, value: e.value }));
  const hint = () => page.$eval('#words-hint', e => (getComputedStyle(e).display === 'none' ? '' : e.innerText));
  check((await cell()).bg === 'rgb(255, 251, 234)', `auto-translated cell is light yellow (${(await cell()).bg})`);
  check((await hint()).includes('▾'), `a hint explains the colour and the ▾ button ("${await hint()}")`);

  await page.click('#words-table tbody tr button[aria-label="פירושים נוספים"]');
  await page.waitForSelector('[data-role=alternatives] button');
  const opts = await page.$$eval('[data-role=alternatives] button', bs => bs.map(b => b.innerText));
  const labels = await page.$eval('[data-role=alternatives]', e => e.innerText);
  check(['בחוץ', 'החוצה', 'חוץ'].every(o => opts.includes(o)), `chooser lists the dictionary meanings, vowel marks stripped (${opts.join(', ')})`);
  check(labels.includes('תואר פועל') && labels.includes('שם עצם'), 'meanings are grouped by part of speech');

  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'ביטול').click());
  check((await cell()).value === 'תרגום' && !(await page.$('[data-role=alternatives]')), 'cancel closes the chooser and changes nothing');

  await page.click('#words-table tbody tr button[aria-label="פירושים נוספים"]');
  await page.waitForSelector('[data-role=alternatives] button');
  await page.evaluate(() => [...document.querySelectorAll('[data-role=alternatives] button')].find(b => b.innerText === 'החוצה').click());
  const after = await cell();
  const stored = await page.$eval('#words-input', e => e.value);
  check(after.value === 'החוצה' && stored === 'outside\tהחוצה', `the picked meaning is written to the cell and the list (${JSON.stringify(stored)})`);
  check(after.bg !== 'rgb(255, 251, 234)' && (await hint()) === '', 'a confirmed meaning is no longer yellow, hint disappears');
  const again = await page.evaluate(() => translateWithRetry('outside'));
  check(again === 'החוצה', `the choice is remembered for the next photo (got ${JSON.stringify(again)})`);
  const reqs = page.tr.total;
  await page.reload({ waitUntil: 'load' });   // the list is saved on every change, no game needed
  check((await cell()).bg !== 'rgb(255, 251, 234)', 'after a reload the confirmed cell is still not yellow');
  check(page.tr.total === reqs, 'no extra translation requests were needed');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();

  // Google blocked -> the offline dictionary's meanings; a word it doesn't know either -> a friendly message, nothing breaks
  page = await openPage((n, service, u) => (u.includes('dt=bd') ? 'fail' : 'ok'));
  await page.evaluate(() => { document.getElementById('words-input').value = 'outside\tבחוץ\nzorblex\tמשהו'; renderWords(); });
  await page.click('#words-table tbody tr button[aria-label="פירושים נוספים"]');
  await page.waitForSelector('[data-role=alternatives] button', { timeout: 10000 });
  const offOpts = await page.$$eval('[data-role=alternatives] button', bs => bs.map(b => b.innerText));
  check(offOpts.includes('בחוץ'), `when Google doesn't answer, the chooser offers the offline dictionary's meanings (${offOpts.join(', ')})`);
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'ביטול').click());
  await page.click('#words-table tbody tr:nth-child(2) button[aria-label="פירושים נוספים"]');
  await page.waitForFunction(() => /בדקו את החיבור/.test(document.querySelector('[data-role=alternatives]')?.innerText || ''), { timeout: 10000 });
  check(true, 'when the dictionary can not be reached the chooser says so (check the connection)');
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'ביטול').click());
  check((await page.$eval('#words-input', e => e.value)) === 'outside\tבחוץ\nzorblex\tמשהו', 'the list is unchanged after a failed lookup');
  await page.close();
}

// The "English | עברית" header must stay in place while a long list scrolls, with the rows going UNDER it.
async function testHeader() {
  console.log('\n[header] sticky table header');
  const page = await openPage();
  await page.evaluate(() => {
    document.getElementById('words-input').value = Array.from({ length: 40 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n');
    renderWords();
  });
  const probe = () => page.evaluate(() => {
    const wrap = document.getElementById('words-table').parentElement;
    const ths = [...document.querySelectorAll('#words-table th')];
    const covered = ths.filter(th => th.textContent).map(th => {
      const r = th.getBoundingClientRect();
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return top === th || th.contains(top);
    });
    return { scroll: Math.round(wrap.scrollTop), headerTop: Math.round(ths[0].getBoundingClientRect().top), headerOnTop: covered.every(Boolean) };
  });
  // (the screen comes in with a short zoom; under load it is still running here, and moves the header a few px)
  await page.waitForFunction(() => document.getAnimations().every(a => a.animationName !== 'screenIn'), { timeout: 5000 }).catch(() => {});
  const before = await probe();
  await page.evaluate(() => { document.getElementById('words-table').parentElement.scrollTop = 600; });
  const after = await probe();
  check(after.scroll >= 500, `the list scrolled (${after.scroll}px)`);
  // a header that is not sticky would move ~600px with the list; a few px is layout jitter (it flaked by 1-3px)
  check(Math.abs(after.headerTop - before.headerTop) <= 4, `header stays in place while scrolling (top ${before.headerTop}px -> ${after.headerTop}px)`);
  check(after.headerOnTop, 'rows slide under the header and never cover its text');
  await page.close();
}

// Corrections must survive a refresh (and any other reload) without starting a game.
async function testPersist() {
  console.log('\n[persist] edits survive a refresh');
  const page = await openPage();
  await page.evaluate(async () => {
    const lines = [];
    for (const w of ['apple', 'dog', 'cat']) lines.push(w + '\t' + await translateWithRetry(w));   // automatic translations
    document.getElementById('words-input').value = lines.join('\n');
    renderWords();
  });
  const cells = () => page.$$eval('#words-table tbody tr', trs => trs.map(tr => [...tr.querySelectorAll('input')].map(i => i.value)));
  const order = (await cells()).map(r => r[0]).join();
  check(order === 'apple,cat,dog' && (await page.$eval('#words-input', e => e.value.split('\n').map(l => l.split('\t')[0]).join())) === 'apple,dog,cat', `the table shows the words A to Z; the list keeps its order (${order})`);

  // 1) type a correction into a Hebrew cell, leave the cell
  const heInputs = await page.$$('#words-table tbody tr td:nth-child(2) input');
  await heInputs[0].click({ clickCount: 3 });
  await heInputs[0].type('תפוח עץ');
  await page.keyboard.press('Tab');
  // 2) delete the 'dog' row, add a new word by hand
  await page.evaluate(() => [...document.querySelectorAll('#words-table tbody tr')].find(tr => tr.querySelector('input').value === 'dog').querySelector('button[aria-label="מחיקת השורה"]').click());
  await page.evaluate(() => addWordRow());
  const enInputs = await page.$$('#words-table tbody tr td:nth-child(1) input');
  await enInputs[enInputs.length - 1].type('sun');
  const heInputs2 = await page.$$('#words-table tbody tr td:nth-child(2) input');
  await heInputs2[heInputs2.length - 1].type('שמש');
  await page.keyboard.press('Tab');

  await page.reload({ waitUntil: 'load' });   // like pull-to-refresh / F5 - no game was started
  const after = await cells();
  check(JSON.stringify(after) === JSON.stringify([['apple', 'תפוח עץ'], ['cat', 'תרגום'], ['sun', 'שמש']]), `the table after a reload keeps the corrections, the deleted row and the new row (${JSON.stringify(after)})`);
  const yellow = await page.$$eval('#words-table tbody tr td:nth-child(2) input', is => is.map(i => getComputedStyle(i).backgroundColor === 'rgb(255, 251, 234)'));
  check(JSON.stringify(yellow) === JSON.stringify([false, true, false]), `only the untouched automatic translation is still yellow (${JSON.stringify(yellow)})`);
  const again = await page.evaluate(() => translateWithRetry('apple'));
  check(again === 'תפוח עץ', `reading the same word again keeps the typed correction (got ${JSON.stringify(again)})`);

  await page.click('button[onclick="clearWords()"]');
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'מחיקה').click());
  await page.reload({ waitUntil: 'load' });
  check((await cells()).length === 0, 'after "clear the list" and a reload the list stays empty');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// The built-in word bank files themselves: format, size, no duplicates, clean Hebrew.
async function testWordbank() {
  console.log('\n[wordbank] built-in word bank files');
  const bank = {}, allEn = new Map();
  for (let lv = 1; lv <= 10; lv++) {
    const f = path.join(root, 'wordbank', `level-${lv}.txt`);
    if (!fs.existsSync(f)) { check(false, `level-${lv}.txt exists`); continue; }
    bank[lv] = fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#')).map(l => l.split('|'));   // '# category' header lines (in Hebrew) group the words of every level
  }
  check(Object.keys(bank).length === 10, 'there are 10 level files');
  const total = Object.values(bank).flat().length;
  check(Object.values(bank).every(a => a.length >= 100), `every level has at least 100 words (${Object.entries(bank).map(([l, a]) => `L${l}:${a.length}`).join(' ')}; ${total} in total)`);
  const badFormat = [], badEn = [], badHe = [], longHe = [], dupEn = [], badPic = [];
  for (const [lv, arr] of Object.entries(bank)) for (const p of arr) {
    const [en, he, pic] = p;
    if (p.length < 2 || p.length > 3 || !en.trim() || !he.trim()) { badFormat.push(`L${lv} ${p.join('|')}`); continue; }
    if (p.length === 3 && !/^[0-9]\uFE0F\u20E3$/.test(pic) && !/^\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic}\uFE0F?|\p{Emoji_Modifier})*$/u.test(pic)) badPic.push(`L${lv} ${en}=${pic}`);
    if (!/^[A-Za-z][A-Za-z' -]*\??$/.test(en)) badEn.push(`L${lv} ${en}`);
    if (!/^[֐-׿][֐-׿ '"\-\/,]*\??$/.test(he) || /[֑-ׇ]/.test(he)) badHe.push(`L${lv} ${en}=${he}`);
    if (Math.max(...he.split('/').map(x => x.trim().split(/\s+/).length)) > Math.max(3, en.split(/\s+/).length + 2)) longHe.push(`L${lv} ${en}=${he}`);   // a phrase may take 2 more
    const k = en.toLowerCase(); if (allEn.has(k)) dupEn.push(`${en} (L${allEn.get(k)} and L${lv})`); else allEn.set(k, lv);
  }
  check(!badFormat.length, `every line is "english|hebrew" or "english|hebrew|emoji" (${badFormat.slice(0, 3).join('; ') || 'ok'})`);
  check(!badPic.length, `a picture is a single emoji (${badPic.slice(0, 5).join(', ') || 'ok'})`);
  check(!badEn.length, `English words use plain letters only (a question may end with ?) (${badEn.slice(0, 5).join(', ') || 'ok'})`);
  check(!badHe.length, `Hebrew uses Hebrew letters only, no vowel marks (${badHe.slice(0, 5).join(', ') || 'ok'})`);
  check(!longHe.length, `no Hebrew meaning is longer than 3 words, each " / " meaning on its own (a phrase: its English words + 2) (${longHe.slice(0, 5).join(', ') || 'ok'})`);
  check(!dupEn.length, `no English word appears twice in the bank (${dupEn.slice(0, 5).join(', ') || 'ok'})`);
}

// The 🎲 button: 20 random words of the chosen level go into the table.
async function testRandom() {
  console.log('\n[random] 20 random words by level');
  const bankOf = lv => fs.readFileSync(path.join(root, 'wordbank', `level-${lv}.txt`), 'utf8').split(/\r?\n/).filter(Boolean).map(l => l.split('|'));
  let page = await openPage();
  const table = () => page.$$eval('#words-table tbody tr', trs => trs.map(tr => [...tr.querySelectorAll('input')].map(i => i.value)));
  const selectLevel = lv => page.select('#level-select', String(lv));

  await selectLevel(5);
  await page.click('#random-btn');
  await page.waitForFunction(() => document.querySelectorAll('#words-table tbody tr').length === 20, { timeout: 10000 });
  const first = await table();
  const level5 = Object.fromEntries(bankOf(5));
  check(first.length === 20 && new Set(first.map(r => r[0])).size === 20, 'the table has 20 different words');
  check(first.every(r => level5[r[0]] === r[1]), 'every word and meaning comes from level 5 of the bank');
  check((await page.$eval('#random-status', e => e.innerText)).includes('רמה 5'), `a message says which level was used ("${await page.$eval('#random-status', e => e.innerText)}")`);

  // another click on a non-empty list asks first; cancel keeps the list
  await page.click('#random-btn');
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.innerText === 'ביטול'));
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'ביטול').click());
  check(JSON.stringify(await table()) === JSON.stringify(first), 'cancelling the question keeps the current list');
  // confirm replaces it with a new random set
  await page.click('#random-btn');
  await page.waitForFunction(() => [...document.querySelectorAll('button')].some(b => b.innerText === 'החלפה'));
  await page.evaluate(() => [...document.querySelectorAll('button')].find(b => b.innerText === 'החלפה').click());
  await page.waitForFunction(first => JSON.stringify([...document.querySelectorAll('#words-table tbody tr')].map(tr => [...tr.querySelectorAll('input')].map(i => i.value))) !== first, { timeout: 10000 }, JSON.stringify(first));
  const second = await table();
  check(second.length === 20 && JSON.stringify(second) !== JSON.stringify(first), 'confirming replaces the list with a different random set');

  // level + list survive a reload
  await page.reload({ waitUntil: 'load' });
  check(JSON.stringify(await table()) === JSON.stringify(second), 'the list is still there after a reload');
  check(await page.$eval('#level-select', e => e.value) === '5', 'the chosen level is remembered');

  // a meaning picked by hand earlier wins over the bank's default; and the game starts with the 20 words
  await page.evaluate(() => { chosen['hello'] = 'שלום רב'; shuffle = a => a; });   // no shuffling: the first 20 words of the level
  await page.evaluate(() => { document.getElementById('words-input').value = ''; renderWords(); });
  await selectLevel(1);
  await page.click('#random-btn');
  await page.waitForFunction(() => document.querySelectorAll('#words-table tbody tr').length === 20);
  const l1 = await table();
  const hi = l1.find(r => r[0] === 'hello') || [];
  check(hi[1] === 'שלום רב', `a hand-picked meaning wins over the bank (${hi.join(' = ')})`);
  await page.click('#start-btn');
  await new Promise(r => setTimeout(r, 400));
  check(await page.$eval('#total-progress', e => e.innerText) === '20', 'the game starts with 20 questions');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();

  // the bank can't be loaded (offline / blocked): friendly message, the list is untouched
  page = await openPage((n, service, u) => (service === 'bank' && u.includes('level-3') ? 'fail' : 'ok'));
  await page.evaluate(() => { document.getElementById('words-input').value = 'apple\tתפוח'; renderWords(); });
  await selectLevel(3);
  await page.click('#random-btn');
  await page.waitForFunction(() => /מאגר המילים/.test(document.getElementById('random-status').innerText), { timeout: 10000 });
  check(JSON.stringify(await table()) === JSON.stringify([['apple', 'תפוח']]), 'when the level cannot be loaded the list is not touched');
  check((await page.$eval('#random-status', e => e.innerText)).includes('בדקו את החיבור'), 'and a message asks to check the connection');
  await page.close();
}

// The app view never scrolls (any screen, any common portrait phone size); only the words box does.
async function testLayout() {
  console.log('\n[layout] no page scrolling, only the words box scrolls');
  const page = await openPage();
  const wordsText = n => Array.from({ length: n }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n');
  const setWords = n => page.evaluate(t => { document.getElementById('words-input').value = t; renderWords(); }, wordsText(n));
  const pageOverflow = () => page.evaluate(() => ({ y: document.documentElement.scrollHeight - innerHeight, x: document.documentElement.scrollWidth - innerWidth }));

  for (const [w, h] of [[320, 568], [360, 640], [360, 740], [390, 844], [412, 915]]) {
    const tag = `${w}x${h}`;
    await page.setViewport({ width: w, height: h });
    await page.evaluate(() => showStart());
    for (const n of [20, 40]) {
      await setWords(n);
      const o = await pageOverflow();
      const s = await page.evaluate(() => {
        const box = document.querySelector('.words-box'), b = document.getElementById('start-btn').getBoundingClientRect();
        return { boxScrolls: box.scrollHeight > box.clientHeight, btnInView: b.top >= 0 && b.bottom <= innerHeight };
      });
      check(o.y <= 0 && o.x <= 0, `${tag}, ${n} words: the page does not scroll (vertical ${o.y}px, horizontal ${o.x}px)`);
      check(s.boxScrolls && s.btnInView, `${tag}, ${n} words: the words box scrolls and the start button stays in view`);
    }
    // random-words button and level picker share one line, inside the card
    const line = await page.evaluate(() => {
      const r = id => document.getElementById(id).getBoundingClientRect(), b = r('random-btn'), s = r('level-select'), c = document.querySelector('.game-container').getBoundingClientRect();
      return { sameLine: Math.abs((b.top + b.bottom) / 2 - (s.top + s.bottom) / 2) <= 4, inside: Math.min(b.left, s.left) >= c.left && Math.max(b.right, s.right) <= c.right };
    });
    check(line.sameLine && line.inside, `${tag}: "20 random words" and the level picker are on one line, inside the card`);
    // game screen and the busiest result screen (all 4 buttons)
    await setWords(6);
    await page.evaluate(() => startFromInput());
    const g = await pageOverflow();
    check(g.y <= 0 && g.x <= 0, `${tag}, game screen: the page does not scroll (${g.y}px)`);
    // with the streak emoji showing at the top there is less room: it must still fit
    await page.evaluate(() => { streak = 75; shownStage = 0; updateStreakEmoji(); });
    const geNow = () => page.evaluate(() => ({ y: document.documentElement.scrollHeight - innerHeight, x: document.documentElement.scrollWidth - innerWidth, h: document.getElementById('streak-emoji').offsetHeight }));
    await new Promise(r => setTimeout(r, 300));
    const mid = await geNow();     // while the emoji is still popping in
    await new Promise(r => setTimeout(r, 700));
    const ge = await geNow();      // after the animation
    check(Math.max(mid.y, ge.y, mid.x, ge.x) <= 0 && ge.h >= 40, `${tag}, game screen with the streak emoji on top (${ge.h}px high): the page does not scroll, not even while it pops in (vertical ${ge.y}px, horizontal ${Math.max(mid.x, ge.x)}px)`);
    await page.evaluate(() => { missed = wordsData.slice(0, 2); wordsData = wordsData.slice(0, 3); showSummary(); });
    const r = await pageOverflow();
    check(r.y <= 0 && r.x <= 0, `${tag}, result screen with 4 buttons: the page does not scroll (${r.y}px)`);
  }
  // the picture tab must fit too
  await page.evaluate(() => setMode('picture'));
  for (const [w, h] of [[320, 568], [360, 640], [412, 915]]) {
    await page.setViewport({ width: w, height: h });
    for (const n of [0, 20, 40]) {
      await setWords(n);
      const o = await pageOverflow();
      const s = await page.evaluate(() => ({ btnInView: document.getElementById('start-btn').getBoundingClientRect().bottom <= innerHeight, photoInView: document.getElementById('photo-btn').getBoundingClientRect().bottom <= innerHeight }));
      check(o.y <= 0 && o.x <= 0 && s.btnInView && s.photoInView, `${w}x${h}, picture tab, ${n} words: no page scrolling, photo and start buttons in view`);
    }
  }
  // the four grey action buttons look the same, and the photo one is a real button that opens the file chooser
  await page.setViewport({ width: 360, height: 740 });
  await page.evaluate(() => showStart());
  const looks = await page.$$eval('#start-screen .action-btn:not(#start-back):not(#he-tr-btn):not(#he-tr-mic)', bs => bs.map(b => { const s = getComputedStyle(b); return { id: b.id || b.textContent.trim().slice(0, 12), tag: b.tagName, look: [s.backgroundColor, s.borderTopWidth, s.borderTopColor, s.borderRadius, s.fontSize, s.color, s.boxShadow].join('|') }; }));
  check(looks.length === 4 && looks.every(l => l.tag === 'BUTTON'), `there are 4 action buttons and all are real buttons (${looks.map(l => l.id).join(', ')})`);
  check(new Set(looks.map(l => l.look)).size === 1, 'the add, clear, random-words and photo buttons share the same look');
  const [chooser] = await Promise.all([page.waitForFileChooser({ timeout: 5000 }).catch(() => null), page.click('#photo-btn')]);
  check(!!chooser, 'the photo button opens the file chooser');
  if (chooser) await chooser.cancel();
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// "→ תפריט" in the middle of a quiz: asks first, cancelling carries on, confirming goes to the main menu.
async function testBack() {
  console.log('\n[back] back to the main menu from a quiz');
  const page = await openPage();
  await page.evaluate(() => { document.getElementById('words-input').value = 'apple\tתפוח\ndog\tכלב\ncat\tחתול\nsun\tשמש'; renderWords(); });
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const txt = id => page.$eval('#' + id, e => e.innerText.trim());
  const total = () => page.evaluate(() => localStorage.getItem('englishquiz-total-points'));
  const dialogOpen = text => page.waitForFunction(t => [...document.querySelectorAll('button')].some(b => b.innerText.trim() === t), { timeout: 5000 }, text);
  const clickText = t => page.evaluate(t => [...document.querySelectorAll('button')].find(b => b.innerText.trim() === t).click(), t);
  const clickCorrect = () => page.evaluate(() => { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container button')].find(b => b.innerText === c).click(); });
  const wait = ms => new Promise(r => setTimeout(r, ms));

  await page.click('#start-btn');
  check(await vis('game-screen') && await vis('back-btn'), 'the quiz screen has a back-to-menu button');

  await page.click('#back-btn'); await dialogOpen('חזרה לתפריט');
  check(true, 'tapping it asks before leaving');
  await clickText('ביטול');
  check(await vis('game-screen') && !(await vis('start-screen')) && await txt('current-progress') === '1', 'cancel stays in the quiz, on the same question');
  await clickCorrect();
  await page.click('#back-btn'); await dialogOpen('חזרה לתפריט'); await clickText('ביטול');
  await page.waitForFunction(() => document.getElementById('current-progress').innerText === '2', { timeout: 5000 });
  check(true, 'cancelling right after a right answer still moves on to the next word');

  const before = await total();
  await page.click('#back-btn'); await dialogOpen('חזרה לתפריט'); await clickText('חזרה לתפריט');
  check(await vis('start-screen') && !(await vis('game-screen')) && !(await vis('summary-screen')), 'confirming goes back to the main menu');
  check((await total()) === before, `the points of the abandoned round are not added to the total (${before} -> ${await total()})`);
  check((await page.$$eval('#words-table tbody tr', r => r.length)) === 4, 'the word list is still there');

  await page.click('#start-btn');
  check(await txt('current-progress') === '1' && await txt('total-progress') === '4' && await txt('score') === '0', 'a new quiz starts from the beginning (question 1 of 4, 0 points)');

  // leaving at the very moment the LAST answer is right: the pending "next question" must not pop the result screen up
  for (let i = 0; i < 3; i++) { await clickCorrect(); await wait(700); }
  const before2 = await total();
  await clickCorrect();
  await page.click('#back-btn'); await dialogOpen('חזרה לתפריט'); await clickText('חזרה לתפריט');
  await wait(900);
  check(await vis('start-screen') && !(await vis('summary-screen')) && !(await vis('game-screen')), 'leaving right after the last right answer stays on the main menu (no result screen pops up)');
  check((await total()) === before2, 'and no points were added');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// Two tabs: random words (default) and picture. Each keeps its own list.
async function testTabs() {
  console.log('\n[tabs] random words / picture tabs, one list each');
  let page = await openPage();
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const selected = id => page.$eval('#' + id, e => e.getAttribute('aria-selected'));
  const table = () => page.$$eval('#words-table tbody tr', trs => trs.map(tr => [...tr.querySelectorAll('input')].map(i => i.value)));
  const setText = t => page.evaluate(t => { document.getElementById('words-input').value = t; renderWords(); saveRows(); }, t);

  check(await selected('tab-random') === 'true' && await selected('tab-picture') === 'false', 'the random-words tab is the default');
  check(await vis('panel-random') && !(await vis('panel-picture')), 'the default tab shows the level picker and the dice button, not the photo button');
  check((await page.$eval('#words-count', e => e.innerText)).includes('🎲'), 'an empty random list says to press the dice');

  await setText('apple\tתפוח\ndog\tכלב');
  await page.click('#tab-picture');
  check(await selected('tab-picture') === 'true' && await vis('panel-picture') && !(await vis('panel-random')), 'the picture tab shows the photo button instead');
  check((await table()).length === 0, 'the picture tab starts with its own, empty list');
  await setText('cat\tחתול\nsun\tשמש\nmoon\tירח\nstar\tכוכב');
  await page.click('#tab-random');
  check(JSON.stringify(await table()) === JSON.stringify([['apple', 'תפוח'], ['dog', 'כלב']]), 'going back to the random tab brings back its own list');

  // both lists and the last tab survive a reload
  await page.click('#tab-picture');
  await page.reload({ waitUntil: 'load' });
  check(await selected('tab-picture') === 'true', 'the last open tab is remembered');
  check((await table()).length === 4, 'the picture list is still there');
  await page.click('#tab-random');
  check((await table()).length === 2, 'and so is the random list');

  // the quiz plays the list of the tab that is open
  await page.click('#tab-picture');
  await page.click('#start-btn');
  check(await vis('start-screen') && !(await vis('game-screen')) && (await page.$eval('#start-error', e => e.innerText)).includes('לפחות 5 מילים'), `a photo list of 4 words: no quiz, it says at least 5 words are needed ("${await page.$eval('#start-error', e => e.innerText)}")`);
  await page.click('#learn-list-btn');
  check(await vis('start-screen') && !(await vis('learn-screen')), 'and no learning-then-quiz either');
  await setText('cat\tחתול\nsun\tשמש\nmoon\tירח\nstar\tכוכב\nfish\tדג');
  await page.click('#start-btn');
  check(await page.$eval('#total-progress', e => e.innerText) === '5', 'start plays the list of the open tab (picture: 5 words)');
  await page.evaluate(() => showStart());
  await page.click('#tab-random');
  await page.evaluate(() => { document.getElementById('words-input').value = 'apple\tתפוח\ndog\tכלב\ncat\tחתול\nsun\tשמש\nmoon\tירח\nstar\tכוכב'; renderWords(); saveRows(); });
  await page.click('#start-btn');
  check(await page.$eval('#total-progress', e => e.innerText) === '6', 'and in the random tab it plays the random list (6 words)');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();

  // an older single list (saved before the tabs existed) shows up in the picture tab; the random tab starts empty
  page = await openPage();
  await page.evaluate(() => { localStorage.setItem('englishquiz-words', 'old\tישן\nnew\tחדש'); localStorage.removeItem('englishquiz-mode'); localStorage.removeItem('englishquiz-words-random'); });
  await page.reload({ waitUntil: 'load' });
  check((await table()).length === 0, 'after an update the random tab starts empty');
  await page.click('#tab-picture');
  check(JSON.stringify(await table()) === JSON.stringify([['new', 'חדש'], ['old', 'ישן']]), 'a list saved by an older version appears in the picture tab (A to Z)');
  await page.close();
}

// A big emoji after every 5 / 10 (half and half) first-try answers in a row, up to 225: 30 different emojis, a mistake lowers the streak by 1, the streak carries over.
async function testStreak() {
  console.log('\n[streak] emoji after every 5 right answers in a row');
  const page = await openPage();
  await page.evaluate(() => { document.getElementById('words-input').value = Array.from({ length: 24 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n'); renderWords(); });
  const emoji = () => page.$eval('#streak-emoji', e => ({ text: e.textContent, on: e.classList.contains('on') }));
  const answer = (right, firstWrong = false) => page.evaluate((firstWrong) => {
    const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container button')];
    if (firstWrong) bs.find(b => b.innerText !== c).click();
    bs.find(b => b.innerText === c).click();
  }, firstWrong);
  const next = ms => new Promise(r => setTimeout(r, ms));
  const emojis = await page.evaluate(() => STREAK_EMOJIS);
  check(emojis.length === 30 && new Set(emojis).size === 30, `there are 30 different emojis, one per 5 / 10 in a row up to 225 (${emojis.join(' ')})`);
  // near-twins that people can not tell apart on a phone: at most one face from each family may be used
  const FAMILIES = [['😀', '😃', '😄', '😁'], ['😂', '🤣', '😹'], ['🙂', '🙃'], ['😊', '☺️'], ['🌟', '⭐'], ['😜', '😝', '😛'], ['😸', '😺', '😃']];
  const clash = FAMILIES.filter(f => f.filter(x => emojis.includes(x)).length > 1).map(f => f.filter(x => emojis.includes(x)).join(' + '));
  check(clash.length === 0, `no two emojis that look alike (${clash.join('; ') || 'ok'})`);

  await page.click('#start-btn');
  for (let i = 0; i < 4; i++) { await answer(true); await next(560); }
  check(!(await emoji()).on, 'no emoji after 4 right answers');
  await answer(true); await next(560);
  let e = await emoji();
  check(e.on && e.text === emojis[0], `the 1st emoji appears after 5 in a row (${e.text})`);
  for (let i = 0; i < 4; i++) { await answer(true); await next(560); }
  check((await emoji()).text === emojis[0], 'it stays the same until the next 5 (9 in a row)');
  await answer(true); await next(560);
  e = await emoji();
  check(e.on && e.text === emojis[1], `a happier one after 10 in a row (${e.text})`);
  await answer(true, true); await next(560);   // a mistake first, then the right answer
  check(await page.evaluate(() => streak) === 9 && (await emoji()).on && (await emoji()).text === emojis[0], 'one wrong first try at 10 in a row lowers the streak to 9: back to the 1st emoji');
  await page.evaluate(() => { streak = 5; shownStage = 0; updateStreakEmoji(); });
  await answer(true, true); await next(560);   // 5 -> 4
  check(await page.evaluate(() => streak) === 4 && !(await emoji()).on, 'a wrong first try at 5 lowers it to 4: the emoji fades away');
  await answer(true); await next(560);
  check((await emoji()).on && (await emoji()).text === emojis[0], 'and 1 more right answer (4 -> 5) brings the 1st emoji back');
  await page.evaluate(() => { streak = 85; shownStage = 0; updateStreakEmoji(); });
  await answer(true, true); await next(560);   // 85 -> 84
  check(await page.evaluate(() => streak) === 84 && (await emoji()).text === emojis[14], 'a wrong first try at 85 lowers it to 84 and the emoji drops to the 15th');

  // the streak carries on into the next round and through the menu; only a wrong first try lowers it
  await page.evaluate(() => { streak = 14; shownStage = 0; updateStreakEmoji(); });   // 14 in a row: 2nd emoji
  const before = (await emoji()).text;
  await page.evaluate(() => restartGame());
  check((await emoji()).on && (await emoji()).text === before, 'a new round keeps the emoji of the streak');
  await answer(true, true); await next(560);   // a wrong first try at 0 points
  check(await page.evaluate(() => totalScore) === 0 && await page.$eval('#score', e => e.textContent) === '0', 'a wrong first try at 0 points keeps the points at 0 (never below)');
  // steps, half and half: emojis 1-15 every 5 (5..75), 16-30 every 10 (85..225)
  const stageAt = async s => { await page.evaluate(s => { streak = s; shownStage = 0; updateStreakEmoji(); }, s); return (await emoji()).text; };
  check(await stageAt(70) === emojis[13], '70 in a row shows the 14th emoji');
  check(await stageAt(75) === emojis[14], '75 in a row shows the 15th emoji');
  check(await stageAt(84) === emojis[14], '84 in a row still shows the 15th (the step is now 10)');
  check(await stageAt(85) === emojis[15], '85 in a row shows the 16th emoji');
  check(await stageAt(125) === emojis[19] && emojis[19] === '💯', `125 in a row shows the 20th emoji (${(await emoji()).text})`);
  check(await stageAt(224) === emojis[28], `224 in a row shows the 29th emoji (${(await emoji()).text})`);
  await answer(true); await next(560);
  check((await emoji()).text === emojis[29], `225 in a row shows the 30th, top emoji (${(await emoji()).text})`);
  await page.evaluate(() => { streak = 400; updateStreakEmoji(); });
  check((await emoji()).text === emojis[29], 'and it stays at the 30th beyond that');
  await page.evaluate(() => showStart());
  check((await emoji()).on && (await emoji()).text === emojis[29], 'back at the menu the streak is kept');
  await page.evaluate(() => { streak = 7; shownStage = 0; updateStreakEmoji(); });
  await page.evaluate(() => showStart());
  check((await emoji()).text === emojis[0], 'going to the menu does not reset the streak');
  // the streak survives a reload
  await page.evaluate(() => { streak = 23; shownStage = 0; updateStreakEmoji(); });
  await page.reload();
  check(await page.evaluate(() => streak) === 23 && (await emoji()).on && (await emoji()).text === emojis[3], 'after a reload the streak (23) and its emoji are restored');
  await page.evaluate(() => { streak = 3; updateStreakEmoji(); });
  await page.reload();
  check(await page.evaluate(() => streak) === 3 && !(await emoji()).on, 'a small streak is restored too, with no emoji yet');
  // the main screen shows a small copy of the emoji
  const menu = () => page.$eval('#menu-streak', e => ({ text: e.textContent, visible: e.getBoundingClientRect().height > 0 && e.offsetParent !== null }));
  check((await menu()).text === '' , 'main screen: no small emoji below 5 in a row');
  await page.evaluate(() => { streak = 23; updateStreakEmoji(); });
  check((await menu()).text === emojis[3] && (await menu()).visible, 'main screen: the small emoji of the current streak is visible');
  await page.evaluate(() => { streak = 11; updateStreakEmoji(); });
  check((await menu()).text === emojis[1], 'main screen: it follows the streak (11 -> 2nd emoji)');
  check(!(await page.$('#streak-next')), 'the quiz has no "more to the next emoji" counter');
  await page.evaluate(() => { streak = 11; updateStreakEmoji(); });
  check(!(await page.$('#menu-streak-count')), 'main screen: the small emoji has no stage number next to it');
  await page.evaluate(() => { streak = 11; updateStreakEmoji(); });
  await page.reload();
  check((await menu()).text === emojis[1] && (await menu()).visible, 'main screen: still there after a reload');
  // the points total and the small emoji share one line
  await page.evaluate(() => { localStorage.setItem('x', '1'); document.getElementById('grand-total').innerText = '⭐ סה״כ נקודות: 12'; });
  const sameLine = await page.evaluate(() => { const a = document.getElementById('grand-total').getBoundingClientRect(), b = document.getElementById('menu-streak').getBoundingClientRect(); return { dy: Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2), ah: a.height, bh: b.height }; });
  check(sameLine.dy < Math.max(sameLine.ah, sameLine.bh) / 2, `main screen: the points and the small emoji are on the same line (vertical centres ${Math.round(sameLine.dy)}px apart)`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// Runs a photo test on every fixture of its kind; a third argument on the command line picks one file (substring).
async function eachFixture(kind, run) {
  for (const fx of FIXTURES[kind]) {
    if (process.argv[3] && !fx.file.includes(process.argv[3])) continue;
    if (!fs.existsSync(path.resolve(here, 'fixtures', fx.file))) { console.log(`\n[${kind}] SKIPPED - tests/fixtures/${fx.file} not found (photos are git-ignored)`); continue; }
    await run(fx);
  }
}

// The 📚 learning tab: each level's categories as a path of steps (big categories split into parts of up to 15).
// Only the first unfinished step is open. A step = cards with the English word and the Hebrew together, then a short
// quiz on those words; only a quiz with no mistakes opens the next step.
async function testLearn() {
  console.log('\n[learn] learning path by category: a learn and a quiz button for every part, green when its quiz is passed');
  const newbie = await openPage(undefined, { fresh: true });
  await newbie.waitForFunction(() => document.querySelectorAll('#cat-list .cat-step').length > 0, { timeout: 10000 });
  check(await newbie.$eval('#tab-category', e => e.getAttribute('aria-selected')) === 'true' && await newbie.$eval('#panel-category', e => getComputedStyle(e).display !== 'none'), 'a new user starts on the learning tab, with the path shown');
  await newbie.close();
  const page = await openPage();
  const bankSteps = lv => {   // the steps the page should build from the level file
    const cats = [];
    for (const l of fs.readFileSync(path.join(root, 'wordbank', `level-${lv}.txt`), 'utf8').split(/\r?\n/)) {
      if (l.startsWith('#')) cats.push({ name: l.slice(1).trim(), n: 0, words: [] }); else if (l.includes('|')) { cats[cats.length - 1].n++; cats[cats.length - 1].words.push(l.split('|')); }
    }
    return cats.flatMap(c => { const parts = Math.ceil(c.n / (lv <= 2 ? 10 : 15)), size = Math.ceil(c.n / parts); return Array.from({ length: parts }, (_, p) => ({ name: c.name, n: Math.min(size, c.n - p * size), catWords: c.words })); });
  };
  const steps = () => page.$$eval('#cat-list .cat-row', rows => rows.map(r => {
    const c = r.querySelector('.cat-step');
    return { done: c.classList.contains('done'), name: c.querySelector('.cat-name').textContent, meta: c.querySelector('.cat-meta').textContent, state: c.querySelector('.cat-state').textContent,
      learn: !!r.querySelector('.cat-learn:not([disabled])'), quiz: !!r.querySelector('.cat-quiz:not([disabled])') };
  }));
  const row = i => `#cat-list .cat-row:nth-of-type(${i + 1})`;
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const text = id => page.$eval('#' + id, e => e.textContent);
  const progress = () => page.evaluate(() => JSON.parse(localStorage.getItem('englishquiz-learn-progress')));
  const fireworks = () => page.evaluate(() => { const f = !!document.getElementById('fireworks'); document.querySelectorAll('#fireworks').forEach(c => c.remove()); return f; });
  const finishCards = () => page.evaluate(() => { for (let i = 0; i < learn.step.words.length; i++) learnStep(1); });
  // plays the open quiz to the end; the first `wrong` questions get a wrong answer first
  const playQuiz = (wrong = 0) => page.evaluate(wrong => {
    for (let k = 0; currentIndex < wordsData.length; k++) {
      const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container button')];
      if (k < wrong) bs.find(b => b.innerText !== c).click();
      bs.find(b => b.innerText === c).click();
      clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion();
    }
  }, wrong);
  const doStep = async (wrong = 0) => { await finishCards(); await page.click('#learn-quiz-btn'); await playQuiz(wrong); };
  const quizReady = () => page.waitForFunction(() => document.getElementById('game-screen').style.display !== 'none' && wordsData.length > 0, { timeout: 10000 });

  await page.evaluate(() => { window.unlockSounds = 0; playUnlockSound = () => window.unlockSounds++; });   // count the jingle instead of playing it
  const sounds = () => page.evaluate(() => window.unlockSounds);
  await page.select('#level-select', '1');
  await page.click('#tab-category');
  await page.waitForFunction(() => document.querySelectorAll('#cat-list .cat-step').length > 0, { timeout: 10000 });
  const want = bankSteps(1);
  let st = await steps();
  check(st.length === want.length && st.every((s, i) => s.name === `${i + 1}. ${want[i].name}` && s.meta.endsWith(`${want[i].n} מילים`)), `level 1 shows one part per category (big ones split): ${st.length} parts, every Hebrew category name in order`);
  check(want.every(w => w.n >= 4 && w.n <= 10), 'every part of level 1 has 4-10 words');
  check(st.every(s => s.learn && s.quiz && !s.done && s.state === ''), 'nothing is locked: every part has a 📖 learn and a 📝 quiz button, none is green yet');
  check(!(await page.$$eval('#cat-list .cat-row', rs => rs.some(r => r.textContent.includes('🔒')))), 'no topic is locked (only the 🎁 prize box at the end)');
  check((await text('path-progress')) === `✅ 0/${want.length}`, 'the path counts 0 passed parts');
  check(!(await vis('words-count')) && !(await page.$eval('#start-btn', e => e.getBoundingClientRect().width > 0)) && !(await page.$eval('#learn-list-btn', e => e.getBoundingClientRect().width > 0)), 'the word list and its learn / quiz buttons are hidden in the learning tab');
  check((await page.$eval('#cat-level-select', e => e.value)) === '1', 'the learning tab uses the chosen level');

  // the cards of part 1
  await page.click(`${row(0)} .cat-learn`);
  check(await vis('learn-screen') && !(await vis('start-screen')), 'the 📖 button shows the learning cards');
  const first = await page.evaluate(() => ({ en: document.getElementById('learn-word').textContent, he: document.getElementById('learn-meaning').textContent, n: learn.step.words.length, words: learn.step.words.map(w => w.en) }));
  const l1 = Object.fromEntries(fs.readFileSync(path.join(root, 'wordbank', 'level-1.txt'), 'utf8').split(/\r?\n/).filter(l => l.includes('|')).map(l => l.split('|')));
  const both = await page.evaluate(() => { const v = id => { const r = document.getElementById(id).getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }; return v('learn-word') && v('learn-meaning'); });
  check(first.n === want[0].n && l1[first.en] === first.he && both, `the card shows a word of the part and its Hebrew meaning together, both in view (${first.en} = ${first.he})`);
  check(!(await page.$eval('#learn-next', e => e.disabled)) && await page.$eval('#learn-prev', e => e.disabled), '"next" works right away (and there is no previous card)');
  await page.click('#learn-next');
  check((await text('learn-count')) === `2/${first.n}`, 'next shows the 2nd card');
  await page.click('#learn-prev');
  check((await text('learn-count')) === `1/${first.n}`, 'previous goes back');
  for (let i = 0; i < first.n; i++) {
    if (i === first.n - 1) check((await text('learn-next')).includes('סיום'), 'on the last card the button says finish');
    await page.click('#learn-next');
  }
  check(await vis('learn-done-screen') && (await text('learn-unlock')).includes('בוחן'), 'after the last card: well done, now a short quiz');
  check(!(await progress()), 'learning the cards alone does not mark the part as passed');

  // the quiz of part 1
  await page.click('#learn-quiz-btn');
  check(await vis('game-screen'), 'the quiz starts');
  const quiz = await page.evaluate(() => wordsData.map(w => ({ word: w.word, correct: w.correct, dynamics: w.dynamics })));
  const catHe = new Set(want[0].catWords.map(w => w[1]));
  check(quiz.length === first.n && quiz.every(q => first.words.includes(q.word) && l1[q.word] === q.correct), `the quiz asks exactly the ${first.n} words of the part`);
  check(quiz.every(q => q.dynamics.length === 3 && new Set([q.correct, ...q.dynamics]).size === 4 && q.dynamics.every(d => catHe.has(d))), 'every question has 4 different answers, the wrong ones from the same category');
  await playQuiz(1);   // one mistake
  check(await vis('summary-screen') && (await text('step-result')).includes('בירוק') && (await text('step-result')).includes('בלי טעויות'), `one mistake: the summary says the part turns green only with no mistakes (${await text('step-result')})`);
  check(!(await progress()) && await sounds() === 0 && !(await fireworks()), 'not passed: nothing saved, no sound, no fireworks');
  const onlyBack = () => page.evaluate(() => [...document.querySelectorAll('#summary-screen .btn-restart')].filter(b => getComputedStyle(b).display !== 'none').map(b => b.id || b.textContent.trim()));
  check(JSON.stringify(await onlyBack()) === '["change-words-btn"]' && (await text('change-words-btn')).includes('מסלול'),
        `the summary of a learning quiz has only the button back to the path (no try again / practice / next topic): ${JSON.stringify(await onlyBack())}`);
  await page.click('#change-words-btn');
  await page.waitForSelector('#cat-list .cat-quiz');
  await page.click(`${row(0)} .cat-quiz`);
  await quizReady();
  await playQuiz(0);
  check((await text('step-result')).includes('בירוק') && JSON.stringify(await onlyBack()) === '["change-words-btn"]', `taking the part's quiz again from the path and passing it: the part is green now (${await text('step-result')}), still only the back button`);
  check(JSON.stringify((await progress())[1]) === '[0]', 'the passed part is saved on the device');
  check(await sounds() === 1, 'the happy sound plays once');
  check(await fireworks(), '🎆 fireworks when the quiz of the part is passed');
  await page.click('#change-words-btn');
  await page.waitForSelector('#cat-list .cat-step.done');
  st = await steps();
  check(st[0].done && st[0].state === '✅' && !st[1].done && st.slice(1).every(s => s.learn && s.quiz), 'back on the path: part 1 is green with ✅, the others stay white and open');

  // any part, in any order: the 📝 button of part 4 goes straight to its quiz
  const step4 = want[3];
  await page.click(`${row(3)} .cat-quiz`);
  await quizReady();
  const quiz4 = await page.evaluate(() => wordsData.map(w => w.word)), words4 = step4.catWords.map(w => w[0]);
  check(await vis('game-screen') && !(await vis('start-screen')) && !(await vis('learn-screen')) && quiz4.length === step4.n && quiz4.every(w => words4.includes(w)), `the 📝 button of part 4 starts its quiz right away, without the cards (${quiz4.length} words)`);
  await playQuiz(0);
  check(JSON.stringify((await progress())[1]) === '[0,3]' && await fireworks() && await sounds() === 2, 'passing it marks part 4 (parts 2-3 not needed first), with fireworks');
  await page.click('#change-words-btn');
  await page.waitForFunction(() => document.querySelectorAll('#cat-list .cat-step.done').length === 2, { timeout: 10000 });
  st = await steps();
  check(st[0].done && !st[1].done && !st[2].done && st[3].done && (await text('path-progress')) === `✅ 2/${want.length}`, 'the path: parts 1 and 4 green, 2 and 3 white, ✅ 2');

  // a passed part can be learned and quizzed again: passing it a second time turns it purple (💜, with the sound); a third time adds nothing
  await page.click(`${row(0)} .cat-learn`);
  check(await vis('learn-screen'), 'a passed part can be learned again');
  await doStep(0);
  check((await text('step-result')).includes('סגול') && JSON.stringify((await progress())[1]) === '[0,3]' && (await page.evaluate(() => [...purpleSet(1)].join())) === '0' && await sounds() === 3 && await fireworks(), 'passing its quiz a second time: it turns purple, fireworks, the sound');
  await doStep(0);
  check((await text('step-result')) === '✅ עברתם את הבוחן!' && (await page.evaluate(() => [...purpleSet(1)].join())) === '0' && await sounds() === 3, 'a third time: "passed", no sound, nothing new');
  await page.click('#change-words-btn');
  check(await vis('start-screen') && await page.$eval('#tab-category', e => e.getAttribute('aria-selected')) === 'true', '"back to the path" from the summary shows the path');

  // progress saved by the older version (a count of parts passed in order) still shows
  await page.evaluate(() => { learnProgress = { 1: 2 }; localStorage.setItem('englishquiz-learn-progress', JSON.stringify(learnProgress)); renderPath(); });
  await page.waitForFunction(() => document.querySelectorAll('#cat-list .cat-step.done').length === 2, { timeout: 10000 });
  st = await steps();
  check(st[0].done && st[1].done && !st[2].done, 'older saved progress (2 parts in order) shows parts 1-2 green');

  // survives a reload; levels are separate; the last part of a level offers the next level
  await page.reload();
  await page.waitForFunction(() => document.querySelectorAll('#cat-list .cat-step').length > 0, { timeout: 10000 });
  st = await steps();
  check(await page.$eval('#tab-category', e => e.getAttribute('aria-selected')) === 'true' && st[0].done && st[1].done && !st[2].done, 'after a reload the learning tab and the progress are back');
  const n5 = bankSteps(5).length;
  await page.select('#cat-level-select', '5');
  await page.waitForFunction(n => document.querySelectorAll('#cat-list .cat-step').length === n, { timeout: 10000 }, n5);
  st = await steps();
  check(st.every(s => !s.done && s.learn && s.quiz), `level 5 has its own path (${n5} parts), nothing passed yet`);
  check((await page.$eval('#level-select', e => e.value)) === '5', 'changing the level here changes it in the random tab too');
  await page.evaluate(n => { learnProgress = { 1: [0, 1], 5: Array.from({ length: n - 1 }, (_, i) => i) }; localStorage.setItem('englishquiz-learn-progress', JSON.stringify(learnProgress)); renderPath(); }, n5);
  await page.waitForFunction(n => document.querySelectorAll('#cat-list .cat-step.done').length === n - 1, { timeout: 10000 }, n5);
  const pts = () => page.evaluate(() => [grandTotal, +localStorage.getItem('englishquiz-total-points'), JSON.parse(localStorage.getItem('englishquiz-level-bonus') || '[]')]);
  const prize = () => page.$eval('#cat-list .cat-prize:not(.mid)', b => ({ cls: b.className, name: b.querySelector('.cat-name').textContent, meta: b.querySelector('.cat-meta').textContent, last: b.nextElementSibling === b.parentNode.lastElementChild && b.nextElementSibling.classList.contains('tier2') }));
  let pz = await prize();
  check(pz.cls.includes('locked') && pz.name.includes('750') && pz.last, `after the last topic there is a locked box that says "${pz.name}" (and the second box under it)`);
  const before = await pts();
  await page.click('#cat-list .cat-prize:not(.mid)');
  check((await pts())[0] === before[0] && !(await page.$('#level-bonus')) && (await text('cat-status')).includes('🔒'), 'tapping it while locked gives nothing and says how to open it');
  await page.click(`${row(n5 - 1)} .cat-learn`);
  await doStep(0);
  check((await text('step-result')).includes('ברמה 5') && (await text('step-result')).includes('750') && !(await vis('next-step-btn')), 'passing the last part of level 5 says all its topics are passed and the 750 box opened');
  let after = await pts();
  check(after[0] === before[0] && !(await page.$('#level-bonus')), 'the bonus is not given by itself: it waits in the box');
  await page.click('#change-words-btn');
  await page.waitForFunction(() => document.querySelector('#cat-list .cat-prize:not(.mid).open'), { timeout: 10000 });
  // 🏆 tapping the open box starts the level's big quiz: 100 different words of the level; 70 right on the first try give 750 points, once
  const playExam = n => page.evaluate(n => {   // the first n words right on the first try, the rest after a wrong answer
    for (let k = 0; currentIndex < wordsData.length; k++) {
      const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container .btn-answer')];
      if (k >= n) bs.find(x => x.innerText !== c).click();
      bs.find(x => x.innerText === c).click();
      clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion();
    }
  }, n);
  const openExam = async () => {
    await page.click('#cat-list .cat-prize:not(.mid)');
    await page.waitForFunction(() => getComputedStyle(document.getElementById('game-screen')).display !== 'none' && stepQuiz && stepQuiz.exam, { timeout: 5000 });
  };
  const money = () => page.evaluate(() => grandTotal + pendingCoins);   // (a quiz's own points wait in its box)
  await openExam();
  const ex = await page.evaluate(() => ({ n: wordsData.length, uniq: new Set(wordsData.map(w => w.word.toLowerCase())).size, opts: wordsData.every(w => w.dynamics.length === 3 && !w.dynamics.includes(w.correct)) }));
  check(ex.n === 100 && ex.uniq === 100 && ex.opts, `tapping the open box starts a quiz of 100 different words of the level, each with 3 wrong answers (${ex.n}, ${ex.uniq} different)`);
  // 🎯 under the header: how many right answers are still needed; once it can't be won any more, it says so and can start again
  const need = () => page.evaluate(() => { const e = document.getElementById('exam-need'); return { shown: !e.hidden, text: document.getElementById('exam-need-text').textContent, again: !document.getElementById('exam-again-btn').hidden, cls: e.className }; });
  let nd = await need();
  check(nd.shown && nd.text.includes('0/70 תשובות נכונות') && nd.text.includes('750') && !nd.again, `the prize quiz shows the right answers out of the 70 needed ("${nd.text}")`);
  const answer = (right, times = 1) => page.evaluate((right, times) => { for (let t = 0; t < times; t++) {
    const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container .btn-answer')];
    if (!right) bs.find(x => x.innerText !== c).click();
    bs.find(x => x.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); } }, right, times);
  await answer(true);
  check((await need()).text.includes('1/70'), 'a right answer: 1/70');
  await answer(false, 30);   // 31 questions done (1 right): 69 more right of the 69 left - still possible
  nd = await need();
  check(nd.text.includes('1/70') && !nd.again, `30 wrong: still 1/70, and 69 more right in the 69 questions left is still possible ("${nd.text}")`);
  await page.evaluate(() => { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container .btn-answer')].find(x => x.innerText !== c).click(); });
  nd = await need();
  check(nd.again && nd.cls.includes('lost') && nd.text.includes('אי אפשר'), `one more wrong answer: it can't be won now - it says so and offers to start again ("${nd.text}")`);
  await page.click('#exam-again-btn');
  await page.waitForFunction(() => currentIndex === 0 && stepQuiz && stepQuiz.exam && wordsData.length === 100, { timeout: 5000 });
  nd = await need();
  check(nd.text.includes('0/70') && !nd.again && (await page.evaluate(() => correctFirstTryCount)) === 0, 'starting again: a new prize quiz from the first question');
  let base = await money();
  await playExam(69);
  await new Promise(r => setTimeout(r, 750));
  after = await pts();
  check(!after[2].includes(5) && !(await page.$('#level-bonus')) && (await text('step-result')).includes('69') && (await text('step-result')).includes('70'), `69 right: no prize, and it says 70 are needed ("${await text('step-result')}")`);
  check(!(await vis('restart-btn')) && !(await vis('practice-missed-btn')) && !(await vis('next-step-btn')) && (await text('change-words-btn')).includes('מסלול'), 'its result screen leads back to the path (no other quiz buttons)');
  check(await vis('exam-retry-btn'), 'and offers to try the prize quiz again');
  await page.click('#exam-retry-btn');
  await page.waitForFunction(() => getComputedStyle(document.getElementById('game-screen')).display !== 'none' && currentIndex === 0 && stepQuiz && stepQuiz.exam, { timeout: 5000 });
  check((await need()).text.includes('0/70'), 'trying again starts a new prize quiz');
  await playExam(69);
  await new Promise(r => setTimeout(r, 750));
  await page.click('#change-words-btn');
  await page.waitForFunction(() => document.querySelector('#cat-list .cat-prize:not(.mid).open'), { timeout: 10000 });
  check(true, 'the box stays open to try again');
  await openExam();
  base = await money();
  // 🏁 70 right: the quiz can end right there, with the prize (the other 30 questions not needed)
  await answer(true, 69);
  check(await page.$eval('#exam-stop-btn', e => e.hidden), 'at 69/70 there is no button to finish yet');
  await answer(true);
  nd = await need();
  check(!(await page.$eval('#exam-stop-btn', e => e.hidden)) && nd.cls.includes('done') && nd.text.includes('70/70'), `at 70/70 a button to finish now and take the prize ("${nd.text}")`);
  await page.click('#exam-stop-btn');
  await page.waitForFunction(() => getComputedStyle(document.getElementById('summary-screen')).display !== 'none', { timeout: 5000 });
  check((await text('summary-stats')).includes('70 מתוך 70') && (await text('step-result')).includes('מתוך 70'), `finishing: the result counts only the 70 questions answered ("${await text('summary-stats')}")`);
  after = await pts();
  const got = (await money()) - base - (await page.evaluate(() => pendingCoins));
  check(got === 750 && after[1] === after[0] && after[2].includes(5) && (await text('step-result')).includes('750'), `70 right: 750 points right away, saved (+${got}, levels ${JSON.stringify(after[2])}, "${await text('step-result')}")`);
  await page.waitForSelector('#level-bonus', { timeout: 4000 });
  await new Promise(r => setTimeout(r, 2300));
  const lb = await page.evaluate(() => { const p = document.getElementById('level-bonus'), c = p.querySelector('.lb-card').getBoundingClientRect();
    return { n: p.querySelector('.lb-n').textContent, title: p.querySelector('.lb-title').textContent, rain: p.querySelectorAll('.lb-rain span').length, fw: !!document.getElementById('fireworks'),
      fits: c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight }; });
  check(lb.n === '750' && lb.title.includes('5') && lb.rain > 10 && lb.fw && lb.fits, `a golden pop-up: the points count up to +${lb.n}, coins rain (${lb.rain}), fireworks, and it fits the screen ("${lb.title}")`);
  await page.click('#level-bonus');
  check(!(await page.$('#level-bonus')), 'a tap closes it');
  await page.click('#change-words-btn');
  await page.waitForFunction(() => document.querySelector('#cat-list .cat-prize:not(.mid).taken'), { timeout: 10000 });
  pz = await prize();
  check(pz.cls.includes('taken'), 'the box now shows the prize was taken');
  check(pz.meta.includes('אפשר לעשות שוב') && !pz.meta.includes('חצי'), `and that its quiz can be played again (without saying it is for half the points) ("${pz.meta}")`);
  // 🔁 a taken box: its quiz again, for regular points only (no bonus)
  const t0 = await money();
  await openExam();
  check((await page.$eval('#exam-need-text', e => e.textContent)).includes('כבר קיבלתם') && (await page.$eval('#exam-again-btn', e => e.hidden)), 'played again, the quiz says the prize was taken');
  await playExam(100);
  await new Promise(r => setTimeout(r, 1500));
  const again = (await money()) - t0;
  check(again === 50 && !(await page.evaluate(() => document.body.innerText.includes('חצי'))) && !(await page.$('#level-bonus')) && JSON.stringify((await pts())[2]) === JSON.stringify(after[2]) && (await text('step-result')).includes('כבר קיבלתם'), `all 100 right again: half the points (+${again}), no bonus, and nothing says "half" ("${await text('step-result')}")`);
  check(await vis('exam-retry-btn'), 'and it can be played again');
  await page.click('#change-words-btn');
  await page.waitForFunction(() => document.querySelector('#cat-list .cat-prize:not(.mid).taken'), { timeout: 10000 });
  const t1 = await money();
  await page.evaluate(() => { levelBonus(4, 0); });
  await page.waitForSelector('#level-bonus', { timeout: 4000 });
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !document.getElementById('level-bonus'), { timeout: 4000 });
  check((await money()) === t1 + 500, 'the phone back button closes it too (another level: another 500)');
  // 🔥 10 days in a row: the box says 1500 and its quiz gives 1500
  await page.evaluate(() => { daily = { last: dayStr(), days: 10 }; levelBonusGiven = levelBonusGiven.filter(l => l !== 5); renderPath(); });
  await page.waitForFunction(() => document.querySelector('#cat-list .cat-prize:not(.mid).open'), { timeout: 10000 });
  pz = await prize();
  check(pz.name.includes('1500') && pz.name.includes('🔥'), `on a 🔥 streak the box says "${pz.name}"`);
  await openExam();
  base = await money();
  await playExam(100);
  const got2 = (await money()) - base - (await page.evaluate(() => pendingCoins));
  await page.waitForSelector('#level-bonus', { timeout: 4000 });
  await new Promise(r => setTimeout(r, 2300));
  const fireLb = await page.$eval('#level-bonus', p => [p.querySelector('.lb-n').textContent, p.querySelector('.lb-sub').textContent]);
  check(got2 === 1500 && fireLb[0] === '1500' && fireLb[1].includes('🔥'), `and gives 1500 (+${got2}; the pop-up counts to +${fireLb[0]}, "${fireLb[1]}")`);
  await page.click('#level-bonus');
  await page.click('#change-words-btn');
  await page.evaluate(() => { daily = { last: '', days: 0 }; grandTotal -= 1500; });
  await page.evaluate(() => { levelBonusGiven = []; localStorage.removeItem('englishquiz-level-bonus'); grandTotal -= 1500; localStorage.setItem('englishquiz-total-points', String(grandTotal)); });
  await fireworks();   // clear them (the check below must not see these)
  // (already back on the path)
  await page.waitForFunction(() => document.querySelectorAll('#cat-list .cat-learn').length > 0, { timeout: 10000 });

  // a quiz from the random tab is not a part's quiz
  await page.click('#tab-random');
  await page.evaluate(() => { document.getElementById('words-input').value = 'cat\tחתול\ndog\tכלב\nsun\tשמש\nmoon\tירח'; renderWords(); startFromInput(); });
  await playQuiz(2);   // 50%: no fireworks from the score either (a perfect score has them anyway, see the celebrate test)
  check(!(await vis('step-result')) && !(await vis('next-step-btn')) && (await text('change-words-btn')) === 'החלפת מילים' && !(await fireworks()), 'a quiz from the random tab shows the usual summary (no topic fireworks)');
  await page.evaluate(() => showStart());
  await page.click('#tab-category');
  await page.waitForSelector('#cat-list .cat-learn');

  // every learning screen fits common phones without page scrolling
  for (const [w, h] of [[320, 568], [360, 640], [390, 844]]) {
    await page.setViewport({ width: w, height: h });
    const over = () => page.evaluate(() => Math.max(document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth));
    await page.evaluate(() => showStart());
    await page.waitForSelector('#cat-list .cat-learn');
    const pathO = await over();
    const rowFits = await page.$eval('#cat-list .cat-row', r => r.scrollWidth <= r.clientWidth);
    await page.click(`${row(0)} .cat-learn`);
    const cardO = await over();
    await finishCards();
    const doneO = await over();
    await page.click('#learn-quiz-btn');
    const quizO = await over();
    await playQuiz(2);   // a summary with missed words
    const sumO = await over();
    await page.evaluate(() => restartGame());
    await playQuiz(0);   // a summary with the bonus badge, "passed" and "next topic"
    const sum2O = await over();
    await fireworks();
    check(rowFits && Math.max(pathO, cardO, doneO, quizO, sumO, sum2O) <= 0, `${w}x${h}: the path (a row with both buttons), the card, the well-done screen, the quiz and both summaries fit without page scrolling (${pathO}/${cardO}/${doneO}/${quizO}/${sumO}/${sum2O}px)`);
  }
  // a card shows only the word's own picture: a word without one shows none (never its category's, e.g. 🍕 on "fork")
  const pics = await page.evaluate(async () => {
    const steps = learnSteps(await loadLevel(1)), out = {};
    for (const [i, s] of steps.entries()) for (const [j, w] of s.words.entries()) {
      const key = w.pic ? 'with' : 'without';
      if (out[key]) continue;
      await startLearning(1, i); learn.i = j; showCard();
      const e = document.getElementById('learn-emoji');
      out[key] = { en: w.en, pic: w.pic, shown: e.textContent, visible: getComputedStyle(e).display !== 'none' };
    }
    return out;
  });
  check(pics.with.shown === pics.with.pic && pics.with.visible, `a word with a picture shows it (${pics.with.en} ${pics.with.shown})`);
  check(pics.without.shown === '' && !pics.without.visible, `a word without a picture shows no picture at all (${pics.without.en})`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// The 🛒 shop: the total points buy a character (shown next to the title) and a background. Buying takes two taps,
// bought items stay bought and switching between them is free.
async function testShop() {
  console.log('\n[shop] spending the points on a character and a background');
  const page = await openPage();
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const text = id => page.$eval('#' + id, e => e.textContent);
  const item = (box, id) => `#${box} .shop-item[data-id="${id}"]`;
  const cls = (box, id) => page.$eval(item(box, id), e => e.className);
  const total = () => page.evaluate(() => +localStorage.getItem('englishquiz-total-points') || 0);
  // ✋ buying = holding the item (the one that asks "buy?") pressed for a second
  const hold = async (sel, ms = 1150) => {
    const el = await page.$(sel);
    await el.evaluate(e => e.scrollIntoView({ block: 'center' }));
    const b = await el.boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await page.mouse.down(); await new Promise(r => setTimeout(r, ms)); await page.mouse.up();
    await new Promise(r => setTimeout(r, 50));
  };

  check(await vis('shop-btn'), 'the main screen has a shop button');
  await page.click('#shop-btn');
  check(await vis('shop-screen') && !(await vis('start-screen')), 'it opens the shop');
  check((await page.$$('#shop-avatars .shop-item')).length >= 10 && (await page.$$('#shop-themes .shop-item')).length >= 5, 'the shop has characters and backgrounds');
  const soc = await page.evaluate(() => ({ in: [...document.querySelectorAll('#shop-soccer .shop-item')].map(b => b.dataset.id), out: [...document.querySelectorAll('#shop-avatars .shop-item')].map(b => b.dataset.id), all: SHOP_AVATARS.length, unique: new Set(SHOP_AVATARS.map(a => a.price)).size === SHOP_AVATARS.length }));
  check(soc.in.length === 8 && soc.in.slice(0, 2).join() === 'fbbull,fbrooster' && soc.in.at(-1) === 'messi' && soc.unique && !soc.out.some(i => soc.in.includes(i)) && soc.in.length + soc.out.length === soc.all, `⚽ the ${soc.in.length} football players have a part of their own in the shop (${soc.in})`);
  check((await cls('shop-avatars', 'dog')).includes('active') && (await text('menu-avatar')) === '🐶', `everyone has the 🐶 puppy without buying it, and it is in use from the start (${await cls('shop-avatars', 'dog')} / ${await text('menu-avatar')})`);
  check((await text('shop-balance')).includes('0') && (await cls('shop-avatars', 'cat')).includes('poor'), 'with 0 points everything costs more than you have');
  await page.click(item('shop-avatars', 'cat'));
  check((await text('shop-msg')).includes('חסרים') && (await total()) === 0, 'tapping an item you cannot afford says how many points are missing and buys nothing');
  check((await cls('shop-themes', 'purple')).includes('active'), 'the purple background is free and in use');

  // 55 points
  await page.evaluate(() => { localStorage.setItem('englishquiz-total-points', '65'); });
  await page.reload();
  check(await vis('shop-screen') && !(await vis('start-screen')), 'after a reload the app reopens in the shop, where it was');
  check((await text('shop-balance')).includes('65'), 'the shop shows the points (65)');
  await page.evaluate(() => { window.__sounds = 0; playUnlockSound = () => window.__sounds++; });
  await page.click(item('shop-avatars', 'cat'));
  check((await cls('shop-avatars', 'cat')).includes('confirm') && (await total()) === 65 && (await text('shop-msg')).includes('החזיקו'), 'the first tap asks "buy?" (hold to buy) and buys nothing yet');
  check((await page.$eval(item('shop-avatars', 'cat'), e => e.querySelector('.shop-price').textContent)).includes('✋') && !!(await page.$(item('shop-avatars', 'cat') + ' .hold-fill')), 'the item says to hold it, and has the bar that fills');
  await page.click(item('shop-avatars', 'cat'));
  check((await total()) === 65 && (await cls('shop-avatars', 'cat')).includes('confirm') && (await text('shop-msg')).includes('שנייה'), 'a quick second tap buys nothing: it says to hold for a second');
  await hold(item('shop-avatars', 'cat'), 400);
  check((await total()) === 65 && !(await cls('shop-avatars', 'cat')).includes('holding'), 'letting go after less than a second buys nothing (the bar empties)');
  await hold(item('shop-avatars', 'cat'));
  check((await total()) === 45 && (await cls('shop-avatars', 'cat')).includes('active') && (await text('shop-balance')).includes('45'), 'holding it for a second buys the cat: 45 points left, and the cat is in use (letting go does not take it off)');
  check((await page.evaluate(() => window.__sounds)) === 1 && (await text('shop-msg')).includes('קניתם'), 'buying plays the happy sound and says so');
  check((await text('menu-avatar')) === '🐱', 'the cat shows next to the title on the main screen');
  await page.click(item('shop-themes', 'ocean'));
  await hold(item('shop-themes', 'ocean'));
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundImage);
  check((await total()) === 20 && bg.includes('0, 82, 212'), `buying the sea background changes the page background (${bg.slice(0, 60)}...)`);
  await page.click(item('shop-avatars', 'dog'));
  check((await total()) === 20 && (await text('menu-avatar')) === '🐶', 'switching back to a character you own is free');
  await page.click(item('shop-avatars', 'dog'));
  check((await text('menu-avatar')) === '', 'tapping the character in use takes it off');
  await page.click(item('shop-themes', 'purple'));
  check((await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).includes('74, 0, 224'), 'back to the purple background, for free');
  await page.click(item('shop-themes', 'ocean'));
  await page.click(item('shop-avatars', 'cat'));

  // saved on the device
  await page.reload();
  check((await text('menu-avatar')) === '🐱' && (await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).includes('0, 82, 212'), 'after a reload the cat and the sea background are still there');
  // 👀 tapping a background not bought yet shows it right away, for a try (never saved)
  const bgNow = () => page.evaluate(() => getComputedStyle(document.body).backgroundImage);
  const savedTheme = () => page.evaluate(() => JSON.parse(localStorage.getItem('englishquiz-shop')).theme);
  await page.click(item('shop-themes', 'forest'));
  check((await bgNow()).includes('19, 78, 94') && (await cls('shop-themes', 'forest')).includes('preview') && (await text('shop-msg')).includes('👀') && (await text('shop-msg')).includes('חסרים'),
    'a background you cannot afford yet: the first tap shows how it looks, and says how many points are missing');
  check((await savedTheme()) === 'ocean' && (await cls('shop-themes', 'ocean')).includes('active') && (await total()) === 20, 'the try buys nothing and the sea is still the one in use');
  await page.click(item('shop-themes', 'purple'));
  check((await bgNow()).includes('74, 0, 224') && !(await cls('shop-themes', 'forest')).includes('preview'), 'tapping a background you own ends the try and uses it');
  await page.click(item('shop-themes', 'ocean'));
  await page.click(item('shop-themes', 'forest'));
  await page.reload();
  check((await bgNow()).includes('0, 82, 212') && (await savedTheme()) === 'ocean', 'a reload in the middle of a try is back to the sea');
  await page.click(item('shop-themes', 'forest'));
  await page.click('#shop-back');
  check((await bgNow()).includes('0, 82, 212'), 'leaving the shop in the middle of a try is back to the sea');
  await page.evaluate(() => { grandTotal = 80; localStorage.setItem('englishquiz-total-points', '80'); });
  await page.click('#shop-btn');
  await page.click(item('shop-themes', 'forest'));
  check((await bgNow()).includes('19, 78, 94') && (await cls('shop-themes', 'forest')).includes('confirm') && (await text('shop-msg')).includes('👀') && (await total()) === 80,
    'a background you can afford: the first tap shows it and asks "buy?"');
  await hold(item('shop-themes', 'forest'));
  check((await total()) === 5 && (await savedTheme()) === 'forest' && (await cls('shop-themes', 'forest')).includes('active') && !(await cls('shop-themes', 'forest')).includes('preview'), 'holding it buys it and it stays');
  await page.click(item('shop-themes', 'ocean'));
  await page.evaluate(() => { grandTotal = 0; localStorage.setItem('englishquiz-total-points', '0'); });
  // the character in the game: it asks the question and hops on a right answer
  await page.evaluate(() => { showStart(); document.getElementById('words-input').value = 'cat\tחתול\ndog\tכלב\nsun\tשמש\nmoon\tירח'; renderWords(); startFromInput(); });
  check(await vis('game-screen') && (await text('game-avatar')) === '🐱' && (await page.$eval('.instruction-text', e => e.textContent)).startsWith('🐱'), 'the cat shows in the game, before the question');
  await page.evaluate(() => [...document.querySelectorAll('#answers-container button')].find(b => b.innerText === wordsData[currentIndex].correct).click());
  check(await page.$eval('#game-avatar', e => e.classList.contains('hop')), 'and hops on a right answer');
  for (const [w, h] of [[320, 568], [360, 640]]) {
    await page.setViewport({ width: w, height: h });
    const o = await page.evaluate(() => Math.max(document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth));
    check(o <= 0, `${w}x${h}: the game with the character fits without page scrolling (${o}px)`);
  }
  await page.setViewport({ width: 360, height: 800 });
  await page.evaluate(() => { clearTimeout(nextQuestionTimer); showStart(); });
  await page.click('#shop-btn');
  check((await cls('shop-avatars', 'dog')).includes('owned') && (await cls('shop-themes', 'ocean')).includes('active'), 'and the bought items are still yours');
  await page.click('#shop-back');
  check(await vis('start-screen') && !(await vis('shop-screen')), 'the back button returns to the main screen');

  // fits common phones without page scrolling
  for (const [w, h] of [[320, 568], [360, 640], [390, 844]]) {
    await page.setViewport({ width: w, height: h });
    const over = () => page.evaluate(() => Math.max(document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth));
    await page.evaluate(() => showStart());
    const mainO = await over();
    await page.click('#shop-btn');
    const shopO = await over();
    check(Math.max(mainO, shopO) <= 0, `${w}x${h}: the main screen and the shop fit without page scrolling (${mainO}/${shopO}px)`);
  }

  // 🏅 all the points ever earned: buying never takes from it
  const earned = () => page.evaluate(() => [earnedTotal, +localStorage.getItem('englishquiz-earned-points'), document.getElementById('shop-earned').textContent]);
  await page.evaluate(() => { localStorage.removeItem('englishquiz-earned-points'); localStorage.setItem('englishquiz-total-points', '7'); });
  await page.reload();
  const spent = await page.evaluate(() => [...SHOP_AVATARS, ...SHOP_THEMES].filter(it => shop.owned.includes(it.id)).reduce((s, it) => s + it.price, 0));
  let e = await earned();
  check(spent > 0 && e[0] === 7 + spent && e[1] === e[0] && e[2].includes(String(e[0])), `an older device starts it at its points + what its shop items cost (7 + ${spent} = ${e[0]}), shown in the shop: "${e[2]}"`);
  const start0 = e[0];
  await page.evaluate(() => { pendingCoins = 12; savePending(); collectCoins(); renderShop(); });
  e = await earned();
  check(e[0] === start0 + 12 && e[1] === e[0] && e[2].includes(String(e[0])), `the points of a quiz add to it (+12 = ${e[0]})`);
  await page.evaluate(() => { Math.random = () => 0.3; shop.boxes = 1; shop.ice = 3; openBox(); });
  await new Promise(r => setTimeout(r, 900));   // the box redraws the shop when it opens (clicking an item meanwhile would hit a removed one)
  await page.evaluate(() => document.getElementById('box-reveal')?.remove());   // (its pop-up)
  e = await earned();
  check(e[0] === start0 + 62 && e[1] === e[0], `surprise-box coins add to it too (+50 = ${e[0]})`);
  const lion = await page.evaluate(() => SHOP_AVATARS.find(a => !shop.owned.includes(a.id) && a.price <= grandTotal)?.id);
  await page.click(item('shop-avatars', lion)); await hold(item('shop-avatars', lion));
  e = await earned();
  check((await page.evaluate(id => shop.owned.includes(id), lion)) && e[0] === start0 + 62 && e[1] === e[0] && e[2].includes(String(e[0])), `buying (${lion}) takes from the points but not from it (still ${e[0]})`);
  await page.reload();
  check((await earned())[0] === start0 + 62, 'it is kept after a reload');
  // 📷 my own picture as the background: bought, then a picture is picked from the phone
  await page.evaluate(() => { grandTotal = 4600; localStorage.setItem('englishquiz-total-points', '4600'); renderShop(); });
  await page.click(item('shop-themes', 'photo'));
  const [pick1] = await Promise.all([page.waitForFileChooser({ timeout: 5000 }).catch(() => null), hold(item('shop-themes', 'photo'))]);
  check(!!pick1 && await page.evaluate(() => shop.owned.includes('photo') && grandTotal === 600), 'the "my picture" background is bought (4000 🪙) and the phone asks for a picture right away');
  if (pick1) await pick1.accept([path.resolve(root, 'images/pets/baby-dog.png')]);
  const ph = await page.waitForFunction(() => (localStorage.getItem('englishquiz-bg-photo') || '').startsWith('data:image/jpeg') && getComputedStyle(document.body).backgroundImage.includes('data:image/jpeg'), { timeout: 8000 }).then(() => true, () => false);
  check(ph && await page.evaluate(() => shop.theme === 'photo' && document.body.classList.contains('pic-theme')), 'the picture is the background (made small, kept on the device)');
  check((await page.$eval(item('shop-themes', 'photo') + ' .shop-swatch', e => e.style.background)).includes('data:image/jpeg'), 'the shop square shows the picture');
  const [pick2] = await Promise.all([page.waitForFileChooser({ timeout: 5000 }).catch(() => null), page.click(item('shop-themes', 'photo'))]);
  check(!!pick2, 'tapping it again picks another picture');
  if (pick2) await pick2.cancel();
  await page.reload();
  check((await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).includes('data:image/jpeg'), 'after a reload the picture is still the background');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🎁 Mystery boxes: reaching the last streak emoji (a streak of 225) earns a box and the
// streak starts again from 0. The box is opened in the shop: a trophy or a medal for the collection.
async function testBox() {
  console.log('\n[box] a mystery box at the last emoji, then the streak starts over');
  const page = await openPage();
  await page.evaluate(() => { shop.wands = 0; shop.ice = 0; saveShop(); showWands(); });   // (no first-time gift here)
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const text = id => page.$eval('#' + id, e => e.textContent);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('englishquiz-shop')) || {});
  const start = () => page.evaluate(() => { document.getElementById('words-input').value = 'cat\tחתול\ndog\tכלב\nsun\tשמש\nmoon\tירח\nbook\tספר\nmilk\tחלב'; renderWords(); startFromInput(); });
  const answer = right => page.evaluate(right => {
    const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container button')];
    if (!right) bs.find(b => b.innerText !== c).click();
    bs.find(b => b.innerText === c).click();
    clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; if (currentIndex < wordsData.length) loadQuestion();
  }, right);

  await page.click('#shop-btn');
  check((await text('box-count')).includes('אין') && await page.$eval('#box-open', e => e.disabled) && (await text('box-hint')).includes('כשאוספים את כל הפרצופים'), 'the shop has a mystery box section: no box yet, and it says how to get one');
  check(!(await page.$('#shop-awards')) && (await text('shop-wands')) === '🪄 × 0' && !(await page.$('#menu-wands, #menu-ice, #menu-gems')), 'instead of the prizes the shop shows the magic wands (0); the main screen bar has no 🪄, 🧊 or 💎');
  await page.evaluate(() => { shop.wands = 3; saveShop(); renderShop(); applyShop(); });
  check((await text('shop-wands')) === '🪄 × 3', 'with 3 wands: 🪄 × 3 in the shop');
  await page.evaluate(() => { shop.wands = 0; saveShop(); renderShop(); applyShop(); });
  const faces = () => page.$$eval('#shop-faces .face', fs => fs.map(f => (f.classList.contains('current') ? '*' : '') + f.textContent));
  check((await faces()).length === 30 && (await faces()).every(f => f === '❓'), 'the faces: 30 hidden ❓ before the first one is reached');
  await page.evaluate(() => { streak = 25; updateStreakEmoji(); renderShop(); });
  let fc = await faces();
  check(fc.slice(0, 5).join('') === '🙂😊😄😆*😎' && fc.slice(5).every(f => f === '❓') && (await text('faces-count')) === '(5/30)', `a streak of 25: the first 5 faces, the 5th marked as the current one, the rest hidden (${fc.slice(0, 6).join(' ')})`);
  await page.evaluate(() => { streak = 225; updateStreakEmoji(); renderShop(); });
  fc = await faces();
  check(fc.filter(f => f !== '❓').length === 30 && fc[29] === '*👑', 'at the last emoji all 30 faces show');
  await page.evaluate(() => { streak = 0; updateStreakEmoji(); renderShop(); });
  await page.evaluate(() => showStart());

  await page.evaluate(() => { localStorage.setItem('englishQuizStreak', '223'); });
  await page.reload();
  await page.evaluate(() => { window.unlockSounds = 0; playUnlockSound = () => window.unlockSounds++; });
  await start();
  check((await page.evaluate(() => streak)) === 223, 'the streak goes on in the quiz (223)');
  await answer(false);   // 222
  await answer(true);    // 223
  await answer(true);    // 224
  check(((await saved()).boxes || 0) === 0 && (await page.evaluate(() => streak)) === 224, '224: no box yet (a mistake took 1 off)');
  await answer(true);    // 225
  check((await saved()).boxes === 1 && await vis('box-toast') && (await text('box-toast')).includes('קופסת הפתעה') && (await page.evaluate(() => window.unlockSounds)) === 1, 'reaching the last emoji (225) earns a box right away: a note in the game and the happy sound');
  check((await page.evaluate(() => streak)) === 0 && (await page.evaluate(() => localStorage.getItem('englishQuizStreak'))) === '0', 'and the streak starts again from 0');
  check((await page.$eval('#streak-emoji', e => e.classList.contains('on') && e.textContent)) === '👑' && (await text('menu-streak')) === '', 'the last face (👑) shows with the box; the menu faces start over');
  await answer(true);    // 1
  check(!(await page.$eval('#streak-emoji', e => e.classList.contains('on'))) && (await page.evaluate(() => streak)) === 1 && ((await saved()).boxes) === 1, 'on the next answer the big emoji goes away (streak 1, still 1 box)');
  await page.evaluate(() => showStart());
  check((await page.$eval('#shop-btn', e => e.dataset.boxes)) === '1', 'the shop button shows a red 1');
  await page.click('#shop-btn');
  check((await page.$$('#shop-faces .face.missing')).length === 30, 'after the box the faces start over too (all hidden again)');
  await page.evaluate(() => showStart());

  // opening: 40% of the boxes hold 50 coins, 40% 100 coins, 20% an ice cube - never a magic wand
  const reveal = () => page.evaluate(() => { const p = document.getElementById('box-reveal'); if (!p) return null; const c = p.querySelector('.br-card').getBoundingClientRect();
    return { cls: p.className, pic: p.querySelector('.br-pic').textContent, big: p.querySelector('.br-big').textContent, sub: p.querySelector('.br-sub').textContent, fire: !!p.querySelector('.br-fire'),
      fits: c.left >= 0 && c.right <= innerWidth && c.top >= 0 && c.bottom <= innerHeight }; });
  await page.click('#shop-btn');
  check((await text('box-count')).includes('1') && !(await page.$eval('#box-open', e => e.disabled)), 'the shop: 1 box to open');
  await page.evaluate(() => { Math.random = () => 0; shop.ice = 3; saveShop(); });   // (3 ice cubes: the box isn't forced to give one)
  await page.click('#box-open');
  await new Promise(r => setTimeout(r, 900));
  check((await saved()).boxes === 0 && !((await saved()).wands > 0) && !Object.keys((await saved()).awards || {}).length, 'opening the box gives no magic wand (saved; no medal)');
  check((await text('box-pic')) === '💰' && (await page.evaluate(() => window.unlockSounds)) === 2, 'the box shows what was inside, with the happy sound');
  check((await text('shop-wands')) === '🪄 × 0', 'the wand counts stay at 0');
  let rv = await reveal();
  check(rv && rv.cls === 'coins' && rv.pic === '💰' && rv.big === '+50 מטבעות' && rv.fits, `a big pop-up says clearly what was inside: ${rv && rv.pic} "${rv && rv.big}" - ${rv && rv.sub}`);
  await new Promise(r => setTimeout(r, 600)); await page.click('#box-reveal');   // (taps in its first half second are ignored: a quick double tap doesn't close it unseen)
  check(!(await page.$('#box-reveal')), 'a tap closes it');
  check(await page.$eval('#box-open', e => e.disabled) && (await page.$eval('#shop-btn', e => e.dataset.boxes)) === undefined, 'no boxes left: the button is off and the red count is gone');
  await page.evaluate(() => { shop.boxes = 1; saveShop(); renderShop(); });
  await page.click('#box-open');
  await new Promise(r => setTimeout(r, 900));
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !document.getElementById('box-reveal'), { timeout: 3000 }).catch(() => {});
  check(!(await page.$('#box-reveal')), 'the phone back button closes it too');
  await page.evaluate(() => { shop.wands = 2; saveShop(); });
  await page.reload();
  check(await vis('shop-screen') && (await page.evaluate(() => shop.wands)) === 2, 'after a reload the app reopens in the shop and the wands are kept');
  for (const [r, coins] of [[0.3, 50], [0.7, 100]]) {
    const before = await page.evaluate(r => { Math.random = () => r; shop.boxes = 1; saveShop(); renderShop(); return { total: grandTotal, wands: shop.wands }; }, r);
    await page.click('#box-open');
    await new Promise(res => setTimeout(res, 900));
    const after = await page.evaluate(() => ({ total: grandTotal, saved: +localStorage.getItem(TOTAL_KEY), wands: shop.wands, boxes: shop.boxes }));
    check(after.total === before.total + coins && after.saved === after.total && after.wands === before.wands && after.boxes === 0, `a box can give ${coins} coins instead (saved: ${after.total})`);
    check((await text('box-pic')) === '💰' && (await text('shop-msg')).includes(`${coins} מטבעות`) && (await text('shop-balance')).includes(String(after.total)), `it shows 💰 "${coins} מטבעות" and the new balance`);
    rv = await reveal();
    check(rv && rv.cls === 'coins' && rv.big === `+${coins} מטבעות` && rv.sub.includes(String(after.total)) && !rv.fire, `the pop-up: ${rv && rv.pic} "${rv && rv.big}" - ${rv && rv.sub}`);
    await new Promise(r => setTimeout(r, 600)); await page.click('#box-reveal');   // (taps in its first half second are ignored: a quick double tap doesn't close it unseen)
  }
  const odds = await page.evaluate(() => { const out = { wand: 0, 50: 0, 100: 0, ice: 0 }; const real = Math.random;
    for (let k = 0; k < 600; k++) { const r = k / 600; Math.random = () => r; shop.boxes = 1; const t = grandTotal, w = shop.wands, i = shop.ice || 0; openBox();
      if (grandTotal - t === 50) out[50]++; else if (grandTotal - t === 100) out[100]++; else if (shop.wands === w + 1) out.wand++; else if (shop.ice === i + 1) out.ice++; }
    Math.random = real; return out; });
  check(odds.wand === 0 && odds[50] === 240 && odds[100] === 240 && odds.ice === 120, `no box gives a wand: 40% 50 coins, 40% 100 coins, 20% an ice cube (${JSON.stringify(odds)})`);

  for (const [w, h] of [[320, 568], [390, 844]]) {
    await page.setViewport({ width: w, height: h });
    const o = await page.evaluate(() => Math.max(document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth));
    check(o <= 0, `${w}x${h}: the shop with the box and the collection fits without page scrolling (${o}px)`);
  }
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// The phone's back button (it fires popstate like history.back() does). The page keeps one extra history entry (the
// "trap", history.state.eq === 1) only while it is needed: off the start screen or with a pop-up open. It is added
// when the user taps into another screen (Chrome's back button skips entries added before any tap), and removed
// back on the start screen, so there back leaves the app at the first press. History must never pile up.
async function testPhoneBack() {
  console.log('\n[phoneback] the phone back button');
  const page = await openPage();
  const cdp = await page.createCDPSession();
  const hist = async () => { const h = await cdp.send('Page.getNavigationHistory'); return { index: h.currentIndex, length: h.entries.length, eq: await page.evaluate(() => history.state && history.state.eq) }; };
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const settle = () => new Promise(r => setTimeout(r, 150));
  const back = async () => { await page.evaluate(() => history.back()); await settle(); };
  const dialog = () => page.$('[data-dialog]');
  const clickText = t => page.evaluate(t => [...document.querySelectorAll('button')].find(b => b.innerText.trim() === t).click(), t);

  // 🏠 the app opens on the home screen: no trap there, so back leaves the app
  await page.evaluate(() => localStorage.setItem('englishquiz-session', '{"screen":"home"}'));
  await page.reload({ waitUntil: 'load' }); await settle();
  const base = await hist();
  check(await vis('home-screen') && base.eq === 0 && base.index === base.length - 1, `home screen: no trap, so back leaves the app (${JSON.stringify(base)})`);
  // tapping a square (🎲 random words) opens the inner page: one entry, back goes home
  await page.click('#home-random'); await settle();
  const inner = await hist();
  check(await vis('start-screen') && inner.eq === 1, `tapping a square opens its page and sets the trap (${JSON.stringify(inner)})`);
  await back();
  let h = await hist();
  check(await vis('home-screen') && h.eq === 0 && h.index === base.index, `back from it goes to the home screen (${JSON.stringify(h)})`);
  await page.click('#home-random'); await settle();

  // a quiz: back asks before leaving; back again cancels that question; leaving goes to the inner page
  await page.evaluate(() => { document.getElementById('words-input').value = 'apple\tתפוח\ndog\tכלב\ncat\tחתול\nsun\tשמש'; renderWords(); });
  await page.click('#start-btn'); await settle();
  check((await hist()).eq === 2, 'tapping into a quiz sets one more entry');
  await back();
  check(await vis('game-screen') && !!(await dialog()) && (await hist()).eq === 2, 'back in a quiz asks before leaving, and the trap is set again');
  await back();
  check(await vis('game-screen') && !(await dialog()) && (await hist()).eq === 2, 'back again closes the question and stays in the quiz');
  await back();
  await clickText('חזרה לתפריט'); await settle();
  h = await hist();
  check(await vis('start-screen') && h.eq === 1 && h.index === inner.index, `confirming goes to the inner page and its entry is removed (${JSON.stringify(h)})`);

  // the shop (from the inner page's 🏪), many times: back to the inner page, history does not pile up
  for (let i = 0; i < 3; i++) { await page.click('#shop-btn'); await settle(); await back(); }
  h = await hist();
  check(await vis('start-screen') && !(await vis('shop-screen')) && h.eq === 1 && h.index === inner.index && h.length <= inner.length + 1, `shop -> back -> the inner page, 3 times, no history piling up (${JSON.stringify(h)})`);
  // the in-app back button of the shop goes back there too
  await page.click('#shop-btn'); await settle(); await page.click('#shop-back'); await settle();
  h = await hist();
  check(await vis('start-screen') && h.eq === 1 && h.index === inner.index, 'the shop\'s own back button goes back to the inner page and removes its entry');

  // a pop-up on the inner page: back closes it and stays
  await page.evaluate(() => { clearWords(); }); await settle();
  check(!!(await dialog()) && (await hist()).eq === 2, 'a pop-up on the inner page sets the trap');
  await back();
  h = await hist();
  check(!(await dialog()) && await vis('start-screen') && h.eq === 1 && h.index === inner.index && (await page.$$eval('#words-table tbody tr', r => r.length)) === 4, 'back closes it (nothing cleared), the trap is gone');

  // the summary and the learning screens go back to the inner page
  await page.click('#start-btn'); await settle();
  for (let k = 0; k < 4; k++) { await page.evaluate(() => { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container button')].find(b => b.innerText === c).click(); }); await new Promise(r => setTimeout(r, 650)); }
  check(await vis('summary-screen') && (await hist()).eq === 2, 'the summary keeps the trap');
  await back();
  check(await vis('start-screen') && (await hist()).eq === 1, 'back from the summary goes to the inner page');
  await page.evaluate(() => startLearning(1, 0)); await new Promise(r => setTimeout(r, 500));
  check(await vis('learn-screen') && (await hist()).eq === 2, 'the learning cards set the trap');
  await back();
  check(await vis('start-screen') && (await hist()).eq === 1, 'back from the learning cards goes to the inner page');
  await back();
  check(await vis('home-screen') && (await hist()).eq === 0, 'and back again: the home screen');

  // the pages opened from the home screen (🎮 🏆 👫 ⚙️ 🏪): back goes home
  for (const [btn, scr] of [['#games-btn', 'games-screen'], ['#top-btn', 'top-screen'], ['#friends-btn', 'friends-screen'], ['#settings-btn', 'settings-screen'], ['#home-shop-btn', 'shop-screen']]) {
    await page.click(btn); await settle();
    const a = await hist(); await back();
    check(a.eq === 1 && await vis('home-screen') && !(await vis(scr)) && (await hist()).eq === 0, `${btn}: its page sets one entry, back goes to the home screen`);
  }
  await page.click('#home-shop-btn'); await settle(); await page.click('#shop-back'); await settle();
  check(await vis('home-screen') && (await hist()).eq === 0, 'the shop opened from the home screen: its back button goes home');

  // reopened on another screen (the app remembers where it was, and where the shop was opened from)
  await page.click('#home-random'); await settle(); await page.click('#shop-btn'); await settle();
  await page.reload({ waitUntil: 'load' }); await settle();
  check(await vis('shop-screen') && (await hist()).eq === 2, 'reopened in the shop: the trap is set');
  await back();
  check(await vis('start-screen') && (await hist()).eq === 1, 'and back goes to the inner page it was opened from');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🐶 Tapping the character on the main screen: its own move, emojis and English phrase, then a word of the chosen
// level in a speech bubble (read aloud, tap the bubble to hear it again). 5 taps in a row make it dizzy. Not the shop.
// tap the character in use: its button in the top corner of the home screen
async function tapMe(page) {
  await page.evaluate(() => { if (getComputedStyle(document.getElementById('home-screen')).display === 'none') showHome(); });
  await page.click('#home-me');
}
const meFree = page => page.waitForFunction(() => !document.getElementById('home-me').disabled, { timeout: 15000 });

async function testAvatar() {
  console.log('\n[avatar] tapping the character: one of its own 4 funny GIFs; the 5th tap in a row: dizzy, then a headache');
  const page = await openPage();
  const text = sel => page.$eval(sel, e => e.textContent);
  // record what is read aloud instead of speaking (each text "takes" 300 ms, then reports its end like a real voice)
  await page.evaluate(() => { window.spoken = []; speechSynthesis.speak = u => { window.spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 300); }; speechSynthesis.cancel = () => {}; });
  const turnOver = () => meFree(page);
  const spoken = () => page.evaluate(() => { const s = window.spoken.slice(); window.spoken.length = 0; return s; });
  const setAvatar = id => page.evaluate(id => { if (!shop.owned.includes(id)) shop.owned.push(id); shop.avatar = id; saveShop(); applyShop(); }, id);
  const gif = () => page.evaluate(() => { const p = document.getElementById('gif-pop'); return p && { scene: p.dataset.scene, say: p.querySelector('.gp-say').textContent, he: p.querySelector('.gp-he').textContent,
    stage: [...p.querySelectorAll('.gp-stage .gp-e')].map(e => e.textContent), imgs: p.querySelectorAll('.gp-stage img').length, moving: p.getAnimations({ subtree: true }).length,
    fits: (r => r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight)(p.querySelector('.gp-card').getBoundingClientRect()) }; });

  check(await page.evaluate(() => SHOP_AVATARS.every(a => AVATAR_FX[a.id] && AVATAR_MOVES[AVATAR_FX[a.id].move] && AVATAR_FX[a.id].fx.length && AVATAR_FX[a.id].say)), 'every character in the shop has its own move, emojis and phrase');
  const bad = await page.evaluate(() => SHOP_AVATARS.filter(a => { const g = AVATAR_GIFS[a.id]; return !g || g.length !== 4 || new Set(g).size !== 4 || !g.every(n => GIF_SCENES[n] && n !== 'headache'); }).map(a => a.id));
  check(bad.length === 0, `every character has its own 4 different GIFs${bad.length ? ' (missing: ' + bad.join(', ') + ')' : ''}`);
  // every scene draws and moves, for an emoji character and for the drawn capybara
  const scenes = await page.evaluate(() => { const out = []; for (const id of ['dog', 'capybara']) for (const n of Object.keys(GIF_SCENES)) {
    openGif(SHOP_AVATARS.find(a => a.id === id), n, 'hi', 60000); const p = document.getElementById('gif-pop');
    if (p.querySelectorAll('.gp-stage .gp-e').length < 2 || (n !== 'headache' && ![...p.querySelectorAll('.gp-stage .gp-e')].some(e => AVATAR_FX[id].fx.includes(e.textContent))) || !p.getAnimations({ subtree: true }).length || (id === 'capybara' && !p.querySelector('.gp-stage img'))) out.push(id + ':' + n); closeGif(); } return out; });
  check(scenes.length === 0, `all ${await page.evaluate(() => Object.keys(GIF_SCENES).length)} cartoons draw and move, each with the character's own things (emoji and drawn characters)${scenes.length ? ': ' + scenes.join(', ') : ''}`);

  await setAvatar('dog');
  await page.evaluate(() => showHome()); await new Promise(r => setTimeout(r, 500));   // (after the screen's zoom-in)
  const hm = await page.evaluate(() => { const b = document.getElementById('home-me'), r = b.getBoundingClientRect(), n = document.getElementById('player-name').getBoundingClientRect();
    return { r: [r.left, r.top, r.right, r.width].map(Math.round), n: [n.left, n.top].map(Math.round), pic: b.textContent, ok: r.width > 40 && r.top <= n.top + 4 && r.left > n.right - 4 && r.right > innerWidth - 60, gone: !document.getElementById('house-me') }; });
  check(hm.pic === '🐶' && hm.ok && hm.gone, `the character's button is on the home screen, in the top corner on the right, next to the name (not in the world any more) (${JSON.stringify(hm)})`);
  await tapMe(page);
  await page.waitForSelector('#gif-pop', { timeout: 5000 });
  let g = await gif();
  const dogGifs = await page.evaluate(() => AVATAR_GIFS.dog);
  const sceneSay = await page.evaluate(n => GIF_SCENES[n].say, g.scene);
  const sceneHe = await page.evaluate(n => GIF_SCENES[n].he, g.scene);
  check(dogGifs.includes(g.scene) && g.say.includes('Woof woof! ' + sceneSay) && g.he === 'הב הב! ' + sceneHe && g.stage.includes('🐶') && g.stage.some(t => ['🦴', '🐾'].includes(t)) && g.moving > 0,
        `tapping the dog opens one of its GIFs (${g.scene}): the dog with its bones / paws, moving, its own "Woof woof!" and the cartoon's own line (${sceneSay}) and a Hebrew line (${g.he})`);
  check(g.fits && await page.$eval('#gif-pop .gp-badge', e => e.textContent === 'GIF'), 'the GIF pop-up is fully on the screen');
  check(!(await page.$eval('#avatar-bubble', e => e.classList.contains('on'))) && !(await page.evaluate(() => typeof avatarWord !== 'undefined')), 'no word to learn any more');
  check(await page.$eval('#home-me', e => e.disabled), 'while the GIF is open the character\'s button is off');
  await new Promise(r => setTimeout(r, 300));
  check(JSON.stringify(await spoken()) === JSON.stringify(['Woof woof!', sceneSay]), `it says "Woof woof!" and "${sceneSay}" aloud`);
  await page.waitForFunction(() => !document.getElementById('gif-pop'), { timeout: 8000 });
  await turnOver();
  check(true, 'the GIF closes by itself after a few seconds, and the button is on again');
  // the next taps: its other GIFs, in turn; a tap on the pop-up closes it at once
  const seen = [g.scene];
  for (let k = 0; k < 3; k++) {
    await new Promise(r => setTimeout(r, 200));
    await tapMe(page);
    await page.waitForSelector('#gif-pop', { timeout: 5000 });
    const gk = await gif(); seen.push(gk.scene); seen.says = [...(seen.says || [g.say]), gk.say];
    await page.click('#gif-pop');
    check(!(await page.$('#gif-pop')), `tap ${k + 2}: a tap on the GIF closes it`);
    await turnOver();
  }
  check(new Set(seen).size === 4 && seen.every(n => dogGifs.includes(n)), `4 taps show the dog's 4 different GIFs (${seen.join(', ')})`);
  check(new Set(seen.says).size === 4, `each GIF says something different (${seen.says.join(' / ')})`);
  check(await page.evaluate(() => { const s = Object.values(GIF_SCENES).map(x => x.say); return s.every(Boolean) && new Set(s).size === s.length; }), 'every cartoon has its own English line');
  check(await page.evaluate(() => SHOP_AVATARS.every(a => AVATAR_SAY_HE[a.id]) && Object.values(GIF_SCENES).every(x => x.he)), 'every character phrase and every cartoon line has its Hebrew too');

  // the 5th tap in a row (slow taps too): dizzy, then the headache GIF
  await spoken();
  await tapMe(page);
  await page.waitForFunction(() => document.getElementById('avatar-bubble').classList.contains('on'), { timeout: 5000 });
  check((await text('#avatar-bubble .ab-say')).includes('dizzy') && !(await page.$('#gif-pop')), 'the 5th tap in a row: first the character spins, dizzy');
  await page.waitForSelector('#gif-pop', { timeout: 5000 });
  g = await gif();
  check(g.scene === 'headache' && g.stage.includes('🧊') && g.say.includes('headache') && g.he.includes('כואב לי הראש'), 'then a headache: an ice pack on its head, "Ouch, now I have a headache!" / "אוי, כואב לי הראש!"');
  await page.click('#gif-pop');
  await turnOver();
  const sp = await spoken();
  check(sp.includes("Whoa, I'm dizzy!") && sp.includes('Ouch, now I have a headache!'), 'it says both aloud');
  await tapMe(page);
  await page.waitForSelector('#gif-pop', { timeout: 5000 });
  check((await gif()).scene !== 'headache', 'after the headache the count starts over (the next tap is a GIF again)');
  await page.click('#gif-pop'); await turnOver();
  // a pause of more than 6 seconds starts the count over
  await page.evaluate(() => { avatarTaps = 4; avatarLastTap = Date.now() - 6500; });
  await tapMe(page);
  await page.waitForSelector('#gif-pop', { timeout: 5000 });
  check((await gif()).scene !== 'headache', 'after a 6-second pause, the next tap is not the 5th in a row');
  await page.click('#gif-pop'); await turnOver();

  // the capybara (a drawn character) has its GIFs too
  await setAvatar('capybara');
  await tapMe(page);
  await page.waitForSelector('#gif-pop', { timeout: 5000 });
  g = await gif();
  check(g.imgs > 0 && (await page.evaluate(() => AVATAR_GIFS.capybara)).includes(g.scene) && g.say.includes("I'm so chill! " + await page.evaluate(n => GIF_SCENES[n].say, g.scene)), `the drawn capybara stars in its own GIF (${g.scene})`);
  await page.setViewport({ width: 320, height: 568 });
  check((await gif()).fits, '320x568: the GIF fits on a small phone');
  await page.click('#gif-pop'); await turnOver();

  // 🐾 the chosen character wanders on the background, one of it (over the card on phones, faint, taps go through),
  // and not during a quiz or a learning card
  const sky = () => page.evaluate(() => { const s = document.getElementById('avatar-sky'), els = [...s.children];
    return { n: els.length, pics: els.map(e => e.textContent), imgs: s.querySelectorAll('img').length, moving: els.every(e => e.getAnimations().length > 0),
      z: getComputedStyle(s).zIndex, taps: getComputedStyle(s).pointerEvents, op: els.length ? +getComputedStyle(els[0]).opacity : 0, shown: getComputedStyle(s).display !== 'none' }; });
  let k = await sky();
  check(k.n === 1 && k.imgs === 1 && k.moving && k.shown, `the drawn capybara wanders on the main screen, one of it (${k.n})`);
  await setAvatar('fox');
  k = await sky();
  check(k.n === 1 && k.pics[0] === '🦊' && k.moving, `choosing another character: it wanders instead (${k.pics.join('')})`);
  await page.evaluate(() => { document.getElementById('words-input').value = 'cat\tחתול\ndog\tכלב\nsun\tשמש\nmoon\tירח'; renderWords(); startFromInput(); });
  check(!(await sky()).shown, 'not during a quiz');
  await page.evaluate(() => { clearTimeout(nextQuestionTimer); showStart(); });
  check((await sky()).shown, 'back on the main screen it wanders again');
  await page.evaluate(() => startLearning(1, 0)); await new Promise(r => setTimeout(r, 500));
  const learning = await page.evaluate(() => getComputedStyle(document.getElementById('learn-screen')).display !== 'none');
  check(learning && !(await sky()).shown, `not during learning (learn screen shown: ${learning})`);
  await page.evaluate(() => showStart());
  k = await sky();
  check(k.z === '2' && k.taps === 'none' && k.op < 0.5, `phone: they wander over the card, faint (${k.op}), and taps go through (z ${k.z}, ${k.taps})`);
  await page.setViewport({ width: 1280, height: 800 });
  k = await sky();
  check(k.z === '0', `wide screen: they stay behind the card (z ${k.z})`);
  await page.setViewport({ width: 320, height: 568 });

  // no character chosen: no badge to tap, and nobody on the background
  await page.evaluate(() => { shop.avatar = null; applyShop(); });
  check(!(await page.$eval('#menu-avatar', e => e.getBoundingClientRect().width > 0)), 'without a character there is nothing to tap');
  check((await sky()).n === 0, 'without a character the background has none');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 👫 friends: the top row of buttons, a search box with names from the cloud, who is playing now
async function testHouse() {
  console.log("\n[house] tapping the character on the main page opens the characters' world");
  const page = await openPage();
  await page.evaluate(() => { localStorage.removeItem('englishquiz-world'); speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 50); speechSynthesis.cancel = () => {};
    shop.owned = ['dog', 'cat', 'unicorn', 'capybara', 'messi']; shop.avatar = 'cat'; grandTotal = 40; saveShop(); applyShop(); showStart(); });
  await new Promise(r => setTimeout(r, 500));
  await page.click('#menu-avatar');
  await page.waitForSelector('#house-go-world', { visible: true, timeout: 5000 });
  check(await page.evaluate(() => houseView === 'menu' && !!document.getElementById('house-go-battle').offsetWidth), 'tapping the character opens the two squares (🌍 worlds / ⚔️ battles)');
  const vp0 = page.viewport(), sq = {};
  for (const [width, height] of [[320, 568], [360, 640], [390, 844], [412, 915]]) {   // 📱 the four squares stay inside the phone, all the same size
    await page.setViewport({ ...vp0, width, height }); await new Promise(r => setTimeout(r, 200));
    sq[width] = await page.evaluate(() => { const b = [...document.querySelectorAll('#house-menu .h-sq')].map(e => e.getBoundingClientRect());
      return b.length === 4 && b.every(r => r.left >= 0 && r.right <= innerWidth && Math.abs(r.width - b[0].width) < 1 && Math.abs(r.height - b[0].height) < 1) && document.scrollingElement.scrollWidth <= innerWidth; });
  }
  await page.setViewport(vp0); await new Promise(r => setTimeout(r, 200));
  check(Object.values(sq).every(Boolean), `📱 on every phone width the four squares fit the screen and are the same size (${JSON.stringify(sq)})`);
  await page.click('#house-go-world');
  await page.waitForSelector('#house-body .w-char', { timeout: 5000 });
  await new Promise(r => setTimeout(r, 400));
  const w = await page.evaluate(() => {
    const chars = [...document.querySelectorAll('#house-body .w-char')], body = document.getElementById('house-body');
    return {
      shown: document.getElementById('house-screen').style.display === 'flex', start: document.getElementById('start-screen').style.display,
      all: chars.map(b => b.dataset.id).sort().join() === SHOP_AVATARS.map(a => a.id).sort().join(), landed: SHOP_AVATARS.every(a => a.id in LAND_OF),
      owned: chars.filter(b => !b.classList.contains('locked')).map(b => b.dataset.id).sort().join(),
      moving: chars.filter(b => !b.classList.contains('locked')).every(b => b.querySelector('.w-pic').getAnimations().length > 0),
      locked: chars.filter(b => b.classList.contains('locked')).every(b => /🪙 \d+/.test(b.querySelector('.w-tag').textContent) && getComputedStyle(b.querySelector('.w-pic')).filter.includes('brightness(0)')),
      can: chars.filter(b => b.classList.contains('can')).map(b => b.dataset.id).sort().join(), canWant: SHOP_AVATARS.filter(a => !shop.owned.includes(a.id) && a.price <= 40).map(a => a.id).sort().join(),
      lands: document.querySelectorAll('#house-body .w-land').length, tools: [...document.querySelectorAll('#house-tools button')].map(b => b.id).join(), landsWant: WORLD_LANDS.length,
      me: document.getElementById('home-me').textContent, meGone: !document.getElementById('house-me'),
      crown: document.querySelector('#house-body .w-char.me')?.dataset.id, count: document.getElementById('house-tools').textContent + (document.querySelector('.hc-goal') ? '❗' : ''),
      full: (() => { const h = document.getElementById('house-back').getBoundingClientRect(), b = document.getElementById('house-body').getBoundingClientRect(); return h.top < 20 && b.bottom > innerHeight - 20 && b.width > innerWidth - 30; })(),
      wide: body.scrollWidth > body.clientWidth * 3, page: document.documentElement.scrollWidth <= innerWidth,
    };
  });
  check(w.shown && w.start === 'none', 'tapping the character on the main page opens the world');
  check(w.all && w.landed && w.lands === w.landsWant, `every shop character has a home in one of the ${w.landsWant} lands`);
  check(w.tools === 'house-party,house-night,house-tidy', `only 🎉, 🌙 and 🔄 above the world (${w.tools})`);
  const cnt = await page.evaluate(() => { const inWorld = document.getElementById('house-count').offsetParent !== null; houseMode('menu');
    const r = { inWorld, t: document.getElementById('house-count').offsetParent ? document.getElementById('house-count').textContent : '', n: SHOP_AVATARS.filter(a => shop.owned.includes(a.id)).length, all: SHOP_AVATARS.length };
    houseMode('world'); return r; });
  check(!cnt.inWorld && cnt.t === `🧑 יש לכם ${cnt.n} מתוך ${cnt.all} דמויות`, `"my characters" shows how many characters you have of all of them, the worlds don't (${cnt.t})`);
  check(w.full, 'the world fills the whole phone, ← back at the very top');
  check(w.wide && w.page, 'the world scrolls sideways (the page itself does not)');
  { const sn = await page.evaluate(async () => { const b = document.getElementById('house-body'), lw = b.querySelector('.w-land').offsetWidth, keep = b.scrollLeft;
      b.scrollLeft = 0; b.scrollBy({ left: lw * 0.4 }); await new Promise(r => setTimeout(r, 700));
      const r = { lw, cw: b.clientWidth, at: b.scrollLeft, same: [...b.querySelectorAll('.w-land')].every(l => l.offsetWidth === lw) }; b.scrollLeft = keep; return r; });
    check(sn.lw === sn.cw && sn.same && sn.at === sn.lw, `the lands move like pages: each one the width of the screen, a part swipe lands on the next one (${JSON.stringify(sn)})`); }
  { const sn = await page.evaluate(async () => { const b = document.getElementById('house-body'), lw = b.querySelector('.w-land').offsetWidth; b.scrollLeft = 0; b.scrollBy({ left: lw * 0.4 }); await new Promise(r => setTimeout(r, 700));
      return { lw, cw: b.clientWidth, at: b.scrollLeft, same: [...b.querySelectorAll('.w-land')].every(l => l.offsetWidth === lw) }; });
    check(sn.lw === sn.cw && sn.same && sn.at === sn.lw, ); }
  check(w.owned === 'capybara,cat,dog,messi,unicorn' && w.moving, 'the characters collected are there, moving');
  check(w.locked, 'the others wait at home as shadows with their price');
  check(w.can === w.canWant && w.can.length > 0 && !w.count.includes('❗'), `with enough ⭐ the shadows glow ❗ (${w.can}), and no ❗ line on top`);
  check(w.me === '🐱' && w.meGone && w.crown === 'cat', 'your own character has the 👑 in the world (its button is on the home screen)');
  // tapping a character: its line in a bubble and its trick; the 3rd tap: a dance
  const dog = () => page.$('#house-body .w-char[data-id="dog"]');
  await page.evaluate(() => { const b = document.querySelector('#house-body .w-char[data-id="dog"]'); document.getElementById('house-body').scrollLeft = +b.dataset.x - 150; });
  await (await dog()).click();
  check(await page.$eval('.w-bubble', e => e.textContent.includes('Woof woof!')), 'tapping the dog: "Woof woof!" in a bubble');
  check(await page.evaluate(() => document.querySelector('#house-body .w-char[data-id="dog"] .w-pic').getAnimations().length > 1), 'and it does its trick');
  await (await dog()).click(); await (await dog()).click();
  check(await page.$eval('.w-bubble', e => e.textContent.includes('Dance time')), 'the 3rd tap: a dance');
check(!(await page.$('.w-bubble button')), 'no "👑 choose me" in the world (the character is chosen in the store)');
  await page.evaluate(() => { shop.avatar = 'dog'; saveShop(); applyShop(); renderHouse(); });
  // 🌙 night: the sky goes dark, everyone 💤; again: day
  await page.click('#house-night');
  const nt = await page.evaluate(() => ({ on: document.querySelector('#house-body .w-world').classList.contains('night'), dark: getComputedStyle(document.querySelector('.w-dark')).zIndex === '50',
    say: document.getElementById('house-say').textContent.includes('Good night'), btn: document.getElementById('house-night').textContent }));
  check(nt.on && nt.dark && nt.say && nt.btn.includes('☀️'), `🌙 night: the world goes dark, "Good night!" (${JSON.stringify(nt)})`);
  await page.evaluate(() => renderHouse());
  check(await page.evaluate(() => document.querySelector('#house-body .w-world').classList.contains('night')), 'the night stays when the world is drawn again');
  await page.click('#house-night');
  check(await page.evaluate(() => !document.querySelector('#house-body .w-world').classList.contains('night') && document.getElementById('house-say').textContent.includes('Good morning')), '☀️ day again: "Good morning!"');
  // dragging: it stays where it was put (also after leaving and coming back); dropped next to another one: friends
  const center = async id => page.$eval(`#house-body .w-char[data-id="${id}"]`, b => { const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, left: +b.dataset.x, b: +b.dataset.b }; });
  const drag = async (id, dx, dy) => { const c = await center(id); await page.mouse.move(c.x, c.y); await page.mouse.down();
    for (let k = 1; k <= 8; k++) await page.mouse.move(c.x + dx * k / 8, c.y + dy * k / 8); await page.mouse.up(); };
  const c0 = await center('dog');
  await drag('dog', 40, -150);
  const c1 = await center('dog'), saved = await page.evaluate(() => JSON.parse(localStorage.getItem('englishquiz-world') || '{}').dog);
  check(c1.b > c0.b + 0.15 && Math.abs(c1.left - c0.left - 40) < 6 && saved && saved[0] === c1.left, `dragging the dog moves it (up into the sky too) and keeps the spot (${JSON.stringify(saved)})`);
  check(!(await page.$('.w-bubble')) || !(await page.$eval('.w-bubble', e => e.textContent.includes('Woof'))), 'a drag is not a tap');
  await page.evaluate(() => showHouse('world'));
  await new Promise(r => setTimeout(r, 300));
  check((await center('dog')).left === c1.left, 'coming back: it is still where it was put');
  // it stays in its own land: dragged far to the side (or saved outside it) it stops at its land's edge
  const land = await page.evaluate(() => { const l = worldPlan().lands[LAND_OF.dog ?? 0]; return { x: l.x, w: l.w }; });
  await page.evaluate(x => { document.getElementById('house-body').scrollLeft = x; }, land.x);
  await page.evaluate(x => { worldSaved().dog = [x + 120, 0.7]; renderHouse(); }, land.x);   // up in the sky, where nobody is in front of it
  { const c = await center('dog'), vw = await page.evaluate(() => innerWidth); await drag('dog', vw - 20 - c.x, 0); }
  const cR = await center('dog');
  check(cR.left <= land.x + land.w - 26 && cR.left >= land.x + land.w - 40, `dragged far to the side the dog stops at the edge of its land (${cR.left}, its land ${land.x}-${land.x + land.w})`);
  await page.evaluate(() => { worldSaved().dog = [99999, 0.1]; renderHouse(); });
  check((await center('dog')).left <= land.x + land.w - 26, 'a spot outside its land puts it back inside');
  await page.evaluate(() => { worldSaved().dog = [-500, 0.1]; renderHouse(); });
  check((await center('dog')).left >= land.x + 26, 'on the other side too');
  await page.evaluate(() => showHouse('world'));
  await page.evaluate(() => { const b = document.querySelector('#house-body .w-char[data-id="cat"]'); document.getElementById('house-body').scrollLeft = +b.dataset.x - 150; });
  const cat = await center('cat'), dg = await center('dog');
  await page.evaluate((x, bf) => { worldSaved().dog = [x + 30, bf]; renderHouse(); }, cat.left, cat.b);
  const dg2 = await center('dog');
  await page.mouse.move(dg2.x, dg2.y); await page.mouse.down();
  for (let k = 1; k <= 4; k++) await page.mouse.move(dg2.x - 3 * k, dg2.y); await page.mouse.up();
  check(await page.$eval('.w-bubble', e => e.textContent.includes('Best friends')), 'dropped next to the cat: they are friends 💕');
  await page.click('#house-tidy');
  check(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('englishquiz-world'))).length === 0), '🔄 sends everyone back home');
  // 🎉 a party: everyone in sight dances
  await page.click('#house-party');
  check(await page.evaluate(() => document.getElementById('house-say').textContent.includes('Party') && document.querySelectorAll('#house-body .w-char:not(.locked) .w-pic').length > 0), '🎉 a party');
  // a shadow: a card; not enough ⭐: to play; enough: hold to buy it right there
  await page.evaluate(() => { grandTotal = 5; renderHouse(); });
  await page.evaluate(() => document.querySelector('#house-body .w-char.locked[data-id="hamster"]').click());
  check(await page.evaluate(() => { const c = document.getElementById('house-card'); return c.style.display === 'flex' && c.textContent.includes('אוגר') && c.textContent.includes('חסרים עוד 10') && !!c.querySelector('.hk-btn.play'); }),
    'tapping a shadow: who it is, and how many ⭐ are still missing');
  await page.click('.hk-x');
  await page.evaluate(() => { grandTotal = 100; renderHouse(); document.querySelector('#house-body .w-char.locked[data-id="hamster"]').click(); });
  const btn = await page.$('#house-card .hk-btn');
  await btn.click();
  check(await page.evaluate(() => !shop.owned.includes('hamster')), 'a quick tap does not buy');
  const bb = await btn.boundingBox();
  await page.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await page.mouse.down();
  await new Promise(r => setTimeout(r, 1200));
  await page.mouse.up();
  const bought = await page.evaluate(() => ({ owned: shop.owned.includes('hamster'), total: grandTotal, saved: localStorage.getItem('englishquiz-total-points'), avatar: shop.avatar,
    reveal: !!document.querySelector('#house-card .hk-pic.reveal'), inWorld: !document.querySelector('#house-body .w-char[data-id="hamster"]').classList.contains('locked') }));
  check(bought.owned && bought.total === 85 && bought.saved === '85' && bought.avatar === 'hamster' && bought.reveal && bought.inWorld, `holding the button buys it: 15 ⭐ paid, it lights up and moves in (${JSON.stringify(bought)})`);
  await page.click('#house-card .hk-btn');
  check(await page.evaluate(() => document.getElementById('house-card').style.display === 'none'), 'then to the world');
  // after a reload, still in the world; back to the main page
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('#house-body .w-char', { timeout: 5000 });
  check(await page.evaluate(() => document.getElementById('house-screen').style.display === 'flex'), 'after a reload the world is still open');
  check(await page.evaluate(() => houseView === 'world'), 'after a reload: still in the worlds (not the two squares)');
  await page.click('#house-back');
  check(await page.evaluate(() => houseView === 'menu' && document.getElementById('house-screen').style.display === 'flex'), 'back from the worlds: the two squares');
  await page.click('#house-back');
  check(await page.evaluate(() => document.getElementById('house-screen').style.display === 'none' && document.getElementById('home-screen').style.display !== 'none'), 'and back again: the home screen');
  await page.evaluate(() => { shop.owned = SHOP_AVATARS.map(a => a.id); saveShop(); showHouse('world'); });
  check(await page.evaluate(() => !document.querySelector('#house-body .w-char.locked') && document.querySelectorAll('#house-body .w-land.done').length === WORLD_LANDS.length && [...document.querySelectorAll('#house-body .w-sign')].every(x => x.textContent.includes('🏆'))),
    'all collected: no shadows, every land 🏆 on its sign');
  // 🥚 a hatched pet: in the world (also when its character isn't yours) and in the upgrades store, drawn as its pet at the stage it reached
  const pw = await page.evaluate(async () => {
    shop.owned = ['dog']; saveShop(); pets.cat = { stage: 1, fed: 0, played: 0 }; pets.dog = { stage: 2, fed: 0, played: 0 }; renderHouse();
    const cat = document.querySelector('#house-body .w-char.pet[data-id="cat"]:not(.locked) img.pet-pic.st1'), dog = document.querySelector('#house-body .w-char.pet[data-id="dog"] img.pet-pic.st2');
    houseMode('gear'); await new Promise(r => setTimeout(r, 200));
    const big = document.querySelector('#gear-panel .gr-pic .pet-pic.st0'), r = [cat && cat.src.endsWith('images/pets/pet-cat.png'), dog && dog.src.endsWith('images/pets/adult-dog.png'), !!big && (big.getAttribute('src') || big.dataset.src) === 'images/pets/baby-dog.png'];   // (the store dresses the baby)
    houseMode('battle');   // ⚔️ the battle: the same characters as the worlds (the hatched cat too), drawn the same way
    const bc = document.querySelector('#battle-panel .bt-pick[data-id="cat"] img.pet-pic.st1'), bd = document.querySelector('#battle-panel .bt-pick[data-id="dog"] img.pet-pic.st2');
    r.push(!!bc && !!bd, battleFig(SHOP_AVATARS.find(a => a.id === 'dog'), 1).querySelector('.pk-pic img.pet-pic.st2')?.src.endsWith('images/pets/adult-dog.png'));
    delete pets.cat; delete pets.dog; houseMode('world'); return r.join();
  });
  check(pw === 'true,true,true,true,true', `a hatched pet lives in the world, the upgrades store and the battle, at its stage (${pw})`);
  await page.setViewport({ width: 320, height: 568 });
  await page.evaluate(() => showHouse('world'));
  check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.getElementById('house-body').getBoundingClientRect().bottom <= innerHeight + 2), '320x568: it fits on a small phone');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testFriends() {
  console.log('\n[friends] the 👫 page: add friends from a list of names, see who is playing now');
  const page = await openPage();
  const shown = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const rect = id => page.$eval('#' + id, e => e.getBoundingClientRect().toJSON());
  // 🏠 the home screen: the name, the counters under it, and 9 big squares, 3 in a row, all the same size
  await page.evaluate(() => { shop.owned.push('dog'); shop.avatar = 'dog'; applyShop(); setPlayerName('test'); showHome(); });
  await new Promise(r => setTimeout(r, 500));   // the screen comes in with a short animation (it scales the buttons)
  const sqs = await page.$$eval('#home-grid .home-sq', bs => bs.map(b => ({ id: b.id, ...b.getBoundingClientRect().toJSON() })));
  const sqRows = [...new Set(sqs.map(q => Math.round(q.top)))];
  check(sqs.map(q => q.id).join() === 'home-learn,home-verbs,home-picture,games-btn,home-chars,home-duel' && sqRows.length === 2
    && sqs.every(q => Math.abs(q.width - sqs[0].width) < 1 && Math.abs(q.height - sqs[0].height) < 1 && q.width > 80 && q.right <= 360),
    `the home screen: 6 big squares (words, tenses, picture, games, characters, against a friend), 3 in a row, all the same size (${sqs.map(q => q.id).join()})`);
  // ▶ one big button above them: the next topic not green yet, and its quiz
  const go = await page.evaluate(() => { const g = document.getElementById('home-go').getBoundingClientRect(), q = document.querySelector('#home-grid .home-sq').getBoundingClientRect();
    return { above: g.bottom <= q.top, wide: g.width > 250, next: document.getElementById('home-go-next').textContent }; });
  check(go.above && go.wide && go.next.includes('ברכות'), `the home screen: one big "continue" button above the squares, with the next topic's name (${JSON.stringify(go)})`);
  // the smaller things: one quiet row under the squares
  // 💬 the share button: a link that opens WhatsApp with the message (both links in it)
  await page.evaluate(() => showFriends());
  await new Promise(r => setTimeout(r, 500));
  const frb = await page.evaluate(() => { const r = q => document.querySelector(q).getBoundingClientRect(), b = r('#fr-share'); return b.width > 200 && b.top >= r('#fr-search').bottom && b.bottom <= r('#fr-body').top + 1 && !document.querySelector('#home-more #fr-share'); });
  check(frb, '💬 the share button is on the friends page, between the search and the list');
  await page.click('#fr-share');
  const pop = await page.$eval('#share-pop', e => ({ text: e.textContent, dialog: !!e.dataset.dialog }));
  check(pop.dialog && pop.text.includes('100 מטבעות') && pop.text.includes('נשארו עוד 3'), '💬 the share button opens a pop-up that explains the gift');
  const share = await page.$eval('#share-send', a => ({ url: a.href, blank: a.target === '_blank', text: new URL(a.href).searchParams.get('text') || '' }));
  check(share.url.startsWith('https://wa.me/?text=') && share.blank && share.text.includes('https://play.google.com/store/apps/details?id=com.raviv.englishQuiz') && share.text.match(/https?:/g).length === 1,
    `💬 the pop-up's send button opens WhatsApp with a message that has only the Android link (${share.url.slice(0, 40)}...)`);
  await page.click('#share-pop button');
  check(!await page.$('#share-pop'), '💬 the pop-up closes');
  const named = await page.evaluate(() => {
    const t = () => new URL(shareUrl()).searchParams.get('text'), old = playerName, out = {};
    setPlayerName('test1'); out.one = t().includes('תוסיפו אותי לחברים') && t().includes('*test1*');
    setPlayerName('test2'); out.changed = t().includes('*test2*') && !t().includes('test1');
    setPlayerName(''); out.none = !t().includes('לחברים') && t().includes('https://play.google.com/');
    setPlayerName(old); return out;
  });
  check(named.one && named.changed && named.none, `💬 it asks to add the player as a friend by name; the name changed: the message too; no name: no such line (${JSON.stringify(named)})`);
  // 🎁 the first 3 shares give 100 coins each, only after leaving for WhatsApp and coming back
  const gift = await page.evaluate(() => {
    const real = Date.now, out = [];
    let t = real(), hid = false;
    const stop = e => e.preventDefault(), was = [grandTotal, earnedTotal, shares];
    Date.now = () => t;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hid });
    document.addEventListener('click', stop);
    const turn = h => { hid = h; document.dispatchEvent(new Event('visibilitychange')); };
    const go = (tap, wait, away) => { const g = grandTotal, e = earnedTotal; if (tap) { document.getElementById('share-pop')?.remove(); showShare(); document.getElementById('share-send').click(); } t += wait; turn(true); t += away; turn(false); out.push([grandTotal - g, earnedTotal - e].join('/')); };
    shares = { n: 0, tap: 0, left: 0 };
    const badge = () => getComputedStyle(document.getElementById('share-gift')).display !== 'none';
    showShareGift();
    const home = () => getComputedStyle(document.getElementById('home-share')).display !== 'none', homes = [home()];
    const before = badge();
    go(false, 500, 20000);   // left without the button
    go(true, 500, 2000);     // back right away
    go(false, 500, 20000);   // (that tap doesn't count later)
    go(true, 60000, 20000);  // stayed in the app, left much later
    const open = !!document.getElementById('share-pop'); homes.push(home());
    go(true, 500, 20000);
    const closed = !document.getElementById('share-pop'); homes.push(home());
    const text = document.getElementById('box-toast').textContent, saved = JSON.parse(localStorage.getItem('englishquiz-shares')).n;
    go(true, 500, 20000); const mid = badge(); homes.push(home()); go(true, 500, 20000); homes.push(home()); go(true, 500, 20000);
    const done = !document.getElementById('share-left') && !document.getElementById('share-pop').textContent.includes('מתנ') && !!document.getElementById('share-send'); document.getElementById('share-pop').remove();
    const after = badge(), total = localStorage.getItem('englishquiz-total-points') === String(grandTotal);
    document.removeEventListener('click', stop); Date.now = real; delete document.hidden;
    [grandTotal, earnedTotal, shares] = was;
    localStorage.setItem('englishquiz-total-points', String(grandTotal)); localStorage.setItem('englishquiz-earned-points', String(earnedTotal)); saveShares(); showShareGift(); showGrandTotal(); showEarned();
    document.getElementById('box-toast').classList.remove('on');
    return { got: out.join(), before, mid, after, saved, total, text, open, closed, done, homes: homes.join() };
  });
  check(gift.got === '0/0,0/0,0/0,0/0,100/100,100/100,100/100,0/0' && gift.open && gift.closed && gift.done && gift.before && gift.mid && !gift.after && gift.saved === 1 && gift.total && gift.text.includes('+100'),
    `🎁 sharing: 100 coins for each of the first 3 shares, only after WhatsApp was open; then the "+100" sign goes (${JSON.stringify(gift)})`);
  check(gift.homes === 'true,true,true,true,false', `💬 the home screen's share button stays for the 3 shares that give coins, then goes (${gift.homes})`);
  await page.evaluate(() => showHome());
  await new Promise(r => setTimeout(r, 500));
  // no WhatsApp on the phone, or turned off in the settings: both share buttons are hidden
  const hide = await page.evaluate(() => {
    const old = window.EnglishQuizApp, r = {};
    const two = () => ['home-share', 'fr-share'].map(i => getComputedStyle(document.getElementById(i)).display !== 'none').join();
    const back = () => document.dispatchEvent(new Event('visibilitychange'));
    r.web = two();
    window.EnglishQuizApp = {}; back(); r.oldApp = two();
    window.EnglishQuizApp = { hasWhatsApp: () => false }; back(); r.without = two(); renderSettings(); r.noSwitch = !document.getElementById('set-share');
    window.EnglishQuizApp = { hasWhatsApp: () => true }; back(); r.with = two();
    window.EnglishQuizApp = old; back(); renderSettings();
    document.getElementById('set-share').click(); r.off = two(); r.saved = Object.values(localStorage).some(v => v.includes('"share":"off"'));
    back(); r.stays = two();
    document.getElementById('set-share').click(); r.on = two();
    return r;
  });
  check(hide.web === 'true,true' && hide.oldApp === 'true,true' && hide.without === 'false,false' && hide.noSwitch && hide.with === 'true,true' && hide.off === 'false,false' && hide.saved && hide.stays === 'false,false' && hide.on === 'true,true',
    `💬 without WhatsApp, or turned off in the settings, both share buttons are hidden (${JSON.stringify(hide)})`);
  await page.click('#home-share');
  check(await page.$eval('#share-pop', e => e.textContent.includes('100 מטבעות')), "💬 the home screen's share button opens the same pop-up");
  await page.click('#share-pop button');
  const minis = await page.$$eval('#home-more .home-mini', bs => bs.map(b => ({ id: b.id, ...b.getBoundingClientRect().toJSON() })));
  check(minis.map(m => m.id).join() === 'home-random,friends-btn,top-btn,home-history,home-translate,home-share' && new Set(minis.map(m => Math.round(m.top))).size === 1
    && minis.every(m => m.top >= sqs[5].bottom && m.width > 44 && m.right <= 360), `the home screen: 6 small buttons in one row under the squares (${minis.map(m => m.id).join()})`);
  check(await page.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect(), s = r('settings-btn'), h = r('home-shop-btn'); return s.width > 40 && Math.abs(s.top - h.top) < 2 && s.left >= h.right; }),
    'the home screen: ⚙️ settings is a round button at the top, next to the 🏪');
  // a big total and the 🔥 stay clear of the round buttons in the corners
  const clear = [];
  for (const width of [360, 390, 412]) {
    const vp = page.viewport();
    await page.setViewport({ ...vp, width });
    clear.push(await page.evaluate(() => {
      const t = document.getElementById('home-total'), was = t.textContent; t.textContent = was.replace(/\d+/, '12345');
      const r = id => document.getElementById(id).getBoundingClientRect(), out = Math.round(Math.min(r('home-total').top, r('menu-stats').top) - Math.max(...['settings-btn', 'home-shop-btn', 'home-me'].map(id => r(id).bottom)));
      t.textContent = was; return out;
    }));
    await page.setViewport(vp);
  }
  check(clear.every(n => n >= 5), `the home screen: a big coins total doesn't touch the settings, the shop or the character (${clear.join()} px below them)`);
  const [nm, st, tot] = await Promise.all(['player-name', 'menu-stats', 'home-total'].map(rect));
  check(nm.bottom <= tot.top + 2 && Math.abs((tot.top + tot.bottom) / 2 - (st.top + st.bottom) / 2) < 6 && (await page.$eval('#home-total', e => e.textContent)).includes('🪙')
    && !(await page.$eval('#grand-total', e => e.getBoundingClientRect().width > 0)), 'the home screen: the coins under the name, in one row with the counters (not twice)');
  // 🏅 the all-time points: a small line under the coins; they grow with the points and buying never lowers them
  const ern = await rect('home-earned');
  const ernText = () => page.$eval('#home-earned', e => e.textContent);
  const e0 = await page.evaluate(() => earnedTotal);
  check(tot.bottom <= ern.top + 2 && ern.height > 0 && (await ernText()) === `🏅 ניקוד כל הזמנים: ${e0}`,
    `the home screen: the all-time points under the coins (${await ernText()})`);
  await page.evaluate(() => addEarned(7));
  check((await ernText()).includes(String(e0 + 7)), `the all-time points grow when points are earned (${await ernText()})`);
  await page.evaluate(n => { earnedTotal = n; localStorage.setItem(EARNED_KEY, String(n)); showEarned(); }, e0);
  check(!(await page.$('#app-title')) && nm.bottom <= st.top + 2 && st.bottom <= sqs[0].top && await page.$eval('#menu-stats', e => e.parentElement.id === 'home-stats-slot'), 'the name on top, the counters under it, then the squares');
  check(parseFloat(await page.$eval('#player-name', e => getComputedStyle(e).fontSize)) >= 18, 'the name is bigger');
  const chars = () => page.$eval('#home-chars', b => ({ av: b.querySelector('#menu-avatar').childNodes.length > 0, world: getComputedStyle(b.querySelector('.hs-world')).display !== 'none' }));
  let ch = await chars();
  check(ch.av && !ch.world, 'the characters\' square shows the chosen character');
  await page.evaluate(() => { shop.avatar = ''; applyShop(); });
  ch = await chars();
  check(!ch.av && ch.world, 'no character chosen: it shows 🌍');
  // the inner page (here: random words) has the counters too, and the 🏪 in its corner, but not the name
  await page.click('#home-random');
  check(await page.$eval('#menu-stats', e => e.parentElement.id === 'start-stats-slot' && e.getBoundingClientRect().height > 0) && (await rect('shop-btn')).width > 0
    && !(await page.$eval('#player-name', e => e.getBoundingClientRect().height > 0)) && (await page.$eval('#mode-title', e => e.textContent)).includes('אקראיות'),
    'the inner page: its title, the counters and the 🏪 - the name stays on the home screen');
  // the page titles are in the middle
  for (const [open, scr, t] of [['openGames()', 'games-screen', 'games-title'], ['openSettings()', 'settings-screen', 'settings-title'], ['openMode("random")', 'start-screen', 'mode-title'], ['openShop()', 'shop-screen', 'shop-title'], ['showHouse("world")', 'house-screen', 'house-title'], ['showHouse("battle")', 'house-screen', 'house-title']]) {
    const off = await page.evaluate((o, s, t) => { eval(o); const c = document.getElementById(s).getBoundingClientRect(), e = document.getElementById(t), r = document.createRange(); r.selectNodeContents(e);
      const b = r.getBoundingClientRect(); return Math.round((b.left + b.right) / 2 - (c.left + c.right) / 2); }, open, scr, t);
    check(Math.abs(off) <= 6, `${t}: the title is in the middle of the page (${off}px off)`);
  }
  // the characters' page (worlds and battles): the back button on the right, like every page
  for (const v of ['world', 'battle']) {
    const p = await page.evaluate(v => { showHouse(v); const c = document.getElementById('house-screen').getBoundingClientRect(), b = document.getElementById('house-back').getBoundingClientRect(), t = document.getElementById('house-title').getBoundingClientRect();
      return { right: Math.round(c.right - b.right), after: b.left >= t.right - 2 }; }, v);
    check(p.right < 40 && p.after, `${v}: the back button is on the right, the title after it (${JSON.stringify(p)})`);
  }
  await page.evaluate(() => showHome());
  // RTL: the back button, the counters and the level start at the right edge (the 🏪 is on the left)
  for (const m of ['random', 'category']) {
    await page.evaluate(m => openMode(m), m);
    const right = await page.$eval('#start-screen', e => e.getBoundingClientRect().right - parseFloat(getComputedStyle(e).paddingRight));
    const edges = await page.evaluate(m => ['start-back', 'menu-stats', m === 'random' ? 'random-row' : 'cat-level-select'].map(id => {
      const e = document.getElementById(id); const kids = id === 'menu-stats' || id === 'random-row' ? [...e.children].filter(k => k.getBoundingClientRect().width > 0) : [e];
      return Math.round(Math.max(...kids.map(k => k.getBoundingClientRect().right))); }), m);
    check(edges.every(x => Math.abs(x - right) <= 3), `${m}: back, the counters and the level are at the right edge (${edges.join()} vs ${Math.round(right)})`);
  }
  // the cloud is a stand-in: names of all the players, and the friends' entries
  await page.evaluate(() => {
    window.searched = [];
    const all = ['test', 'test11', 'test12', 'Test5', 'test2', 'test3'];
    window.cloud = { sync() {}, claim: async () => 'ok', top: async () => [],
      search: async t => { searched.push(t); const k = t.trim().toLowerCase(); return all.filter(n => n.toLowerCase().startsWith(k)).slice(0, 10); },
      friends: async names => names.filter(n => n !== 'test4').map(n => ({ name: n, online: n === 'test12', points: n.length * 10, avatar: n === 'test12' ? 'dog' : '' })) };
  });
  await page.click('#friends-btn');
  check((await shown('friends-screen')) && !(await shown('start-screen')), 'the 👫 button opens the friends page');
  check((await page.$eval('#fr-msg', e => e.textContent)).includes('עדיין אין חברים'), 'no friends yet: it says how to add one');
  await page.click('#fr-search');
  await page.waitForSelector('#fr-drop.on li', { timeout: 3000 });
  let drop = await page.$$eval('#fr-drop li', ls => ls.map(l => l.textContent));
  check(drop.length === 5 && !drop.includes('➕ test'), `a tap on the box lists all the names, without this player (${drop.join(', ')})`);
  await page.type('#fr-search', 'test1');
  await page.waitForFunction(() => document.querySelectorAll('#fr-drop li').length === 2, { timeout: 3000 });
  drop = await page.$$eval('#fr-drop li', ls => ls.map(l => l.textContent));
  check(drop.join() === '➕ test11,➕ test12', `typing shows the names that start with it (${drop.join(', ')})`);
  await page.evaluate(() => [...document.querySelectorAll('#fr-drop li')].find(l => l.textContent.includes('test12')).click());
  await page.waitForSelector('#fr-body .fr-list li', { timeout: 3000 });
  check(JSON.parse(await page.evaluate(() => localStorage.getItem('englishquiz-friends'))).join() === 'test12' && (await page.$eval('#fr-search', i => i.value)) === '' && !(await page.$('#fr-drop.on')),
    'picking a name adds the friend (saved on the device), and the box is cleared');
  await page.type('#fr-search', 'test1');
  await page.waitForFunction(() => document.querySelectorAll('#fr-drop li').length === 1, { timeout: 3000 });
  check((await page.$eval('#fr-drop li', l => l.textContent)) === '➕ test11', 'a friend already on the list is not offered again');
  await page.evaluate(() => [...document.querySelectorAll('#fr-drop li')][0].click());
  await page.waitForFunction(() => document.querySelectorAll('#fr-body .fr-list li').length === 2, { timeout: 3000 });
  await page.type('#fr-search', 'xyz');
  await page.waitForFunction(() => document.querySelector('#fr-drop li')?.textContent === 'לא נמצאו שמות', { timeout: 3000 });
  check(true, 'no match: the list says no names were found');
  const rows = await page.$$eval('#fr-body .fr-list li', ls => ls.map(l => ({ text: l.textContent, on: l.classList.contains('on'), img: l.querySelector('.t-av').textContent, dot: getComputedStyle(l.querySelector('.fr-dot'), '::before').backgroundColor, label: l.querySelector('.fr-dot').getAttribute('aria-label') })));
  check(rows[0].dot === 'rgb(56, 161, 105)' && rows[0].label === 'משחק עכשיו' && rows[0].text.includes('test12') && !rows[0].text.includes('משחק עכשיו') && rows[0].on && rows[0].img,
    `a friend playing now is first, with a green circle (no words) and their character (${rows[0].dot})`);
  check(rows[1].dot === 'rgb(160, 174, 192)' && rows[1].label === 'לא מחובר' && rows[1].text.includes('test11') && !rows[1].text.includes('לא מחובר') && rows[1].text.includes('⭐ 60'), `one not playing: a gray circle, with the points (${rows[1].dot})`);
  // a name that is no longer in the cloud
  await page.evaluate(() => { friends.push('test4'); saveFriends(); renderFriends(); });
  await page.waitForFunction(() => document.querySelectorAll('#fr-body .fr-list li').length === 3, { timeout: 3000 });
  check((await page.$$eval('#fr-body .fr-list li', ls => ls.map(l => l.textContent))).some(t => t.includes('test4') && t.includes('השם לא נמצא')), 'a name that is gone from the cloud says so');
  // remove one (asks first)
  await page.evaluate(() => [...document.querySelectorAll('#fr-body .fr-list li')].find(l => l.textContent.includes('test11')).querySelector('.fr-del').click());
  await page.waitForSelector('[data-dialog]', { timeout: 3000 });
  await page.evaluate(() => [...document.querySelectorAll('[data-dialog] button')].find(b => b.textContent.includes('הסרה')).click());
  await page.waitForFunction(() => !JSON.parse(localStorage.getItem('englishquiz-friends')).includes('test11'), { timeout: 3000 });
  check(true, 'the ✕ removes a friend after asking');
  // the app reopens on this page; back goes to the main screen
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('friends-screen')).display !== 'none', { timeout: 5000 }).catch(() => {});
  check(await shown('friends-screen'), 'reopening the app comes back to the friends page');
  await page.click('#friends-back');
  check((await shown('home-screen')) && !(await shown('friends-screen')), 'the back button goes to the home screen');
  // ✏️ a friend who changes their name: found by their player id, and the new name replaces the old one on this device
  await page.evaluate(() => {
    friends = ['test3']; friendIds = {}; saveFriends(); saveFriendIds();
    window.asked = [];
    window.cloud = { sync() {}, claim: async () => 'ok', top: async () => [], search: async () => [],
      friends: async (names, uids = []) => { window.asked.push([names, uids]);
        return uids.includes('u-dana') ? [{ name: 'test3 big', uid: 'u-dana', points: 70 }] : names.includes('test3') ? [{ name: 'test3', uid: 'u-dana', points: 60 }] : []; } };
  });
  await page.click('#friends-btn');
  await page.waitForFunction(() => document.querySelectorAll('#fr-body .t-name').length === 1, { timeout: 3000 });
  check(await page.evaluate(() => friendIds['test3'] === 'u-dana' && JSON.parse(localStorage.getItem('englishquiz-friend-ids'))['test3'] === 'u-dana'), 'the first time a friend is found, their player id is kept on the device');
  await page.click('#friends-back'); await page.click('#friends-btn');
  await page.waitForFunction(() => document.querySelector('#fr-body .t-name')?.textContent === 'test3 big', { timeout: 3000 }).catch(() => {});
  const ren = await page.evaluate(() => ({ shown: [...document.querySelectorAll('#fr-body .t-name')].map(n => n.textContent), saved: JSON.parse(localStorage.getItem('englishquiz-friends')), ids: JSON.parse(localStorage.getItem('englishquiz-friend-ids')), asked: window.asked[1] }));
  check(JSON.stringify(ren.shown) === '["test3 big"]' && JSON.stringify(ren.saved) === '["test3 big"]' && ren.ids['test3 big'] === 'u-dana' && !ren.ids['test3'] && ren.asked[1][0] === 'u-dana',
    `she changed her name: the friends page shows the new one, and it is saved (${JSON.stringify(ren)})`);
  // the 🏆 list of friends too
  await page.evaluate(() => { friends = ['test3']; friendIds = { 'test3': 'u-dana' }; saveFriends(); saveFriendIds(); });
  await page.click('#friends-back'); await page.click('#top-btn'); await page.click('#top-scope-friends');
  await page.waitForFunction(() => [...document.querySelectorAll('#top-screen .t-name')].some(n => n.textContent === 'test3 big'), { timeout: 3000 }).catch(() => {});
  check(await page.evaluate(() => [...document.querySelectorAll('#top-screen .t-name')].some(n => n.textContent === 'test3 big') && friends[0] === 'test3 big'), 'the 🏆 list of friends shows the new name too, and keeps it');
  await page.evaluate(() => showStart());
  // without the cloud
  await page.evaluate(() => { window.cloud = undefined; });
  await page.click('#friends-btn');
  await page.waitForFunction(() => document.getElementById('fr-msg')?.textContent.includes('אין חיבור'), { timeout: 3000 });
  check(true, 'without a network it says there is no connection');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🔄 a new version while the app is open: it reloads itself on the main menu only (never in a quiz, a game or a pop-up)
async function testUpdate() {
  console.log('\n[update] a new version reloads the app on the main menu or its pages, never in the middle of something');
  const ctx = await browser.createBrowserContext();
  const page = await newTestPage(ctx);
  page.pageErrors = [];
  page.on('pageerror', e => page.pageErrors.push(e.message));
  await page.goto(url, { waitUntil: 'load' });
  // the very first install (no older version yet): the new service worker takes over, no reload
  await page.evaluate(() => { window.mark = 1; });
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 10000 });
  await page.evaluate(() => navigator.serviceWorker.dispatchEvent(new Event('controllerchange')));
  await new Promise(r => setTimeout(r, 2500));
  check(await page.evaluate(() => window.mark === 1), 'the first install never reloads the page');
  // an app with a version: a game is being played, then a new version takes over
  await page.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 500));
  const reloaded = () => page.evaluate(() => window.mark !== 1);
  await page.evaluate(() => { window.mark = 1; openGames(); curGame = { id: 'test' }; navigator.serviceWorker.dispatchEvent(new Event('controllerchange')); });
  await new Promise(r => setTimeout(r, 3500));
  check(!(await reloaded()), 'a new version in the middle of a game: no reload');
  // a page of the main menu (the shop), but a pop-up open: still waits
  await page.evaluate(() => { curGame = null; openShop(); const d = document.createElement('div'); d.dataset.dialog = '1'; d.id = 'test-dialog'; document.body.appendChild(d); });
  await new Promise(r => setTimeout(r, 3500));
  check(!(await reloaded()), 'in the shop with a pop-up open: no reload yet');
  // the pop-up closed: it reloads in the shop, and the progress is still there
  await page.evaluate(() => { grandTotal = 77; localStorage.setItem(TOTAL_KEY, '77'); document.getElementById('test-dialog').remove(); });
  await page.waitForFunction(() => window.mark !== 1, { timeout: 6000 }).catch(() => {});
  check(await reloaded(), 'on a page of the main menu (the shop) with nothing open, the app reloads itself to the new version');
  await page.waitForFunction(() => typeof grandTotal !== 'undefined', { timeout: 6000 });
  await new Promise(r => setTimeout(r, 600));
  check(await page.$eval('#shop-screen', e => getComputedStyle(e).display !== 'none'), 'after the reload it is back in the shop');
  check(await page.evaluate(() => grandTotal === 77), 'after the reload the points are all still there');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close(); await ctx.close();
}

async function testKeep() {
  console.log('\n[keep] progress survives app updates');
  const ctx = await browser.createBrowserContext();
  const page = await newTestPage(ctx);
  page.pageErrors = [];
  page.on('pageerror', e => page.pageErrors.push(e.message));
  // count the requests for "persistent storage" (Chrome answers on its own; the mock says no, so it asks every load)
  await page.evaluateOnNewDocument(() => { window.persistAsked = 0; if (navigator.storage) { navigator.storage.persisted = async () => false; navigator.storage.persist = async () => { window.persistAsked++; return true; }; } });
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() => navigator.serviceWorker.controller, { timeout: 10000 }).catch(() => page.reload({ waitUntil: 'load' }));
  check((await page.evaluate(() => window.persistAsked)) === 1, 'the app asks the browser to keep its data (never cleared when space runs low)');
  // some progress: points, a character, a passed topic, a streak
  const keys = ['englishquiz-total-points', 'englishquiz-shop', 'englishquiz-learn-progress', 'englishQuizStreak'];
  await page.evaluate(() => { grandTotal = 321; localStorage.setItem(TOTAL_KEY, '321'); shop.owned.push('dog'); shop.avatar = 'dog'; saveShop();
    localStorage.setItem(LEARN_KEY, JSON.stringify({ 1: [0, 2] })); localStorage.setItem(STREAK_KEY, localStorage.getItem(STREAK_KEY) || '0'); });
  const before = await page.evaluate(k => k.map(x => localStorage.getItem(x)), keys);
  // an app update = a new service worker: the old file cache is thrown away and the files are loaded again
  await page.evaluate(async () => { for (const k of await caches.keys()) await caches.delete(k); for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); });
  await page.reload({ waitUntil: 'load' });
  await page.reload({ waitUntil: 'load' });
  const after = await page.evaluate(k => k.map(x => localStorage.getItem(x)), keys);
  check(JSON.stringify(after) === JSON.stringify(before) && before.every(v => v !== null), 'after an update (all files reloaded) the points, shop, learning path and streak are all still there');
  check((await page.$eval('#grand-total', e => e.textContent)).includes('321') && (await page.$eval('#menu-avatar', e => e.textContent)) === '🐶', 'and the app shows them (321 points, the dog)');
  // old data: the unicorn background shared the id "unicorn" with the unicorn character
  await page.evaluate(k => localStorage.setItem(k, JSON.stringify({ owned: ['purple', 'unicorn'], avatar: 'unicorn', theme: 'unicorn', boxes: 0, awards: {} })), 'englishquiz-shop');
  await page.reload({ waitUntil: 'load' });
  const uni = await page.evaluate(() => ({ s: JSON.parse(localStorage.getItem('englishquiz-shop')), ids: [...SHOP_AVATARS, ...SHOP_THEMES].map(i => i.id) }));
  check(new Set(uni.ids).size === uni.ids.length, 'every character and background has its own id');
  check(uni.s.owned.includes('unicorn') && uni.s.owned.includes('unicornland') && uni.s.avatar === 'unicorn' && uni.s.theme === 'unicornland' && uni.s.uniFix === 1,
    'old "unicorn" data keeps both the unicorn character and the unicorn background (still in use)');
  await page.evaluate(() => { shop.owned = shop.owned.filter(i => i !== 'unicornland'); saveShop(); });
  await page.reload({ waitUntil: 'load' });
  check(!(await page.evaluate(() => shop.owned.includes('unicornland'))), 'the fix runs only once (buying the character later does not give the background)');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await ctx.close();
}

async function testPictures() {
  console.log('\n[pictures] picture backgrounds and the capybara');
  const page = await openPage();
  const info = await page.evaluate(() => ({
    pics: SHOP_THEMES.filter(t => t.scene).map(t => t.id),
    uniqueThemePrices: new Set(SHOP_THEMES.map(t => t.price)).size === SHOP_THEMES.length,
    uniqueAvatarPrices: new Set(SHOP_AVATARS.map(a => a.price)).size === SHOP_AVATARS.length,
    avatars: SHOP_AVATARS.length,
  }));
  check(info.pics.length >= 12 && info.pics.includes('unicornland') && info.pics.includes('capyspa'), `${info.pics.length} picture backgrounds, with a unicorn one and a capybara one`);
  check(info.avatars >= 60 && info.uniqueThemePrices && info.uniqueAvatarPrices, `${info.avatars} characters; every item still has its own price`);
  // every picture background is drawn and used (a picture, not just colors); the card becomes see-through
  const bad = [];
  for (const id of info.pics) {
    await page.evaluate(id => { if (!shop.owned.includes(id)) shop.owned.push(id); shop.theme = id; saveShop(); applyShop(); }, id);
    const ok = await page.waitForFunction(() => getComputedStyle(document.body).getPropertyValue('--bg').includes('blob:'), { timeout: 5000 }).then(() => true, () => false);
    if (!ok) bad.push(id);
  }
  check(!bad.length, `every picture background is drawn as a picture${bad.length ? ' (not: ' + bad.join(', ') + ')' : ''}`);
  // in the shop they're drawn ahead: trying one shows its picture right away, not only its colors
  const quick = await page.evaluate(async () => { const was = shop.theme; shop.theme = 'purple'; applyShop(); openShop(); await new Promise(r => setTimeout(r, 400)); await drawScenesAhead();
    const t = SHOP_THEMES.filter(x => x.scene).pop(); themePreview = t.id; applyShop(); await new Promise(r => setTimeout(r, 30));
    const r = getComputedStyle(document.body).getPropertyValue('--bg').includes('blob:'); themePreview = null; shop.theme = was; showHome(); applyShop(); return r; });
  check(quick, 'in the shop a picture background shows its picture on the first tap (drawn ahead)');
  check(await page.evaluate(() => document.body.classList.contains('pic-theme') && getComputedStyle(document.querySelector('.game-container')).backgroundColor.startsWith('rgba')), 'with a picture background the card is see-through');
  // the picture follows the screen size: a new picture after a big resize
  const before = await page.evaluate(() => getComputedStyle(document.body).getPropertyValue('--bg'));
  await page.setViewport({ width: 800, height: 600 });
  const resized = await page.waitForFunction(b => getComputedStyle(document.body).getPropertyValue('--bg') !== b, { timeout: 5000 }, before).then(() => true, () => false);
  await page.setViewport({ width: 360, height: 800 });
  check(resized, 'turning the screen draws the picture again for the new size');
  // back to a plain background: no picture, the card is the cream paper again
  await page.evaluate(() => { shop.theme = 'purple'; saveShop(); applyShop(); });
  check(await page.evaluate(() => !document.body.classList.contains('pic-theme') && !document.body.classList.contains('see-bg') && getComputedStyle(document.querySelector('.game-container')).backgroundColor === 'rgb(255, 246, 229)' && SHOP_THEMES[0].name === 'ללא'), 'the first background ("ללא" - none) has no picture and the cream card');
  // a chosen color background fills the screen and shows behind the see-through card, like a picture one
  await page.evaluate(() => { shop.owned.push('ocean'); shop.theme = 'ocean'; saveShop(); applyShop(); });
  check(await page.evaluate(() => document.body.classList.contains('see-bg') && getComputedStyle(document.querySelector('.game-container')).backgroundColor.startsWith('rgba') && !getComputedStyle(document.body).getPropertyValue('--bg').includes('blob:')), 'a chosen color background shows behind the see-through card too');
  await page.evaluate(() => { shop.theme = 'purple'; saveShop(); applyShop(); });
  // ⚽ Messi: a drawn character, and a background with him next to a goat in Argentina's shirt
  const m = await page.evaluate(async () => {
    const drawn = await Promise.all(Object.entries(SCENE_IMGS).map(([n, f]) => { const i = new Image(); i.src = f(); return i.decode().then(() => i.naturalWidth > 0 ? '' : n, () => n); }));
    const t = SHOP_THEMES.find(x => x.id === 'messigoat'), a = SHOP_AVATARS.find(x => x.id === 'messi');
    shop.owned.push('messi', 'messigoat'); shop.avatar = 'messi'; shop.theme = 'messigoat'; saveShop(); applyShop(); openShop();
    return { bad: drawn.filter(Boolean), names: t && t.scene.big.map(b => b[0]), img: !!(a && a.img), says: AVATAR_FX.messi.says.length,
      shop: !!document.querySelector('#shop-soccer [data-id="messi"] img.pic-img'), swatch: !!document.querySelector('#shop-themes [data-id="messigoat"] img.pic-img'),
      bothIds: SHOP_AVATARS.some(x => x.id === 'messigoat') || SHOP_THEMES.some(x => x.id === 'messi') };
  });
  check(!m.bad.length && m.img && m.names && m.names.includes('messi') && m.names.includes('goat') && m.names.includes('⚽') && m.shop && m.swatch && !m.bothIds,
    `Messi: a drawn character, and a background with Messi, a goat in Argentina's shirt and a ball (${JSON.stringify(m)})`);
  check(await page.waitForFunction(() => getComputedStyle(document.body).getPropertyValue('--bg').includes('blob:'), { timeout: 5000 }).then(() => true, () => false), 'the Messi background is drawn as a picture');
  await page.evaluate(() => { showStart(); speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 50); });
  const lines = new Set();
  for (let k = 0; k < 3; k++) {
    await meFree(page);
    await page.evaluate(() => { avatarLastTap = 0; });
    await tapMe(page);
    await page.waitForSelector('#gif-pop', { timeout: 5000 });
    const g = await page.evaluate(() => { const p = document.getElementById('gif-pop'); return { scene: p.dataset.scene, say: p.querySelector('.gp-say').textContent, he: p.querySelector('.gp-he').textContent, img: !!p.querySelector('.gp-stage img') }; });
    const ok = await page.evaluate(g => AVATAR_GIFS.messi.includes(g.scene) && AVATAR_FX.messi.says.some(([en, he]) => g.say.endsWith(en) && g.he === he), g);
    check(ok && g.img, `tapping Messi: a football GIF (${g.scene}) and one of his lines: "${g.say}" / "${g.he}"`);
    lines.add(g.say);
    await page.click('#gif-pop');
  }
  check(lines.size >= 2, `a different line each time (${lines.size} different in 3 taps)`);
  await meFree(page);
  await page.evaluate(() => { avatarLastTap = 0; shop.theme = 'purple'; shop.avatar = null; saveShop(); applyShop(); });
  // the capybara: a drawing (no emoji exists) everywhere a character shows
  await page.evaluate(() => { shop.owned.push('capybara'); shop.avatar = 'capybara'; saveShop(); applyShop(); openShop(); });
  // (the characters from Butz are PNG pictures: they take a moment to load)
  await page.waitForFunction(() => [...document.querySelectorAll('img.pic-img')].every(i => i.complete && i.naturalWidth > 0), { timeout: 8000 }).catch(() => {});
  const capy = await page.evaluate(() => ({
    menu: !!document.querySelector('#menu-avatar img.pic-img'), game: !!document.querySelector('#game-avatar img.pic-img'),
    shop: !!document.querySelector('#shop-avatars [data-id="capybara"] img.pic-img'), swatch: !!document.querySelector('#shop-themes [data-id="capyspa"] img.pic-img'),
    loaded: [...document.querySelectorAll('img.pic-img')].every(i => i.complete && i.naturalWidth > 0),
  }));
  check(capy.menu && capy.game && capy.shop && capy.swatch && capy.loaded, `the capybara drawing shows on the main screen, in the quiz, in the shop and on its background's swatch (${JSON.stringify(capy)})`);
  await page.evaluate(() => { showStart(); speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 50); });
  await tapMe(page);
  await page.waitForSelector('#gif-pop', { timeout: 10000 });
  check((await page.$eval('#gif-pop', e => e.querySelector('.gp-say').textContent === "I'm so chill! " + GIF_SCENES[e.dataset.scene].say)) && !!(await page.$('#gif-pop .gp-stage img.pic-img')), "tapping the capybara: its drawing in a GIF, with its own phrase and that cartoon's line");
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testWand() {
  console.log('\n[wand] a magic wand takes away a wrong answer in a quiz (an ordinary end-of-quiz box gives none)');
  const page = await openPage();
  const gift = await page.evaluate(() => [shop.wands, shop.ice, JSON.parse(localStorage.getItem(SHOP_KEY)).wands]);
  check(gift.join() === '2,2,2', `🎁 a first-time player starts with 2 🪄 magic wands and 2 🧊 ice cubes (${gift})`);
  await page.evaluate(() => { localStorage.setItem('englishquiz-total-points', '5'); localStorage.setItem(SHOP_KEY, JSON.stringify({ owned: ['purple'] })); });
  await page.reload();
  check(await page.evaluate(() => (shop.wands || 0) + (shop.ice || 0)) === 0, 'a player who already played gets no gift again');
  await page.evaluate(() => {
    speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 50); speechSynthesis.cancel = () => {}; window.coinSound = () => {};
    document.getElementById('words-input').value = Array.from({ length: 6 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n');
    renderWords();
  });
  const wands = () => page.evaluate(() => [shop.wands || 0, (JSON.parse(localStorage.getItem(SHOP_KEY)) || {}).wands || 0].join());
  const finishQuiz = () => page.evaluate(() => {
    showStart(); startFromInput();
    while (currentIndex < wordsData.length) { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container button')].find(b => b.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); }
  });
  const shown = sel => page.$eval(sel, e => getComputedStyle(e).display !== 'none');

  await page.evaluate(() => { showStart(); startFromInput(); });
  check(await shown('#wand-btn') && await page.$eval('#wand-btn', e => e.disabled) && (await page.$eval('#wand-count', e => e.textContent)) === '0', 'without a wand the wand button shows 0 and is disabled');
  await finishQuiz();
  await page.click('#coin-box');
  await new Promise(r => setTimeout(r, 1500));
  check((await wands()) === '0,0' && !(await page.$eval('#box-toast', e => e.classList.contains('on') && e.textContent.includes('שרביט'))), 'the box at the end of a quiz gives no magic wand');
  await page.evaluate(() => { shop.wands = 1; saveShop(); showWands(); });
  check((await page.$eval('#shop-wands', e => e.textContent)) === '🪄 × 1', 'with a wand (from the shop box) the shop counts it (🪄 × 1)');

  // using it
  await page.evaluate(() => { showStart(); startFromInput(); });
  const before = await page.evaluate(() => ({ score: totalScore, streak }));
  check(await shown('#wand-btn') && (await page.$eval('#wand-count', e => e.textContent)) === '1' && !(await page.$eval('#wand-btn', e => e.disabled)), 'in the quiz the wand button shows how many wands there are (1)');
  const side = await page.evaluate(() => { const b = document.getElementById('wand-btn').getBoundingClientRect(), r = document.getElementById('answers-container').getBoundingClientRect(); return { b: b.right, r: r.right, l: r.left }; });
  check(Math.abs(side.b - side.r) < 4, `the wand button is on the right side (its right edge ${Math.round(side.b)}, the answers' ${Math.round(side.r)})`);
  // it asks first: "cancel" keeps the wand
  await page.click('#wand-btn');
  await page.waitForSelector('[data-dialog] [data-ok]', { timeout: 3000 });
  check((await page.$eval('[data-dialog] [data-text]', e => e.textContent)).includes('שרביט'), 'tapping the wand first asks "are you sure?"');
  await page.click('[data-dialog] [data-cancel]');
  check((await wands()) === '1,1' && !(await page.$('#answers-container .faded')) && !(await page.$eval('#wand-btn', e => e.disabled)), 'cancel: the wand is kept and nothing is taken away');
  await page.click('#wand-btn');
  await page.waitForSelector('[data-dialog] [data-ok]', { timeout: 3000 });
  await page.click('[data-dialog] [data-ok]');
  const st = await page.evaluate(() => { const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container .btn-answer')];
    return { faded: bs.filter(b => b.classList.contains('faded')).map(b => ({ t: b.innerText, off: b.disabled })), c, n: bs.length, magic: bs.some(b => b.classList.contains('magic')), rightOn: !bs.find(b => b.innerText === c).disabled }; });
  check(st.faded.length === 1 && st.faded[0].t !== st.c && st.faded[0].off && !st.magic && st.rightOn && st.n === 4, `tapping the wand takes away one wrong answer (it fades and cannot be tapped), the right one is not shown (${JSON.stringify(st.faded)})`);
  check((await wands()) === '0,0' && await page.$eval('#wand-btn', e => e.disabled), 'the wand is used up (saved), once per question');
  check((await page.$eval('#shop-wands', e => e.textContent)) === '🪄 × 0', 'the count goes down too (none left: 0 in the shop)');
  // reopening the app in the middle of that question: still shown, the wand is not given back
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('game-screen')).display !== 'none', { timeout: 10000 });
  check((await page.$$eval('#answers-container .faded', b => b.map(x => x.innerText))).join() === st.faded[0].t && (await wands()) === '0,0', 'after reopening the app the same wrong answer is still taken away (the wand is not given back)');
  await page.evaluate(() => { speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 50); window.coinSound = () => {}; });
  await page.evaluate(() => { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container .btn-answer')].find(b => b.innerText === c).click(); });
  const after = await page.evaluate(() => ({ score: totalScore, streak, missed: missed.length }));
  check(after.score === before.score && after.streak === before.streak && after.missed === 1, 'the word answered with the wand gives no point, takes none, keeps the streak and goes to the practice list');
  await page.evaluate(() => { clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); });
  check(await shown('#wand-btn') && await page.$eval('#wand-btn', e => e.disabled) && (await page.$eval('#wand-count', e => e.textContent)) === '0', 'with no wands left the button stays disabled (0) on the next question');

  // ordinary end-of-quiz boxes never add a wand, opened or not (the lucky one is tested in [boxextra])
  await finishQuiz(); await page.evaluate(() => showStart());   // left closed
  await finishQuiz(); await page.click('#coin-box');
  await finishQuiz(); await page.evaluate(() => restartGame());
  check((await wands()) === '0,0', `ordinary end-of-quiz boxes add no wands, opened or not (${await wands()})`);
  // the wand takes away only wrong answers that are still there; none left: it is not used
  await page.evaluate(() => { showStart(); startFromInput(); shop.wands = 1; saveShop(); updateWandBtn(); const c = wordsData[currentIndex].correct;
    [...document.querySelectorAll('#answers-container .btn-answer')].filter(b => b.innerText !== c).slice(0, 2).forEach(b => b.click()); });
  await page.click('#wand-btn'); await page.waitForSelector('[data-dialog] [data-ok]', { timeout: 3000 }); await page.click('[data-dialog] [data-ok]');
  const st2 = await page.evaluate(() => { const bs = [...document.querySelectorAll('#answers-container .btn-answer')]; return { wrong: bs.filter(b => b.classList.contains('wrong')).length, faded: bs.filter(b => b.classList.contains('faded') && !b.classList.contains('wrong')).length }; });
  check(st2.wrong === 2 && st2.faded === 1 && (await wands()) === '0,0', `after 2 wrong taps the wand takes away the last wrong answer (${JSON.stringify(st2)})`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testBoxExtra() {
  console.log('\n[boxextra] in every 10 quizzes with more than half right, one random box has 50 more coins or a magic wand');
  const page = await openPage();
  await page.evaluate(() => { window.coinSound = () => {}; playUnlockSound = () => {};
    document.getElementById('words-input').value = Array.from({ length: 10 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n'); renderWords(); });
  const play = wrong => page.evaluate(wrong => {   // a whole quiz of the 10 words; the first `wrong` ones get a wrong answer first
    collectCoins(); showStart(); startFromInput();
    for (let k = 0; currentIndex < wordsData.length; k++) {
      const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container button')];
      if (k < wrong) bs.find(b => b.innerText !== c).click();
      bs.find(b => b.innerText === c).click();
      clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion();
    }
    return { points: totalScore, pending: pendingCoins, total: grandTotal, extra: JSON.parse(localStorage.getItem('englishquiz-box-extra')) };
  }, wrong);
  const setRound = (n, at, wand = false) => page.evaluate((n, at, wand) => { boxExtra = { n, at, wand }; localStorage.setItem('englishquiz-box-extra', JSON.stringify(boxExtra)); }, n, at, wand);

  // every 10 good quizzes: exactly one bonus, in a random place
  const odds = await page.evaluate(() => { const out = []; boxExtra = newExtraRound(); for (let k = 0; k < 200; k++) { const c = boxExtraFor(80); out.push(c === 50 ? 'c' : boxWand ? 'w' : c === 0 ? '-' : '?'); } return out; });
  const per10 = Array.from({ length: 20 }, (_, b) => odds.slice(b * 10, b * 10 + 10).filter(x => x !== '-').length);
  const places = new Set(Array.from({ length: 20 }, (_, b) => odds.slice(b * 10, b * 10 + 10).findIndex(x => x !== '-')));
  const kinds = odds.filter(x => x !== '-');
  check(per10.every(n => n === 1) && !odds.includes('?'), `in each 10 good quizzes exactly one gives a bonus (${per10.join(',')})`);
  check(places.size > 1, `in a random place each time (places: ${[...places].join(',')})`);
  check(kinds.includes('c') && kinds.includes('w'), `the bonus is sometimes +50 and sometimes a magic wand (${kinds.join('')})`);
  check(await page.evaluate(() => boxExtraFor(50) === 0 && boxExtraFor(30) === 0), 'exactly half right, or less, does not count');

  await setRound(2, 3);
  let r = await play(6);   // 40%: does not count
  check(r.pending === r.points && r.extra.n === 2, `a quiz with less than half right: no bonus, not counted (${r.extra.n})`);
  r = await play(0);       // the 3rd good quiz: the lucky one
  check(r.pending === r.points + 50 && r.extra.n === 3, `the lucky quiz: its box holds the quiz's points + 50 (${r.points} + 50 = ${r.pending})`);
  check((await page.$eval('#summary-final-score', e => e.innerText)).includes(`נקודות בבוחן: ${r.points} ·`), 'a surprise: the result screen does not tell before the box is opened');
  await page.click('#coin-box');
  await page.waitForFunction(t => getComputedStyle(document.getElementById('coin-box')).display === 'none' && document.getElementById('summary-final-score').innerText.endsWith('סה״כ: ' + t), { timeout: 8000 }, r.total + r.points + 50).catch(() => {});
  const toast = await page.$eval('#box-toast', e => e.textContent), sc = await page.$eval('#summary-final-score', e => e.innerText);
  const total = await page.evaluate(() => +localStorage.getItem('englishquiz-total-points'));
  check(toast.includes('50') && sc.includes('🎁 50 בונוס') && sc.includes(`סה״כ: ${r.total + r.points + 50}`) && total === r.total + r.points + 50,
    `opening it: "${toast}", and the 50 goes into the total ("${sc}")`);
  r = await play(0);
  check(r.pending === r.points, 'the next good quiz: a normal box');
  await setRound(9, 4);
  r = await play(0);
  check(r.pending === r.points && r.extra.n === 0 && r.extra.at >= 1 && r.extra.at <= 10, `after 10 good quizzes a new round of 10 starts, with a new lucky one (${r.extra.at})`);
  await page.reload();
  check(await page.evaluate(() => boxExtra.n === 0 && boxExtra.at >= 1 && boxExtra.at <= 10), 'the count is saved on the device');
  // 🔥 from 10 days in a row: the quiz's points are doubled, and so is the box bonus (+100)
  await page.evaluate(() => { daily = { last: dayStr(), days: 10 }; localStorage.setItem(DAILY_KEY, JSON.stringify(daily)); window.coinSound = () => {}; playUnlockSound = () => {}; });
  const plain = await play(0);
  await setRound(0, 1);
  r = await play(0);
  check(plain.points === 20 && r.points === 20 && r.pending === r.points + 100, `🔥 days in a row: the quiz's points are doubled (10 → ${r.points}) and the box bonus too (+100: ${r.pending})`);
  // 🪄 a wand round: the lucky quiz's box holds a magic wand (🔥 two), given at once; no extra coins
  await page.evaluate(() => { shop.wands = 0; saveShop(); daily = { last: dayStr(), days: 1 }; localStorage.setItem(DAILY_KEY, JSON.stringify(daily)); });
  await setRound(0, 1, true);
  r = await play(0);
  const w1 = await page.evaluate(() => [shop.wands, JSON.parse(localStorage.getItem(SHOP_KEY)).wands].join());
  check(r.pending === r.points && w1 === '1,1' && await page.$eval('#coin-box', e => getComputedStyle(e).display !== 'none'), `a wand round: the lucky quiz gives a magic wand (saved: ${w1}), no extra coins`);
  await page.click('#coin-box');
  await page.waitForFunction(() => document.getElementById('box-toast').textContent.includes('שרביט'), { timeout: 5000 }).catch(() => {});
  const wt = await page.$eval('#box-toast', e => e.textContent);
  check(wt.includes('שרביט') && wt.includes('1'), `opening its box tells about the wand: "${wt}"`);
  r = await play(0);
  check(r.pending === r.points && (await page.evaluate(() => shop.wands)) === 1, 'the next good quiz: no wand');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testCelebrate() {
  console.log('\n[celebrate] the end of a test: a celebration as big as the score');
  const page = await openPage();
  await page.evaluate(() => {
    window.spoken = []; speechSynthesis.speak = u => { window.spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 300); }; speechSynthesis.cancel = () => {};
    window.coins = 0; window.coinSound = () => window.coins++;
    if (!shop.owned.includes('dog')) shop.owned.push('dog'); shop.avatar = 'dog'; saveShop(); applyShop();
    document.getElementById('words-input').value = Array.from({ length: 10 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n');
    renderWords();
  });
  const canvas = id => page.evaluate(id => !!document.getElementById(id), id);
  const clearFx = () => page.evaluate(() => { document.querySelectorAll('#fireworks, #confetti').forEach(c => c.remove()); document.getElementById('avatar-fx').innerHTML = ''; window.spoken.length = 0; window.coins = 0; });
  const score = () => page.$eval('#summary-final-score', e => e.innerText);
  // plays a whole quiz of the 10 words; the first `wrong` questions get a wrong answer first
  const play = wrong => page.evaluate(wrong => {
    showStart(); startFromInput();
    for (let k = 0; currentIndex < wordsData.length; k++) {
      const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container button')];
      if (k < wrong) bs.find(b => b.innerText !== c).click();
      bs.find(b => b.innerText === c).click();
      clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion();
    }
    return { points: totalScore, total: grandTotal };
  }, wrong);
  const sayOn = () => page.waitForFunction(() => document.getElementById('summary-say').classList.contains('on'), { timeout: 5000 }).then(() => page.$eval('#summary-say', e => e.textContent), () => '');

  // no mistakes: fireworks, the dog cheers "You're a champion!", the points count up
  await clearFx();
  let r = await play(0);
  const final = `נקודות בבוחן: ${r.points} · סה״כ: ${r.total + r.points}`;
  const shown = sel => page.$eval(sel, e => getComputedStyle(e).display !== 'none');
  const money = () => page.evaluate(() => [grandTotal, pendingCoins, +localStorage.getItem(TOTAL_KEY), +localStorage.getItem(PENDING_KEY)].join());
  check(r.points > 0 && await shown('#coin-box') && await shown('#summary-final-score') && (await score()) === `נקודות בבוחן: ${r.points} · סה״כ: ${r.total}`,
        `after the quiz a surprise box 🎁 waits on the result screen, under the quiz's points and the total from before (${await score()})`);
  check((await money()) === [r.total, r.points, r.total, r.points].join(), 'its points are saved as waiting, not in the total yet');
  check(await canvas('fireworks') && !(await canvas('confetti')), '100%: fireworks');
  check(await page.$eval('#summary-emoji', e => e.getAnimations().length > 0), 'the trophy pops in');
  check((await page.$eval('#summary-avatar', e => e.textContent)) === '🐶' && await page.$eval('#summary-avatar', e => e.getAnimations().length > 0), 'the dog jumps onto the result screen');
  check((await sayOn()).includes("You're a champion!"), 'the dog says "You\'re a champion!"');
  check(!(await page.evaluate(() => window.spoken)).includes("You're a champion!"), 'written only: it is not said aloud');
  check((await page.$$eval('#avatar-fx span', s => s.map(x => x.textContent))).some(t => ['🦴', '🐾'].includes(t)), 'its bones and paw prints burst out');
  check(await page.$eval('#summary-say', b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0; }), 'its bubble is on the screen');
  // 💃 all right on the first try: after the cheer, the dog does a dance party
  const danced = await page.waitForFunction(() => document.querySelector('#summary-say .ss-en')?.textContent.includes('Dance party!'), { timeout: 6000 }).then(() => true, () => false);
  check(danced && (await page.$eval('#summary-say .ss-he', e => e.textContent)) === 'מושלם! מסיבת ריקודים!' && await page.$eval('#summary-avatar', e => e.getAnimations().length > 0)
        && (await page.$$eval('#avatar-fx span', s => s.map(x => x.textContent))).some(t => ['💃', '🕺', '🎵', '🎶'].includes(t)), '100%: then it dances ("Perfect! Dance party!", 💃🎵 burst out)');
  check(await page.evaluate(() => summaryBusy), 'a tap on it waits until the dance is over');
  // open the box
  await page.evaluate(() => { document.getElementById('avatar-fx').innerHTML = ''; window.coins = 0; });
  await page.click('#coin-box');
  check((await money()) === [r.total + r.points, 0, r.total + r.points, 0].join(), 'tapping the box collects its points into the total at once (saved)');
  await page.click('#coin-box').catch(() => {});   // a second tap while it opens: nothing more
  await page.waitForFunction(() => document.querySelector('#coin-box .cb-pic').textContent === '💰', { timeout: 3000 }).catch(() => {});
  check((await page.$$eval('#avatar-fx span', s => s.map(x => x.textContent))).includes('💰'), 'it shakes, pops open into 💰 and coins burst out');
  const ticks = [];
  for (let k = 0; k < 150 && ticks[ticks.length - 1] !== r.total + r.points; k++) {
    const t = await page.evaluate(() => { const e = document.querySelector('#summary-final-score .total-up'); return e ? { n: +e.textContent, pop: e.getAnimations().length > 0 } : null; });
    if (t && ticks[ticks.length - 1] !== t.n) { ticks.push(t.n); if (t.pop) ticks.pops = (ticks.pops || 0) + 1; }
    await new Promise(res => setTimeout(res, 40));
  }
  check(ticks.length >= Math.min(r.points, 25) - 3 && ticks.every((n, i) => !i || n > ticks[i - 1]) && ticks[ticks.length - 1] === r.total + r.points && ticks.pops >= 3,
        `the total counts up step by step to its new value, popping as it goes (${ticks[0]} … ${ticks[ticks.length - 1]}, ${ticks.length} steps)`);
  await page.waitForFunction(t => getComputedStyle(document.getElementById('coin-box')).display === 'none' && document.getElementById('summary-final-score').innerText === t, { timeout: 8000 }, final).catch(() => {});
  check(!(await shown('#coin-box')) && (await score()) === final && (await page.evaluate(() => window.coins)) === 1, `then the points tick up into the total, with one short ka-ching (${await score()}; sounds: ${await page.evaluate(() => window.coins)})`);
  check((await money()) === [r.total + r.points, 0, r.total + r.points, 0].join(), 'a second tap did not add them twice');

  // tapping the character: a funny gag (English + Hebrew in the bubble, said aloud), one at a time, never the same twice in a row
  await page.waitForFunction(() => !summaryBusy, { timeout: 8000 });
  const gags = await page.evaluate(() => SUMMARY_GAGS.map(g => g.say));
  await page.evaluate(() => { window.spoken.length = 0; document.getElementById('avatar-fx').innerHTML = ''; });
  await page.click('#summary-avatar');
  const g1 = await page.$eval('#summary-say .ss-en', e => e.textContent.replace('🐶 ', ''));
  check(gags.includes(g1) && (await page.$eval('#summary-say', e => e.classList.contains('on') && e.querySelector('.ss-he').textContent.length > 0)), `tapping the dog does a funny gag, in English and Hebrew ("${g1}")`);
  check(await page.$eval('#summary-avatar', e => e.getAnimations().length > 0) && (await page.$$('#avatar-fx span')).length > 0, 'it moves and emojis burst out');
  await page.click('#summary-avatar');
  check((await page.$eval('#summary-say .ss-en', e => e.textContent.replace('🐶 ', ''))) === g1, 'a tap during the gag does nothing');
  await page.waitForFunction(() => !summaryBusy, { timeout: 8000 });
  check((await page.evaluate(() => window.spoken)).length === 1 && (await page.evaluate(() => window.spoken[0])).length > 0, 'the gag is said aloud once');
  await page.click('#summary-avatar');
  const g2 = await page.$eval('#summary-say .ss-en', e => e.textContent.replace('🐶 ', ''));
  check(gags.includes(g2) && g2 !== g1, `the next tap is a different gag ("${g2}")`);
  await page.waitForFunction(() => !summaryBusy, { timeout: 8000 });
  await page.waitForFunction(() => !document.getElementById('summary-say').classList.contains('on'), { timeout: 5000 }).catch(() => {});
  check(!(await page.$eval('#summary-say', e => e.classList.contains('on'))), 'the bubble closes a few seconds after the gag');

  // after a reload the result screen comes back with the final numbers and no new party
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => { window.coins = 0; window.coinSound = () => window.coins++; });
  await new Promise(res => setTimeout(res, 800));
  check((await score()) === final && !(await canvas('fireworks')) && (await page.evaluate(() => window.coins)) === 0, 'reopening on the result screen shows the final numbers, without celebrating again');
  await page.evaluate(() => { window.spoken = []; speechSynthesis.speak = u => { window.spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 300); }; speechSynthesis.cancel = () => {}; window.coinSound = () => window.coins++; });
  await page.click('#summary-avatar');
  check(await page.$eval('#summary-say', e => e.classList.contains('on')), 'after reopening, the character still does its gags');
  await page.waitForFunction(() => !summaryBusy, { timeout: 8000 });

  // 2 of 10 wrong (80%): confetti and "Great job!"
  await clearFx();
  r = await play(2);
  check(await canvas('confetti') && !(await canvas('fireworks')), '80%: confetti (no fireworks)');
  check((await sayOn()).includes('Great job!') && !(await page.evaluate(() => window.spoken)).includes('Great job!'), 'the dog shows "Great job!" (not said aloud)');
  await page.waitForFunction(() => !summaryBusy, { timeout: 8000 }).catch(() => {});
  check(!(await page.$$eval('#avatar-fx span', s => s.map(x => x.textContent))).some(t => ['💃', '🕺'].includes(t)), '80%: no dance (only for all right)');

  // 5 of 10 wrong (50%): a small cheer and "Nice try! Keep going!"
  await clearFx();
  r = await play(5);
  check(!(await canvas('confetti')) && !(await canvas('fireworks')) && (await page.$$eval('#avatar-fx span', s => s.map(x => x.textContent))).includes('👏'), '50%: a small cheer of 👏💪⭐, no fireworks or confetti');
  check((await sayOn()).includes('Nice try! Keep going!') && !(await page.evaluate(() => window.spoken)).includes('Nice try! Keep going!'), 'the dog shows "Nice try! Keep going!" (not said aloud)');

  // the box is never lost: reopening the app on the result screen keeps it closed and waiting
  check(await shown('#coin-box') && (await money()) === [r.total, r.points, r.total, r.points].join(), 'a box not opened yet keeps its points waiting');
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => { window.coinSound = () => {}; });
  await new Promise(res => setTimeout(res, 500));
  check(await shown('#coin-box') && !(await page.$eval('#coin-box', e => e.disabled)) && (await money()) === [r.total, r.points, r.total, r.points].join(), 'after reopening the app the box is still there, closed');
  await page.click('#coin-box');
  check((await money()) === [r.total + r.points, 0, r.total + r.points, 0].join(), 'and opening it then collects the points');
  await page.evaluate(() => { window.spoken = []; speechSynthesis.speak = u => { window.spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 300); }; speechSynthesis.cancel = () => {}; });
  // leaving the result screen without opening it: the points are added anyway
  r = await play(0);
  await page.evaluate(() => showStart());
  check((await money()) === [r.total + r.points, 0, r.total + r.points, 0].join() && (await page.$eval('#grand-total', e => e.textContent)).includes(String(r.total + r.points)), 'leaving without opening the box still adds its points');
  r = await play(0);
  await page.evaluate(() => restartGame());
  check((await money()) === [r.total + r.points, 0, r.total + r.points, 0].join(), 'so does "try again"');
  // closing the app on the result screen and opening it somewhere else: collected on start
  r = await play(0);
  await page.evaluate(() => saveSession('start'));
  await page.reload({ waitUntil: 'load' });
  await new Promise(res => setTimeout(res, 300));
  check((await money()) === [r.total + r.points, 0, r.total + r.points, 0].join(), 'reopening the app on another screen collects a closed box too');
  await page.evaluate(() => { window.spoken = []; speechSynthesis.speak = u => { window.spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 300); }; speechSynthesis.cancel = () => {}; window.coinSound = () => window.coins++; });

  // leaving in the middle of the count stops it (the numbers are final when you come back)
  await clearFx();
  r = await play(0);
  await page.click('#coin-box');
  await new Promise(res => setTimeout(res, 1500));
  await page.evaluate(() => showStart());
  await new Promise(res => setTimeout(res, 900));
  check((await score()) === `נקודות בבוחן: ${r.points} · סה״כ: ${r.total + r.points}` && (await money()) === [r.total + r.points, 0, r.total + r.points, 0].join(), 'leaving during the count stops it at the final numbers');

  // a quiz with 0 points: no box, just the numbers
  r = await play(10);
  check(r.points === 0 && !(await shown('#coin-box')) && await shown('#summary-final-score'), 'a quiz with 0 points shows no box');

  // without a character: the party, but no character
  await page.evaluate(() => { shop.avatar = null; saveShop(); applyShop(); });
  await clearFx();
  await play(0);
  check(await canvas('fireworks') && (await page.$eval('#summary-avatar', e => e.textContent)) === '' && !(await sayOn()), 'without a character: fireworks, no character and nothing said');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testFire() {
  console.log('\n[fire] 🔥 days in a row: every day a quiz is finished adds one; from 10 days all the points are doubled');
  const page = await openPage();
  await page.evaluate(() => {
    speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 50); speechSynthesis.cancel = () => {}; window.coinSound = () => {};
    document.getElementById('words-input').value = Array.from({ length: 6 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n');
    renderWords();
  });
  // the day the app thinks it is: shift the clock by whole days
  const setDay = n => page.evaluate(n => { const R = window.__RealDate || (window.__RealDate = Date), off = n * 864e5;
    window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; }, n);
  const finishQuiz = () => page.evaluate(() => {
    showStart(); startFromInput();
    while (currentIndex < wordsData.length) { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container button')].find(b => b.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); }
    return { points: totalScore, badges: [...document.querySelectorAll('#bonus-container .fire-badge')].map(b => b.innerText) };
  });
  const fire = () => page.evaluate(() => { showStart(); return document.getElementById('menu-fire').textContent; });
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('englishquiz-daily-streak')));

  check((await fire()) === '🔥 0' && (await page.evaluate(() => { openShop(); const t = document.getElementById('shop-fire').textContent; showStart(); return t; })) === '🔥 × 0', 'a player who never played has 🔥 0 (main screen and shop)');
  await page.evaluate(() => { if (!shop.owned.includes('dog')) shop.owned.push('dog'); shop.avatar = 'dog'; saveShop(); applyShop(); });
  const gift = () => page.evaluate(() => ({ gift: document.getElementById('day-gift')?.innerText || '', gems: battleGems('dog'), coins: grandTotal + pendingCoins }));
  const grey = () => page.evaluate(() => { showStart(); const e = document.getElementById('menu-fire'); return e.classList.contains('not-today') && getComputedStyle(e).filter.includes('grayscale'); });
  check(await grey(), "before today's quiz the 🔥 counter is grey");
  const g0 = await gift();
  let r = await finishQuiz();
  check(!(await grey()), "after today's quiz it is bright (orange) again");
  let g1 = await gift();
  check(r.points === 6 && r.badges.length === 0 && (await fire()) === '🔥 1', `the first quiz of the day: 🔥 1, with no streak message (${r.badges.join(' | ')})`);
  check(g1.gift.includes('💎 +1') && g1.gift.includes('🪙 +1') && g1.gems === g0.gems + 1 && g1.coins >= g0.coins + 1, `🎁 the first quiz of the day: 💎 +1 to the character in use and 🪙 +1 (${g1.gift}; 💎 ${g0.gems} → ${g1.gems})`);
  r = await finishQuiz();
  const g2 = await gift();
  check(r.badges.length === 0 && (await fire()) === '🔥 1' && (await saved()).days === 1, 'another quiz the same day adds nothing');
  check(!g2.gift && g2.gems === g1.gems, 'the 🎁 comes only with the first quiz of the day');
  for (let d = 1; d <= 8; d++) { await setDay(d); r = await finishQuiz(); }
  const shopRow = () => page.evaluate(() => { openShop(); const o = { n: document.getElementById('shop-fire').textContent, info: document.getElementById('fire-info').textContent }; showStart(); return o; });
  let sr = await shopRow();
  check(sr.n === '🔥 × 9' && sr.info.includes('עוד 1 '), `the shop has a 🔥 row like the wands: 🔥 × 9, one more day to double points (${sr.info})`);
  check((await fire()) === '🔥 9' && r.points === 6 && r.badges.length === 0, `9 days in a row: 🔥 9, points not doubled yet, no streak message (${r.points}; ${r.badges.join(' | ')})`);
  await setDay(9); r = await finishQuiz();
  check((await fire()) === '🔥 10 ×2' && r.points === 12 && r.badges.some(b => b.includes('10 ימים ברצף! מעכשיו הנקודות')), `the 10th day: 🔥 10 ×2 and the quiz's points are doubled (6 → ${r.points}; ${r.badges.join(' | ')})`);
  await page.evaluate(() => openCoinBox()); await new Promise(res => setTimeout(res, 300));
  sr = await shopRow();
  check(sr.n === '🔥 × 10' && sr.info.includes('כפולות') && sr.info.includes('כפול!'), `from 10 days the shop row says the points are doubled and so is the shop box (${sr.info})`);
  // the shop's surprise box: everything in it is doubled
  await page.evaluate(() => { shop.boxes = 1; shop.ice = 3; saveShop(); Math.random = () => 0.3; });
  const t0 = await page.evaluate(() => grandTotal);
  await page.evaluate(() => openBox());
  check((await page.evaluate(() => grandTotal)) - t0 === 100, '🔥 the shop box coins are doubled (50 → 100)');
  await page.waitForSelector('#box-reveal', { timeout: 3000 }).catch(() => {});
  const fr = await page.evaluate(() => { const p = document.getElementById('box-reveal'); return p && { big: p.querySelector('.br-big').textContent, fire: (p.querySelector('.br-fire') || {}).textContent }; });
  check(fr && fr.big === '+100 מטבעות' && (fr.fire || '').includes('כפול'), `the box pop-up says it was doubled thanks to the days in a row (${fr && fr.big}, ${fr && fr.fire})`);
  await page.evaluate(() => document.getElementById('box-reveal')?.remove());
  const odds = await page.evaluate(() => { const out = { wand: 0, ice: 0, 50: 0, 100: 0, 200: 0 };
    for (let k = 0; k < 600; k++) { const r = k / 600; Math.random = () => r; shop.boxes = 1; const t = grandTotal, w = shop.wands || 0, i = shop.ice || 0; openBox();
      if ((shop.wands || 0) === w + 2) out.wand++; else if ((shop.ice || 0) === i + 2) out.ice++; else out[grandTotal - t] = (out[grandTotal - t] || 0) + 1; }
    shop.ice = 0; saveShop();   // (no ice left: the missed day below must break the 🔥 days)
    return out; });
  check(odds.wand === 0 && odds.ice === 120 && odds[50] === 0 && odds[100] === 240 && odds[200] === 240, `🔥 in a streak everything in the shop box is doubled: 20% 2 ice cubes, 40% 100, 40% 200, never 50, no wands (${JSON.stringify(odds)})`);
  // a missed day: back to 0 on the main screen, and the next quiz starts again from 1, points no longer doubled
  await setDay(11);
  check((await fire()) === '🔥 0', 'a day missed: back to 🔥 0');
  r = await finishQuiz();
  check((await fire()) === '🔥 1' && r.points === 6, `playing again starts from 🔥 1, no double points (${r.points})`);
  await page.reload({ waitUntil: 'load' });
  check((await saved()).days === 1, 'the days in a row are saved on the device');
  // a quiz with every answer wrong counts too (passing it is not needed)
  await page.evaluate(() => { daily = { last: yesterdayStr(), days: 3 }; localStorage.setItem(DAILY_KEY, JSON.stringify(daily));
    speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 50); speechSynthesis.cancel = () => {}; window.coinSound = () => {};
    document.getElementById('words-input').value = Array.from({ length: 6 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n'); renderWords();
    showStart(); startFromInput();
    while (currentIndex < wordsData.length) { const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container button')];
      bs.find(b => b.innerText !== c).click(); bs.find(b => b.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); } });
  check((await saved()).days === 4 && (await page.evaluate(() => correctFirstTryCount)) === 0, 'a quiz with every answer wrong still adds the day (🔥 3 → 4)');
  check((await page.evaluate(() => { showStart(); return document.getElementById('menu-fire').textContent; })) === '🔥 4', 'opening the app alone adds nothing (only a quiz does)');
  // on the home screen, from 1 day in a row: a message when today's quiz is not done yet (none when it is)
  const mark = await page.evaluate(() => {
    const st = () => { showDaily(); showHome(); const m = document.getElementById('home-fire-msg'); return m.hidden || !m.offsetParent ? '' : m.textContent; };
    const saved = daily, r = {};
    daily = { last: '2000-01-01', days: 0 }; r.none = st();
    daily = { last: yesterdayStr(), days: 1 }; r.one = st();
    daily = { last: yesterdayStr(), days: 6 }; r.notYet = st();
    daily = { last: dayStr(), days: 7 }; r.done = st();
    daily = saved; showDaily();
    return r;
  });
  check(mark.none === '' && mark.one.includes('יום אחד') && mark.notYet.includes('עוד לא עשיתם היום בוחן') && mark.notYet.includes('6') && mark.done === '', `the home screen says when today's quiz is not done yet, from 1 day in a row, and nothing once it is done (${JSON.stringify(mark)})`);
  // 📝 once a day, when no quiz was done yet: a pop-up; its button opens the first topic not passed, in the easiest level
  await page.evaluate(() => { daily = { last: yesterdayStr(), days: 5 }; localStorage.setItem(DAILY_KEY, JSON.stringify(daily)); localStorage.setItem('englishquiz-fire-ask', '2000-01-01');
    localStorage.setItem('englishquiz-learn-progress', JSON.stringify({ 1: Array.from({ length: 60 }, (_, i) => i), 2: [0, 1] })); localStorage.setItem('englishquiz-session', 'null'); });
  await page.reload({ waitUntil: 'load' });
  await page.waitForSelector('[data-dialog] [data-ok]', { timeout: 5000 }).catch(() => {});
  const ask = await page.evaluate(() => { const d = document.querySelector('[data-dialog]'); return d && { text: d.querySelector('[data-text]').textContent, ok: d.querySelector('[data-ok]').textContent }; });
  check(ask && ask.text.includes('5') && ask.text.includes('בוחן') && ask.ok.includes('לבוחן'), `the first time the app opens on a day with no quiz yet: a pop-up to do a quiz (${ask && ask.text})`);
  await page.click('[data-dialog] [data-ok]');
  await page.waitForFunction(() => stepQuiz && getComputedStyle(document.getElementById('game-screen')).display !== 'none', { timeout: 5000 }).catch(() => {});
  const q = await page.evaluate(() => stepQuiz && { level: stepQuiz.level, index: stepQuiz.index, cards: getComputedStyle(document.getElementById('learn-screen')).display !== 'none' });
  check(q && q.level === 2 && q.index === 2 && !q.cards, `its button goes straight to the quiz (no learning cards) of the first topic not passed yet in the easiest level that has one (level 1 all green: level 2, topic 3) (${JSON.stringify(q)})`);
  await page.reload({ waitUntil: 'load' }); await new Promise(res => setTimeout(res, 2200));
  check(!(await page.$('[data-dialog]')), 'it comes once a day');
  // from another page (the shop): the quiz opens on its own page, the shop does not stay on the screen
  await page.evaluate(() => { localStorage.setItem('englishquiz-fire-ask', '2000-01-01'); daily = { last: yesterdayStr(), days: 5 }; leaveToMenu(); openShop(); fireReminder(); });
  await page.waitForSelector('[data-dialog] [data-ok]', { timeout: 5000 }).catch(() => {});
  await page.click('[data-dialog] [data-ok]');
  await page.waitForFunction(() => getComputedStyle(document.getElementById('game-screen')).display !== 'none', { timeout: 5000 }).catch(() => {});
  const vis = await page.evaluate(() => [...document.querySelectorAll('body > div[id$="-screen"], #app > div[id$="-screen"], [id$="-screen"]')].filter(e => getComputedStyle(e).display !== 'none').map(e => e.id));
  check(vis.includes('game-screen') && !vis.includes('shop-screen') && !vis.includes('start-screen') && !vis.includes('learn-screen'), `the reminder from the shop: only the quiz is shown (${vis.join(', ')})`);
  await page.evaluate(() => { localStorage.setItem('englishquiz-fire-ask', '2000-01-01'); leaveToMenu(); showHouse(); battleOn = true; fireReminder(); battleOn = false; });
  check(await page.waitForSelector('[data-dialog] [data-ok]', { timeout: 3000 }).then(() => true, () => false), 'the reminder comes on any page (here: in a battle)');
  await page.click('[data-dialog] [data-cancel]');
  await page.evaluate(() => { leaveToMenu(); localStorage.setItem('englishquiz-fire-ask', dayStr()); });
  // ▶ the home screen's big button opens the same quiz
  await page.evaluate(() => { leaveToMenu(); showHome(); });
  await page.waitForFunction(() => document.getElementById('home-go-next').textContent, { timeout: 5000 }).catch(() => {});
  await page.click('#home-go');
  await page.waitForFunction(() => stepQuiz && getComputedStyle(document.getElementById('game-screen')).display !== 'none', { timeout: 5000 }).catch(() => {});
  check(await page.evaluate(() => !!stepQuiz && stepQuiz.level === 2 && stepQuiz.index === 2), 'the big home button goes straight to the same quiz');
  await page.evaluate(() => { leaveToMenu(); });
  await page.evaluate(() => { localStorage.setItem('englishquiz-fire-ask', '2000-01-01'); daily = { last: dayStr(), days: 6 }; localStorage.setItem(DAILY_KEY, JSON.stringify(daily)); localStorage.setItem('englishquiz-session', 'null'); });
  await page.reload({ waitUntil: 'load' }); await new Promise(res => setTimeout(res, 2200));
  check(!(await page.$('[data-dialog]')), 'not on a day a quiz was already done');
  // 🔔 the Android app with the phone's notifications off: once a week, a pop-up whose button opens the phone's settings
  const bell = await page.evaluate(async () => {
    const r = {}, box = () => document.querySelector('[data-dialog]'), wait = () => new Promise(res => setTimeout(res, 30)), close = k => box() && box().querySelector(k).click();
    let off = true, opened = 0; const old = window.EnglishQuizApp;
    window.EnglishQuizApp = { remindersOff: () => off, openReminderSettings: () => { opened++; } };
    const ask = async () => { openAsks(); await wait(); const t = box() ? box().querySelector('[data-text]').textContent : ''; return t; };
    localStorage.removeItem('englishquiz-notif-ask');
    off = false; r.on = await ask();
    off = true; daily = { last: '2000-01-01', days: 6 }; localStorage.setItem('englishquiz-fire-ask', dayStr()); r.lost = await ask();
    daily = { last: yesterdayStr(), days: 6 }; localStorage.setItem('englishquiz-fire-ask', '2000-01-01'); r.first = await ask();
    close('[data-cancel]'); await wait(); r.then = box() ? box().querySelector('[data-text]').textContent : ''; r.openedNo = opened; close('[data-cancel]'); await wait();
    r.again = await ask();
    localStorage.setItem('englishquiz-notif-ask', String(Date.now() - 8 * 864e5)); r.week = await ask();
    close('[data-ok]'); await wait(); r.opened = opened; r.left = !!box();
    window.EnglishQuizApp = { }; localStorage.removeItem('englishquiz-notif-ask'); r.oldApp = await ask();   // (an app version without it)
    window.EnglishQuizApp = old; return r;
  });
  check(bell.on === '' && bell.lost === '' && bell.oldApp === '', `no message about notifications when they are on, with no days in a row, or in an older app (${JSON.stringify(bell)})`);
  check(bell.first.includes('ההתראות כבויות') && bell.then.includes('6') && bell.openedNo === 0 && bell.again === '', 'notifications off: a message, then the usual pop-up of the day; not again the same week');
  check(bell.week.includes('ההתראות כבויות') && bell.opened === 1 && !bell.left, 'a week later it comes again; its button opens the phone settings');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testName() {
  console.log('\n[name] the child types their name once; the greeting and the praise use it');
  const page = await openPage();
  await page.evaluate(() => showHome());   // the name is on the home screen
  const btn = () => page.$eval('#player-name', b => ({ text: b.textContent, empty: b.classList.contains('empty'), r: b.getBoundingClientRect().toJSON() }));
  let b = await btn();
  check(b.empty && b.text.includes('איך קוראים לך') && b.r.width > 0 && b.r.right <= 360, `no name yet: the home screen asks for it ("${b.text}")`);
  await page.click('#player-name');
  await page.waitForSelector('#name-dialog input', { timeout: 3000 });
  check(await page.evaluate(() => document.activeElement === document.querySelector('#name-dialog input')), 'tapping it opens a box with the cursor in the name field');
  check(await page.$eval('#name-dialog input', i => i.maxLength) === 16, 'a name is at most 16 letters');
  await page.type('#name-dialog input', '  נועה  ');
  await page.click('#name-dialog [type=submit]');
  b = await btn();
  check(!(await page.$('#name-dialog')) && !b.empty && b.text === '👋 שלום, נועה!', `saved: the greeting says "${b.text}"`);
  await page.reload({ waitUntil: 'load' });
  b = await btn();
  check(b.text === '👋 שלום, נועה!' && (await page.evaluate(() => localStorage.getItem('englishquiz-player-name'))) === 'נועה', 'the name is still there after a reload (saved on the device)');
  // the praise uses it: the quiz result, the end of a learning part, the level pop-up
  const title = await page.evaluate(() => {
    document.getElementById('words-input').value = Array.from({ length: 4 }, (_, i) => `word${i + 1}\tמילה${i + 1}`).join('\n');
    renderWords(); startFromInput();
    while (currentIndex < wordsData.length) { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container button')].find(x => x.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); }
    return document.getElementById('summary-title').textContent;
  });
  check(title === 'וואו נועה! אתם פשוט אלופים!', `the quiz result says "${title}"`);
  await page.evaluate(() => { showStart(); showLevelBonus(3); });
  const lbTitle = await page.$eval('#level-bonus .lb-title', e => e.textContent);
  check(lbTitle === 'נועה, כל הנושאים ברמה 3 ירוקים!', `the level pop-up says "${lbTitle}"`);
  await page.evaluate(() => document.getElementById('level-bonus').remove());
  // the back button closes the box without saving; a name can be changed, and removed
  await page.click('#player-name');
  await page.waitForSelector('#name-dialog input', { timeout: 3000 });
  check((await page.$eval('#name-dialog input', i => i.value)) === 'נועה', 'opening it again shows the name to change');
  await page.evaluate(() => { document.querySelector('#name-dialog input').value = 'דני'; history.back(); });
  await page.waitForFunction(() => !document.getElementById('name-dialog'), { timeout: 3000 });
  check((await btn()).text === '👋 שלום, נועה!', 'the phone back button closes it without saving');
  await page.click('#player-name');
  await page.waitForSelector('#name-dialog input', { timeout: 3000 });
  await page.evaluate(() => { document.querySelector('#name-dialog input').value = ''; document.querySelector('#name-dialog [type=submit]').click(); });
  b = await btn();
  check(b.empty && (await page.evaluate(() => localStorage.getItem('englishquiz-player-name'))) === null && (await page.evaluate(() => praise('כל הכבוד'))) === 'כל הכבוד!', 'an empty name removes it (back to asking, praise without a name)');
  // only Hebrew or English letters, numbers (and spaces): anything else is not saved, and the box says so
  await page.click('#player-name');
  await page.waitForSelector('#name-dialog input', { timeout: 3000 });
  for (const bad of ['נועה😽', 'dan#', 'רון!', 'a.b', 'שיר_']) {
    await page.$eval('#name-dialog input', i => { i.value = ''; });
    await page.type('#name-dialog input', bad);
    const live = await page.$eval('#name-dialog [data-taken]', e => e.textContent);
    await page.click('#name-dialog [type=submit]');
    await new Promise(r => setTimeout(r, 200));
    const st = await page.evaluate(() => ({ open: !!document.getElementById('name-dialog'), msg: document.querySelector('#name-dialog [data-taken]')?.textContent, name: playerName }));
    check(live.includes('רק אותיות') && st.open && st.msg.includes('רק אותיות בעברית או באנגלית') && st.name === '', `"${bad}" is not allowed: the box says so while typing and stays open, nothing saved`);
  }
  await page.$eval('#name-dialog input', i => { i.value = ''; });
  await page.type('#name-dialog input', 'Noa כהן');
  check((await page.$eval('#name-dialog [data-taken]', e => e.textContent)) === '', 'fixing it clears the message');
  check(await page.evaluate(() => NAME_OK.test('dan1') && NAME_OK.test('נועה 10') && NAME_OK.test('007')), 'numbers are allowed in a name');
  await page.click('#name-dialog [type=submit]');
  b = await btn();
  check(!(await page.$('#name-dialog')) && b.text === '👋 שלום, Noa כהן!', `Hebrew and English letters with a space are fine ("${b.text}")`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
  // the very first time the app is opened it suggests picking a name; it can be skipped, and isn't asked again
  const firstCtx = await browser.createBrowserContext(), first = await newTestPage(firstCtx, true);   // nothing saved at all
  await first.goto(url, { waitUntil: "load" });
  await first.waitForSelector('#name-dialog [data-first]', { timeout: 5000 }).catch(() => {});
  check(!!(await first.$('#name-dialog [data-first]')) && (await first.$eval('#name-dialog [data-first]', e => e.textContent)).includes('10 השחקנים המובילים'), 'first time the app is opened: a box suggests picking a name (for the top 10 list)');
  await first.click('#name-dialog [data-cancel]');
  await first.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 2000));
  check(!(await first.$('#name-dialog')), 'skipped: it is not asked again on the next opening');
  await first.close(); await firstCtx.close();
  // a player who already used the app (no name yet) is not asked by itself
  const old = await openPage();
  await new Promise(r => setTimeout(r, 2000));
  check(!(await old.$('#name-dialog')), 'someone who already used the app is not asked by itself');
  await old.close();
}

// 🏆 The top 10 players: a trophy button under the cart opens their page (the cloud is a stand-in: tests never reach Firebase)
async function testHistory() {
  console.log('\n[history] the 📅 square: what was done in the last week - quizzes with the words right / wrong, games');
  const page = await openPage();
  const shown = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  await page.evaluate(() => showHome());
  const [du, hi] = await Promise.all(['friends-btn', 'home-history'].map(id => page.$eval('#' + id, b => b.getBoundingClientRect().toJSON())));
  check(Math.abs(du.top - hi.top) < 2 && hi.width > 44 && Math.abs(du.width - hi.width) < 1 && hi.right <= 360, 'the home screen: a 📅 button in the row of the 👫 one, the same size');
  const gr = await page.$eval('#home-grid', g => { const r = g.getBoundingClientRect(), p = g.parentElement.getBoundingClientRect(); return { over: g.scrollWidth - g.clientWidth, l: r.left - p.left, r: p.right - r.right }; });
  check(gr.over <= 0 && Math.abs(gr.l - gr.r) < 2, `the squares are in the middle, not wider than the screen (${JSON.stringify(gr)})`);
  await page.click('#home-history');
  check((await shown('history-screen')) && !(await shown('home-screen')) && (await page.$eval('#history-body', e => e.textContent)).includes('עוד אין'), 'nothing yet: the page says so');
  await page.click('#history-back');
  check((await shown('home-screen')) && !(await shown('history-screen')), 'the back button goes back home');
  // a quiz with one word wrong, a game, and an old entry (10 days ago) that is not shown
  await page.evaluate(() => {
    stepQuiz = null; mode = 'random';
    wordsData = [{ word: 'cat', correct: 'חתול' }, { word: 'dog', correct: 'כלב' }, { word: 'sun', correct: 'שמש' }];
    missed = [wordsData[1]]; correctFirstTryCount = 2;
    showSummary();
    histAdd({ k: 'game', name: 'זיכרון', pic: '🃏', pts: 6, ok: true, text: 'כל הכבוד' });
    histLog.unshift({ t: Date.now() - 10 * 864e5, k: 'game', name: 'ישן מאוד', pic: '🕰️', pts: 1, ok: false, text: '' });
    showHome();
  });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('englishquiz-history')).map(x => x.k).join());
  check(saved === 'quiz,game', `the history is saved (${saved})`);
  await page.click('#home-history');
  const h = await page.evaluate(() => ({ sum: document.getElementById('history-sum').textContent, day: document.querySelector('.hi-day').textContent,
    ok: [...document.querySelectorAll('.hi-quiz .hi-w.ok')].map(e => e.textContent).join(), no: [...document.querySelectorAll('.hi-quiz .hi-w.no')].map(e => e.textContent).join(),
    game: document.querySelector('.hi-game')?.textContent || '', all: document.getElementById('history-body').textContent,
    qc: document.querySelector('.hi-quiz .hi-coins')?.textContent || '', week: document.getElementById('history-coins').textContent,
    want: (() => { const q = histLog.find(x => x.k === 'quiz'); return q.coins; })() }));
  check(h.day === 'היום' && h.sum.includes('2 מתוך 3') && h.sum.includes('67%'), `a week summary on top, then today (${h.sum})`);
  check(h.ok.includes('cat – חתול') && h.ok.includes('sun') && h.no === 'dog – כלב', `the quiz shows the words right and wrong (${h.ok} / ${h.no})`);
  check(h.game.includes('זיכרון') && h.game.includes('🪙 +6 מטבעות') && h.game.includes('מצוין'), `the game shows its coins and result (${h.game})`);
  check(!h.all.includes('ישן מאוד'), 'older than a week: not shown');
  check(h.want > 0 && h.qc.includes(`🪙 +${h.want}`) && h.week.includes(`🪙 +${h.want + 6}`), `every line shows its coins, and the week's coins on top (${h.qc} / ${h.week})`);
  // 🔁 a quiz on the words that were answered wrong
  check((await page.$eval('#history-quiz', b => b.textContent)).includes('(1)'), 'a button for a quiz on the words answered wrong (1)');
  await page.click('#history-quiz');
  const rq = await page.evaluate(() => ({ words: wordsData.map(w => w.word + '=' + w.correct + ':' + w.dynamics.length).join(), game: getComputedStyle(document.getElementById('game-screen')).display !== 'none', hist: getComputedStyle(document.getElementById('history-screen')).display !== 'none' }));
  check(rq.words === 'dog=כלב:3' && rq.game && !rq.hist, `it starts a quiz with just those words (${rq.words})`);
  await page.evaluate(() => { boxExtra = { n: 0, at: 1, wand: false }; missed = []; correctFirstTryCount = 1; showSummary(); });   // the next good quiz would be the lucky one
  const nb = await page.evaluate(() => ({ pending: pendingCoins, score: totalScore, wands: summaryWands, n: boxExtra.n }));
  check(nb.pending === nb.score && !nb.wands && nb.n === 0, `its box has just its points: no surprise, and it does not count (${nb.pending}/${nb.score}, ${nb.n})`);
  const last = await page.evaluate(() => histLog[histLog.length - 1]);
  check(last.k === 'quiz' && last.name.includes('המילים שטעיתי') && last.right === 1, `its history line says it was the wrong words quiz (${last.name})`);
  // 🎁 all the missed words right: +20 coins, with 5 words or more, once a day; after any quiz (a photo's too) and in the history
  const mb = await page.evaluate(() => {
    const KEY = 'englishquiz-missed-bonus', out = {}, W = n => parseWords(['cat\tחתול', 'dog\tכלב', 'sun\tשמש', 'tree\tעץ', 'book\tספר', 'milk\tחלב', 'door\tדלת'].slice(0, n).join('\n')).words;
    const end = right => { boxExtra = { n: 0, at: 99, wand: false }; missed = []; correctFirstTryCount = right; totalScore = 0; showSummary(); const r = pendingCoins + (document.getElementById('missed-bonus') ? 'b' : ''); collectCoins(); return r; };
    // after a quiz: practise n words
    const after = (n, right, noCoins = false) => { histRetry = null; beginGame(W(7), noCoins); missed = fullWords.slice(0, n); practiceMissed(); return end(right); };
    const hist = (n, right) => { const w = W(n); histRetry = w; beginGame(w); return end(right); };
    localStorage.removeItem(KEY);
    out.plain = (histRetry = null, beginGame(W(7)), end(7));
    out.few = after(4, 4); out.wrong = after(5, 4); out.edited = after(5, 5, true); out.first = after(5, 5); out.again = after(5, 5); out.histSame = hist(6, 6);
    localStorage.setItem(KEY, '2020-01-01'); out.hist = hist(6, 6);
    // the buttons say so, only while it can be won
    const btn = n => { histRetry = null; beginGame(W(7)); missed = fullWords.slice(0, n); currentIndex = 7; showSummary(); const t = document.getElementById('practice-missed-btn').textContent; collectCoins(); return t.includes('+20'); };
    out.btnDone = btn(5); localStorage.removeItem(KEY); out.btn = btn(5); out.btnFew = btn(4);
    // the history's quiz is still that after the app was reopened
    const w = W(5); histRetry = w; beginGame(w); saveSession('game'); out.saved = JSON.parse(localStorage.getItem('englishquiz-session')).retry; histRetry = null;
    return out;
  });
  check(mb.plain === '0' && mb.few === '0' && mb.wrong === '0' && mb.edited === '0' && mb.first === '20b' && mb.again === '0' && mb.histSame === '0' && mb.hist === '20b',
    `🎁 all the missed words right: +20, from 5 words, once a day, after a quiz or in the history; not for a list changed by hand (${JSON.stringify(mb)})`);
  check(mb.btn && !mb.btnDone && !mb.btnFew && mb.saved === true, '🎁 the button shows +20 only while it can be won; the history quiz is remembered when reopened');
  await page.evaluate(() => { showHome(); showHistory(); });
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('history-screen').style.display === 'flex', { timeout: 5000 }).catch(() => {});
  check(await shown('history-screen'), 'after a reload it stays on the history page');
  await page.close();
}
async function testTop() {
  console.log('\n[top] the 🏆 button opens a page with the 10 players with the most points');
  const page = await openPage();
  const shown = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  await page.evaluate(() => { shop.owned.push('dog'); shop.avatar = 'dog'; applyShop(); });   // a character in the corner
  await new Promise(r => setTimeout(r, 500));   // the screen comes in with a short animation (it scales the buttons)
  await page.evaluate(() => showHome());
  const r = await page.$eval('#top-btn', b => b.getBoundingClientRect().toJSON());
  check(r.width > 44 && (await page.$eval('#top-btn', b => b.textContent)).includes('המובילים'), 'the home screen has a 🏆 button');
  // no cloud (no network): it says so
  await page.click('#top-btn');
  check((await shown('top-screen')) && !(await shown('home-screen')) && !(await page.$('[data-dialog]')), 'it opens a page of its own (not a pop-up), instead of the home screen');
  await page.waitForFunction(() => document.getElementById('top-msg')?.textContent.includes('אין חיבור'), { timeout: 3000 });
  check(true, 'without a network it says there is no connection');
  await page.click('#top-back');
  check((await shown('home-screen')) && !(await shown('top-screen')), 'the back button on the page goes back to the home screen');
  // with the cloud: 10 players, medals for the first 3, this player marked
  await page.evaluate(() => {
    setPlayerName('test');
    window.cloud = { sync() {}, claim: async () => 'ok', top: async () => Array.from({ length: 10 }, (_, i) => ({ name: i === 3 ? 'test' : `test${i + 1}`, points: 1000 - i * 50, topics: 20 - i })) };
  });
  await page.click('#top-btn');
  await page.waitForSelector('#top-screen .top-list', { timeout: 3000 });
  const rows = await page.$$eval('#top-screen .top-list li', ls => ls.map(l => ({ text: l.textContent, me: l.classList.contains('me') })));
  check(rows.length === 10, `it lists 10 players (${rows.length})`);
  check(rows[0].text.includes('🥇') && rows[0].text.includes('test1') && rows[0].text.includes('1000') && rows[2].text.includes('🥉') && rows[9].text.includes('10.'), 'in order: 🥇🥈🥉, then numbers, with the points');
  check(rows[0].text.includes('✅ 20') && rows[9].text.includes('✅ 11'), 'each line shows how many topics the player finished');
  check(await page.$eval('#menu-topics', e => e.textContent) === '', 'no green topics yet: the main screen shows no ✅ count');
  check(await page.evaluate(() => { const keep = learnProgress; learnProgress = { 1: [0, 2, 5], 3: 4 }; const n = topicsDone(); learnProgress = keep; return n; }) === 7, 'the count of finished topics adds up all the levels (old saves too)');
  check(rows[3].me && rows.filter(x => x.me).length === 1, "this player's own line is marked");
  check(await page.$eval('#top-tab-earned', b => b.getAttribute('aria-selected')) === 'true' && await page.$eval('#top-tab-topics', b => b.getAttribute('aria-selected')) === 'false', 'it opens on the points tab');
  check(await page.$eval('#top-screen .top-list li .t-pts', e => e.classList.contains('t-by')), 'on the points tab the points are the big number');
  // the categories tab: asks the cloud for the list by finished topics
  await page.evaluate(() => {
    window.cloud.top = async by => by === 'topics' ? [{ name: 'test2', points: 40, topics: 30, purple: 5, avatar: SHOP_AVATARS[0].id }, { name: 'test', points: 900, topics: 12, avatar: 'capybara' }] : [];
  });
  await page.click('#top-tab-topics');
  await page.waitForFunction(() => document.querySelectorAll('#top-screen .top-list li').length === 2, { timeout: 3000 });
  const trows = await page.$$eval('#top-screen .top-list li', ls => ls.map(l => ({ text: l.textContent, me: l.classList.contains('me'), big: l.querySelector('.t-by').textContent, av: l.querySelector('.t-av').textContent, img: !!l.querySelector('.t-av img') })));
  check(await page.$eval('#top-tab-topics', b => b.getAttribute('aria-selected')) === 'true' && trows[0].text.includes('test2') && trows[0].big === '✅ 30 💜 5' && trows[1].big === '✅ 12' && trows[1].me, `the categories tab lists the players by finished topics, with the purple ones when there are any (${trows.map(t => t.big).join(' / ')})`);
  check(trows.every(t => !t.text.includes('⭐')) && !(await page.$('#top-screen .top-list .t-pts')), `the categories tab shows no points (${trows.map(t => t.text).join(' / ')})`);
  check(trows[0].av === (await page.evaluate(() => SHOP_AVATARS[0].pic)) && trows[1].img, `each line shows the player's character (${trows[0].av}, a drawn one as a picture)`);
  check(rows.every(x => !x.text.includes('💜')), 'no purple topics: no 💜 on the line');
  await page.evaluate(() => {
    window.cloud.top = async () => Array.from({ length: 10 }, (_, i) => ({ name: i === 3 ? 'test' : i === 5 ? 'test8 long long name' : i === 6 ? 'Maximilian Alexander' : `test${i + 1}`, points: 100000 - i * 50, topics: 20 - i }));
  });
  await page.click('#top-tab-earned');
  await page.waitForFunction(() => document.querySelectorAll('#top-screen .top-list li').length === 10, { timeout: 3000 });
  check(true, 'back on the points tab, the points list again');
  // long names: a smaller font, so the whole name shows
  const fit = await page.$$eval('#top-screen .top-list .t-name', ns => ns.map(n => ({ t: n.textContent, all: n.scrollWidth <= n.clientWidth + 1 && n.scrollHeight <= n.clientHeight + 1, small: !!n.style.fontSize, two: n.style.whiteSpace === 'normal' })));
  check(fit.filter(x => x.t.length > 15).every(x => x.all && x.small) && fit.filter(x => x.t.length < 8).every(x => !x.small), `long names get a smaller font and show whole; short ones stay as they are (${fit.filter(x => x.t.length > 15).map(x => x.t + (x.two ? ' (2 lines)' : '')).join(', ')})`);
  // a 16-letter name (the longest a new name can be) fits on one line
  await page.evaluate(() => { window.cloud.top = async () => [{ name: 'test8 long name1', points: 12000, topics: 30 }, { name: 'Maximilian Smith', points: 9999, topics: 25 }]; });
  await page.click('#top-tab-topics'); await page.click('#top-tab-earned');
  await page.waitForFunction(() => document.querySelectorAll('#top-screen .top-list li').length === 2, { timeout: 3000 });
  const fit16 = await page.$$eval('#top-screen .top-list .t-name', ns => ns.map(n => n.scrollWidth <= n.clientWidth + 1 && n.scrollHeight <= n.clientHeight + 1 && !!n.style.fontSize));
  check(fit16.every(Boolean), 'a 16-letter name (the longest a new name can be) shows whole, in a smaller font');
  // the page is kept when the app is opened again
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('top-screen')).display !== 'none', { timeout: 3000 });
  check(!(await shown('home-screen')), 'closing and opening the app comes back to this page');
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => getComputedStyle(document.getElementById('home-screen')).display !== 'none', { timeout: 3000 });
  check(!(await shown('top-screen')), 'the phone back button goes back to the home screen');
  await page.evaluate(() => { window.cloud = { sync() {}, claim: async () => 'ok', top: async () => [] }; });
  await page.click('#top-btn');
  await page.waitForFunction(() => document.getElementById('top-msg')?.textContent.includes('עדיין אין'), { timeout: 3000 });
  check(true, 'an empty list says there are no players yet');
  // everyone / my friends: the same two tabs, on me and my friends
  check(await page.$eval('#top-scope-all', b => b.getAttribute('aria-checked')) === 'true', 'it opens on everyone');
  await page.click('#top-scope-friends');
  await page.waitForFunction(() => document.getElementById('top-msg')?.textContent.includes('עדיין אין חברים'), { timeout: 3000 });
  check(await page.$eval('#top-scope-friends', b => b.getAttribute('aria-checked')) === 'true', 'my friends, with no friends yet: it says to add some with 👫');
  await page.evaluate(() => {
    setPlayerName('test'); friends = ['test2', 'test12']; saveFriends();
    window.asked = null;
    window.cloud = { sync() {}, claim: async () => 'ok', top: async () => [],
      friends: async names => { asked = names; return [{ name: 'test2', points: 50, topics: 30 }, { name: 'test12', points: 900, topics: 2, avatar: 'dog' }, { name: 'test', points: 300, topics: 9 }]; } };
  });
  await page.click('#top-scope-friends');
  await page.waitForSelector('#top-screen .top-list li', { timeout: 3000 });
  let fr = await page.$$eval('#top-screen .top-list li', ls => ls.map(l => ({ name: l.querySelector('.t-name').textContent, me: l.classList.contains('me'), big: l.querySelector('.t-by').textContent })));
  check(JSON.stringify(await page.evaluate(() => asked)) === '["test2","test12","test"]' && fr.map(x => x.name).join() === 'test12,test,test2' && fr[1].me && fr[0].big === '⭐ 900',
    `my friends by points: my friends and me, in order, me marked (${fr.map(x => x.name + ' ' + x.big).join(' / ')})`);
  check((await page.$eval('#top-title', e => e.textContent)).includes('החברים שלי'), 'the title says it is me and my friends');
  await page.click('#top-tab-topics');
  await page.waitForFunction(() => document.querySelector('#top-screen .top-list li .t-name')?.textContent === 'test2', { timeout: 3000 });
  fr = await page.$$eval('#top-screen .top-list li', ls => ls.map(l => l.querySelector('.t-name').textContent + ' ' + l.querySelector('.t-by').textContent));
  check(!(await page.$('#top-screen .top-list .t-pts')), 'the topics tab of my friends shows no points either');
  check(fr.join() === 'test2 ✅ 30,test ✅ 9,test12 ✅ 2' && await page.$eval('#top-scope-friends', b => b.getAttribute('aria-checked')) === 'true', `the topics tab keeps my friends, by topics (${fr.join(' / ')})`);
  await page.click('#top-scope-all');
  await page.waitForFunction(() => document.getElementById('top-msg')?.textContent.includes('עדיין אין'), { timeout: 3000 });
  check(await page.$eval('#top-tab-topics', b => b.getAttribute('aria-selected')) === 'true' && (await page.$eval('#top-title', e => e.textContent)).includes('10 השחקנים'), 'back to everyone keeps the topics tab');
  const [frB, allB] = await Promise.all(['#top-scope-friends', '#top-scope-all'].map(id => page.$eval(id, b => b.getBoundingClientRect().toJSON())));
  check(allB.left > frB.left, 'everyone comes first (on the right), then my friends');
  await page.click('#top-back');
  await page.click('#top-btn');
  await page.waitForFunction(() => document.getElementById('top-msg')?.textContent.includes('עדיין אין'), { timeout: 3000 });
  check(await page.$eval('#top-scope-all', b => b.getAttribute('aria-checked')) === 'true', 'with friends too, the 🏆 page opens on everyone');
  await page.evaluate(() => { localStorage.setItem('englishquiz-learn-progress', JSON.stringify({ 1: [0, 1, 2], 2: [4] })); });
  await page.reload({ waitUntil: 'load' });
  check(await page.$eval('#menu-topics', e => e.textContent) === '✅ 4', 'the main screen shows how many topics are green in all the levels (✅ 4)');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 📖 / 📝 The random-words and picture tabs: two buttons instead of "start game": learn the list's words, or the quiz
async function testListLearn() {
  console.log('\n[listlearn] random words and picture: a learn button and a quiz button');
  const page = await openPage();
  const shown = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  for (const m of ['random', 'picture']) {
    await page.evaluate(m => setMode(m), m);
    const b = await page.evaluate(() => {
      const l = document.getElementById('learn-list-btn'), q = document.getElementById('start-btn');
      return { learn: l.textContent, quiz: q.textContent, lv: getComputedStyle(l).display !== 'none' && l.getBoundingClientRect().width > 0, qv: getComputedStyle(q).display !== 'none' && q.getBoundingClientRect().width > 0,
        same: Math.abs(l.getBoundingClientRect().top - q.getBoundingClientRect().top) < 2, old: document.body.textContent.includes('התחל משחק') };
    });
    check(b.lv && b.qv && b.learn.includes('לימוד') && b.quiz.includes('בוחן') && b.same && !b.old, `${m}: "📖 לימוד" and "📝 בוחן" side by side, no "start game"`);
  }
  await page.evaluate(() => setMode('category'));
  check(!(await page.$eval('#learn-list-btn', e => e.getBoundingClientRect().width > 0)) && !(await page.$eval('#start-btn', e => e.getBoundingClientRect().width > 0)), 'the learning-path tab has neither (it has its own learn and quiz per topic)');
  await page.evaluate(() => { setMode('random'); document.getElementById('words-input').value = 'apple\tתפוח\ndog\tכלב\ncat\tחתול\nsun\tשמש'; renderWords(); });
  // 📖 learn: the list's words as cards
  await page.click('#learn-list-btn');
  check((await shown('learn-screen')) && !(await shown('start-screen')), 'the learn button opens the word cards');
  const card = () => page.evaluate(() => ({ title: document.getElementById('learn-title').textContent, word: document.getElementById('learn-word').textContent, he: document.getElementById('learn-meaning').textContent, count: document.getElementById('learn-count').textContent, back: document.getElementById('learn-back').textContent }));
  let c = await card();
  check(c.word === 'apple' && c.he === 'תפוח' && c.count === '1/4' && c.title.includes('המילים שלי') && c.back.includes('חזרה') && !c.back.includes('מסלול'), `the first card: apple = תפוח, 1/4, "back" (not "path") (${JSON.stringify(c)})`);
  await page.click('#learn-next');
  c = await card();
  check(c.word === 'dog' && c.count === '2/4', 'next: dog, 2/4');
  // reopening the app comes back to the same card
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('learn-screen')).display !== 'none', { timeout: 3000 });
  c = await card();
  check(c.word === 'dog' && c.count === '2/4', `closing and opening the app comes back to the same card (${c.word} ${c.count})`);
  await page.click('#learn-next'); await page.click('#learn-next'); await page.click('#learn-next');
  check(await shown('learn-done-screen'), 'after the last card: the "well done" screen');
  const done = await page.evaluate(() => ({ text: document.getElementById('learn-done-text').textContent, back: document.getElementById('learn-done-back').textContent }));
  check(done.text.includes('4') && !done.back.includes('מסלול'), `it says the 4 words were learned, and its back button says "back" (${JSON.stringify(done)})`);
  // 📝 its quiz: the same 4 words
  await page.click('#learn-quiz-btn');
  await new Promise(r => setTimeout(r, 400));
  const q = await page.$eval('#question-word', e => e.innerText.trim());
  check((await shown('game-screen')) && ['apple', 'dog', 'cat', 'sun'].includes(q) && (await page.evaluate(() => wordsData.length)) === 4 && (await page.evaluate(() => stepQuiz)) === null, `then the quiz on the same 4 words ("${q}")`);
  await page.evaluate(() => showStart());
  // 📝 the quiz button: straight to the quiz
  await page.click('#start-btn');
  await new Promise(r => setTimeout(r, 400));
  check((await shown('game-screen')) && (await page.evaluate(() => wordsData.length)) === 4, 'the quiz button goes straight to the quiz');
  await page.evaluate(() => showStart());
  // a list that cannot be played (a word without its meaning): learning shows the same error as the quiz
  await page.evaluate(() => { document.getElementById('words-input').value = 'apple\tתפוח\ndog'; renderWords(); });
  await page.click('#learn-list-btn');
  check((await shown('start-screen')) && (await page.$eval('#start-error', e => e.textContent)).length > 0, 'a list that cannot be played: learning stays and shows the error');
  // the learning path still says "path"
  await page.evaluate(() => startLearning(1, 0));
  await page.waitForFunction(() => getComputedStyle(document.getElementById('learn-screen')).display !== 'none', { timeout: 5000 });
  check((await card()).back.includes('מסלול'), 'a learning-path topic still goes back to the path');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🎮 Games: a button under the shop opens a page with 4 games on the chosen level's words; each pays ⭐ at its end
// ✏️ 20% or more of the photo list's words changed by hand: no coins for its quiz and games
async function testEdited() {
  console.log('\n[edited] a photo list with words changed by hand gives no coins');
  const page = await openPage();
  const ten = [['apple', 'תפוח'], ['dog', 'כלב'], ['cat', 'חתול'], ['sun', 'שמש'], ['book', 'ספר'], ['tree', 'עץ'], ['milk', 'חלב'], ['door', 'דלת'], ['fish', 'דג'], ['moon', 'ירח']];
  const fill = () => page.evaluate(t => { setMode('picture'); showStart(); localStorage.removeItem('englishquiz-photo-edits'); document.getElementById('words-input').value = t; renderWords(); saveRows(); }, ten.map(x => x.join('\t')).join('\n'));
  // types into a word's cell, as a player does
  const type = async (en, col, text) => {
    const h = await page.evaluateHandle((en, col) => [...document.querySelectorAll('#words-table tbody tr')].map(tr => tr.querySelectorAll('input')).find(i => i[0].value === en)[col], en, col);
    await h.click({ clickCount: 3 }); await page.keyboard.press('Backspace');
    if (text) await page.keyboard.type(text);
  };
  const edited = () => page.evaluate(() => photoEdited());
  const hint = () => page.$eval('#words-hint', e => e.textContent.includes('אין מטבעות'));
  await fill();
  check(!(await edited()) && !(await hint()), 'the words as read: coins as always');
  await type('apple', 1, 'בננה');
  check(!(await edited()), 'one word of 10 changed: still coins');
  await type('dog', 1, 'חתלתול');
  check(await edited() && await hint(), '2 of 10 (20%): no coins, and the page says so');
  await page.reload({ waitUntil: 'load' });
  check(await edited(), '...also after a reload');
  await page.evaluate(() => { setMode('picture'); showStart(); });
  await type('dog', 1, 'כלב');
  check(!(await edited()) && !(await hint()), 'changed back to what was read: coins again');
  await type('dog', 0, 'frog');
  check(await edited(), 'changing the English word counts too');
  // the quiz
  const quiz = () => page.evaluate(async () => {
    const t0 = grandTotal; pendingCoins = 0;
    daily = { last: dayStr(), days: 1 };   // (today's gift was given already)
    startFromInput(); saveSession('game');
    const flag = quizNoCoins; correctFirstTryCount = wordsData.length; totalScore = wordsData.length; showSummary();
    return { flag, pend: pendingCoins, got: grandTotal - t0, note: !!document.getElementById('no-coins'), box: document.getElementById('coin-box').style.display !== 'none', saved: JSON.parse(localStorage.getItem('englishquiz-session')).noCoins };
  });
  let q = await quiz();
  check(q.flag && q.pend === 0 && q.got === 0 && q.note && !q.box && q.saved === true, `the quiz on it: no coins, no box, and it says why (${JSON.stringify(q)})`);
  // a game
  const game = () => page.evaluate(async () => {
    const g0 = goodGames, t0 = grandTotal, g = { id: 'x', name: 'x', pic: 'x', min: 1, ok: () => true, run() {} };
    gameSrc = 'picture'; openGames();
    const note = document.getElementById('games-src-note').textContent;
    await startGame(g); gameOver(gameToken, g, 6, 'text');
    return { got: grandTotal - t0, good: goodGames - g0, note: note.includes('אין מטבעות'), end: document.querySelector('.game-end').textContent.includes('אין מטבעות') };
  });
  let g = await game();
  check(g.got === 0 && g.good === 0 && g.note && g.end, `a game on it: no coins (${JSON.stringify(g)})`);
  const lvl = await page.evaluate(async () => { const t0 = grandTotal, g = { id: 'x', name: 'x', pic: 'x', min: 1, ok: () => true, run() {} }; gameSrc = 'level'; await startGame(g); gameOver(gameToken, g, 3, 'text'); return grandTotal - t0; });
  check(lvl === 3, `a game on the levels' words gives coins as always (${lvl})`);
  // added / deleted rows, and the app's own suggestions
  await fill();
  q = await quiz();
  check(!q.flag && q.pend >= 10 && !q.note && q.saved === undefined, `an unchanged list: the quiz gives its coins (${q.pend})`);
  g = await game();
  check(g.got === 6 && !g.note && !g.end, `...and the game too (${g.got})`);
  await page.evaluate(() => { setMode('picture'); showStart(); for (const en of ['cat', 'sun', 'book']) { rows.splice(rows.findIndex(r => r.en === en), 1); saveRows(); } drawWords(); });
  check(!(await edited()), 'deleting words is not a change');
  await page.evaluate(() => { for (const [en, he] of [['aa', 'אא'], ['bb', 'בב']]) { addWordRow(); const r = rows[rows.length - 1]; r.en = en; r.he = he; saveRows(); } });
  check(await edited(), 'words added by hand count (2 of 9)');
  await fill();
  await page.evaluate(() => { for (const r of rows.slice(0, 5)) appChange(r, () => { r.he += 'ים'; }); saveRows(); });
  check(!(await edited()), 'meanings chosen from the app\'s suggestions (▾ ⚠️) do not count');
  await page.evaluate(() => { document.getElementById('words-input').value = 'aa\nbb\ncc\tגג\ndd\tדד\nee\tהה'; renderWords(); saveRows(); for (const r of rows.slice(0, 2)) r.he = 'מילה'; saveRows(); });
  check(!(await edited()), 'filling in a meaning the photo did not give does not count');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

async function testGames() {
  console.log('\n[games] the 🎮 button: memory, spelling, listening, true or false');
  const page = await openPage();
  const shown = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const money = () => page.evaluate(() => [grandTotal, earnedTotal]);
  await wait(500);   // the screen comes in with a short animation (it scales the buttons)
  await page.evaluate(() => showHome());
  const r = await page.$eval('#games-btn', b => b.getBoundingClientRect().toJSON());
  check(r.width > 60 && (await page.$eval('#games-btn', b => b.textContent)).includes('משחקים'), 'the home screen has a 🎮 square');
  await page.evaluate(() => setMode('category'));   // from the learning tab: the level's words
  await page.click('#games-btn');
  check((await shown('games-screen')) && !(await shown('start-screen')), 'it opens the games page');
  const cards = await page.$$eval('#games-body .game-card', bs => bs.map(b => b.dataset.game));
  check(cards.join() === 'memory,spell,listen,truefalse,match,missing,picture,bubbles', `8 games: ${cards.join(', ')}`);
  check((await page.$eval('#games-body', e => e.textContent)).includes('רמה 1'), 'it says which level the words come from');
  const play = async id => { await page.click(`.game-card[data-game="${id}"]`); await page.waitForFunction(id => curGame === id && !document.querySelector('#games-body').textContent.includes('טוען'), { timeout: 5000 }, id); };

  // 🃏 memory: 12 cards, each word twice (one card English, one its meaning); a wrong pair closes again, the right pairs stay open
  let [t0, e0] = await money();
  await play('memory');
  const ks = await page.$$eval('.mem-card', bs => bs.map(b => b.dataset.k));
  check(ks.length === 12 && new Set(ks).size === 6 && (await page.$$eval('.mem-card', bs => bs.every(b => b.textContent === '❓'))), '12 cards face down, 6 pairs');
  const idx = k => ks.map((x, i) => x === k ? i : -1).filter(i => i >= 0);
  const [a0] = idx('0'), [b0] = idx('1');
  await page.evaluate((a, b) => { const c = document.querySelectorAll('.mem-card'); c[a].click(); c[b].click(); }, a0, b0);
  const opened = await page.$$eval('.mem-card.open', bs => bs.map(b => ({ en: b.querySelector('.mem-en')?.textContent, he: b.querySelector('.mem-he')?.textContent })));
  check(opened.length === 2 && opened.every(o => !!o.en !== !!o.he && (o.en ? /[a-z]/i.test(o.en) : /[֐-׿]/.test(o.he))), `an open card shows either the English word or its meaning (${JSON.stringify(opened)})`);
  check((await page.$$eval('.mem-list .mem-pair', rs => rs.length)) === 6, 'the 6 words and their meanings are listed above the cards');
  await wait(1100);
  check((await page.$$('.mem-card.open')).length === 2, 'two cards that do not belong together stay open a little longer (still open after 1.1 seconds)');
  await wait(700);
  check(await page.$$eval('.mem-card', bs => bs.every(b => !b.classList.contains('open'))), 'then they turn back');
  for (let k = 0; k < 6; k++) { const [x, y] = idx(String(k)); await page.evaluate((x, y) => { const c = document.querySelectorAll('.mem-card'); c[x].click(); c[y].click(); }, x, y); }
  check(await page.$$eval('.mem-card', bs => bs.every(b => b.classList.contains('done'))), 'matching pairs stay open (green)');
  await page.waitForSelector('.game-end', { timeout: 3000 });
  let [t1, e1] = await money();
  check(t1 === t0 + 6 && e1 === e0 + 6 && (await page.$eval('.g-end-points', e => e.textContent)) === '+6 🪙', `all pairs found in 7 tries: +6 ⭐ (in the total and the earned points) (${t0} -> ${t1})`);

  // 🔤 spelling: 5 words; a wrong letter shakes and is not placed; a word with no mistakes is 2 ⭐, with one 1 ⭐
  await page.click('#game-again');   // "again" = the same game; go to the list and take the next one
  await page.click('#games-back');
  check(await page.$('#games-body .game-card'), 'the back button in a game goes back to the list of games');
  [t0, e0] = await money();
  await play('spell');
  for (let n = 0; n < 5; n++) {
    await page.waitForSelector('.spell-box', { timeout: 3000 });
    const word = await page.$eval('.spell-box', e => e.dataset.word);
    if (n === 0) {   // one wrong letter first
      const wrong = await page.evaluate(w => { const t = [...document.querySelectorAll('.spell-tile')].find(b => b.textContent !== w[0]); if (t) t.click(); return !!t; }, word);
      if (wrong) check((await page.$$eval('.spell-slot', s => s[0].textContent)) === '', 'a wrong letter is not placed');
    }
    await page.evaluate(w => { for (const ch of w) [...document.querySelectorAll('.spell-tile')].find(b => !b.disabled && b.textContent === ch).click(); }, word);
    if (n === 0) check((await page.$$eval('.spell-slot', s => s.map(x => x.textContent).join(''))) === word, `the letters spell "${word}"`);
    await wait(1100);
  }
  await page.waitForSelector('.game-end', { timeout: 3000 });
  [t1, e1] = await money();
  check(t1 === t0 + 5 && e1 === e0 + 5, `5 words, one with a mistake: +5 ⭐ (${t1 - t0})`);

  // 👂 listening: 8 words; a wrong pick turns red, the right one green; only first tries count
  await page.click('#game-menu');
  [t0] = await money();
  await play('listen');
  for (let n = 0; n < 8; n++) {
    await page.waitForSelector('.listen-box', { timeout: 3000 });
    const word = await page.$eval('.listen-box', e => e.dataset.word);
    if (n === 0) {
      await page.evaluate(w => [...document.querySelectorAll('.listen-answers button')].find(b => b.textContent !== w).click(), word);
      check((await page.$$eval('.listen-answers .wrong', b => b.length)) === 1, 'a wrong word turns red');
    }
    await page.evaluate(w => [...document.querySelectorAll('.listen-answers button')].find(b => b.textContent === w).click(), word);
    await wait(900);
  }
  await page.waitForSelector('.game-end', { timeout: 3000 });
  [t1] = await money();
  check(t1 === t0 + 5, `8 words, the first after a mistake: +5 ⭐ (${t1 - t0})`);

  // ⚡ true or false: 10 words, no timer; the 🔊 above the word says it
  await page.click('#game-menu');
  [t0] = await money();
  await play('truefalse');
  check(!(await page.$('.tf-time')) && (await page.$eval('.tf-count', e => e.textContent)) === '1/10', 'no timer: it counts the words (1/10)');
  const pos = await page.evaluate(() => ({ say: document.getElementById('tf-speak').getBoundingClientRect().bottom, word: document.querySelector('.tf-word').getBoundingClientRect().top }));
  check(pos.say <= pos.word + 1, 'the 🔊 button is above the English word');
  await page.evaluate(() => { window.__said = []; const orig = speakTexts; speakTexts = t => { window.__said.push(...t); return orig(t); }; });
  const tfWord = await page.$eval('.tf-word', e => e.textContent);
  await page.click('#tf-speak');
  check((await page.evaluate(() => window.__said)).join() === tfWord, `the 🔊 button says the word (${tfWord})`);
  for (let n = 0; n < 9; n++) await page.evaluate(() => document.querySelector(document.querySelector('.tf-box').dataset.ok === '1' ? '.tf-yes' : '.tf-no').click());
  check((await page.$eval('.tf-score', e => e.textContent)) === '✔ 9' && (await page.$eval('.tf-count', e => e.textContent)) === '10/10', '9 right answers: ✔ 9, on the 10th word');
  await page.evaluate(() => document.querySelector(document.querySelector('.tf-box').dataset.ok === '1' ? '.tf-no' : '.tf-yes').click());   // the last one wrong
  await page.waitForSelector('.game-end', { timeout: 3000 });
  [t1] = await money();
  check(t1 === t0 + 3 && (await page.$eval('.g-end-text', e => e.textContent)).includes('9 מתוך 10'), `after 10 words it ends: 9/10 right = +3 ⭐ (true or false gives 1-3) (${t1 - t0})`);
  // the range: a very good game 6 ⭐, a very bad one 1 ⭐, in between by how good
  check(await page.evaluate(() => [gameStars(1), gameStars(0), gameStars(0.5), gameStars(-1), gameStars(2), gameStars(1, TF_MAX), gameStars(0, TF_MAX), gameStars(0.5, TF_MAX)].join()) === '6,1,4,1,6,3,1,2', 'games give 6 ⭐ for a very good game, 1 ⭐ for a very bad one, the rest in between');
  // 🎁 every 10 games with 4 ⭐ or more: +10 bonus coins. So far: memory 6, spell 5, listen 5, true/false 6 = 4 good games
  check((await page.evaluate(() => goodGames)) === 4 && (await page.$eval('.game-end .g-good', e => e.textContent)).includes('4/10'), 'games with 4 ⭐ or more count toward the bonus, true or false at its 3 ⭐ too (4/10)');
  await page.evaluate(() => { goodGames = 9; });
  [t0] = await money();
  await page.click('#game-menu');
  check(!(await page.$('#games-body .g-good')), 'the games page has no bonus line');
  await play('memory');
  await page.evaluate(() => gameOver(gameToken, GAMES[0], 6, 'test'));   // a 6 ⭐ game
  await page.waitForSelector('.game-end', { timeout: 3000 });
  [t1] = await money();
  check(t1 === t0 + 16 && (await page.$eval('.g-end-bonus', e => e.textContent)).includes('+10') && (await page.$eval('.g-end-points', e => e.textContent)) === '+6 🪙', `the 10th good game: +6 ⭐ and a 🎁 +10 bonus (${t1 - t0})`);
  check((await page.evaluate(() => localStorage.getItem('englishquiz-good-games'))) === '10', 'the count is saved on the device');
  await page.evaluate(() => { goodGames = 0; });
  await page.click('#game-menu');
  [t0] = await money();
  await play('truefalse');
  for (let n = 0; n < 10; n++) await page.evaluate(() => document.querySelector(document.querySelector('.tf-box').dataset.ok === '1' ? '.tf-no' : '.tf-yes').click());
  await page.waitForSelector('.game-end', { timeout: 3000 });
  [t1] = await money();
  check(t1 === t0 + 1 && (await page.evaluate(() => goodGames)) === 0 && !(await page.$('.g-end-bonus')), `a very bad game: +1 ⭐ and does not count (${t1 - t0})`);
  check(!(await page.$('.g-end-av')) && !(await page.$('.g-end-say')), 'not every answer right: no dance');
  // 💃 every answer right on the first try: the character dances on the end screen
  await page.evaluate(() => { if (!shop.owned.includes('dog')) shop.owned.push('dog'); shop.avatar = 'dog'; saveShop(); applyShop(); document.getElementById('avatar-fx').innerHTML = ''; });
  await page.click('#game-menu');
  await play('truefalse');
  for (let n = 0; n < 10; n++) await page.evaluate(() => document.querySelector(document.querySelector('.tf-box').dataset.ok === '1' ? '.tf-yes' : '.tf-no').click());
  await page.waitForSelector('.game-end .g-end-av', { timeout: 3000 }).catch(() => {});
  await wait(700);
  check((await page.$eval('.g-end-av', e => e.textContent).catch(() => '')) === '🐶' && await page.$eval('.g-end-av', e => e.getAnimations().length > 0).catch(() => false)
        && (await page.$eval('.g-end-say', e => e.textContent).catch(() => '')).includes('Perfect! Dance party!מושלם! מסיבת ריקודים!')
        && (await page.$$eval('#avatar-fx span', s => s.map(x => x.textContent))).some(x => ['💃', '🕺', '🎵', '🎶'].includes(x)), 'every answer right: the dog dances next to the 🎉 ("Perfect! Dance party!")');
  await page.evaluate(() => { shop.avatar = null; saveShop(); applyShop(); goodGames = 0; });

  // leaving: the phone back button from a game goes to the list; a left game stops (its timer gives nothing)
  await page.click('#game-menu');
  await play('truefalse');
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !curGame && document.querySelector('#games-body .game-card'), { timeout: 3000 });
  check(await shown('games-screen'), 'the phone back button in a game goes back to the list of games');
  [t0] = await money();
  await wait(1200);
  check((await money())[0] === t0 && !(await page.$('.game-end')), 'a game that was left stops (no end screen, no points)');
  // the words: by level (the chosen level; a finished level - all topics ✅ - moves on to the next), or 📷 from a photo
  const srcNote = async want => { await page.waitForFunction(w => document.getElementById('games-src-note')?.textContent.includes(w), { timeout: 5000 }, want).catch(() => {});
    return page.$eval('#games-src-note', e => e.textContent); };
  await page.evaluate(() => { showStart(); setMode('random'); document.getElementById('level-select').value = '1'; saveLevel(); openGames(); });
  let note = await srcNote('רמה');
  check(await page.$eval('#gsrc-level', e => e.classList.contains('on')) && note.includes('המילים מרמה 1'), `at first: by level, the chosen level (${note}) - whatever page was open before`);
  const l1 = await page.evaluate(async () => learnSteps(await loadLevel(1)).length);
  await page.evaluate(n => { learnProgress[1] = Array.from({ length: n }, (_, i) => i); gamesMenu(); }, l1);
  note = await srcNote('רמה 2');
  check(note.includes('המילים מרמה 2') && note.includes('רמה 1 הושלמה'), `all the topics of level 1 are ✅: the games take level 2 (${note})`);
  // the level after the LAST finished one, whatever level is chosen in learning
  await page.evaluate(() => { document.getElementById('level-select').value = '5'; saveLevel(); gamesMenu(); });
  note = await srcNote('רמה 2');
  check(note.includes('המילים מרמה 2'), `level 5 chosen, level 1 the last finished: still level 2 (${note})`);
  const l3 = await page.evaluate(async () => learnSteps(await loadLevel(3)).length);
  await page.evaluate(n => { learnProgress[3] = Array.from({ length: n }, (_, i) => i); learnProgress[4] = [0]; gamesMenu(); }, l3);
  note = await srcNote('רמה 4');
  check(note.includes('המילים מרמה 4') && note.includes('רמה 3 הושלמה'), `levels 1 and 3 finished (4 started): level 4 (${note})`);
  await page.evaluate(() => { delete learnProgress[3]; delete learnProgress[4]; delete learnProgress[1]; gamesMenu(); });
  note = await srcNote('רמה 5');
  check(note.includes('המילים מרמה 5') && !note.includes('הושלמה'), `no level finished: the chosen level (5) (${note})`);
  await page.evaluate(n => { learnProgress[1] = Array.from({ length: n }, (_, i) => i); document.getElementById('level-select').value = '1'; saveLevel(); gamesMenu(); }, l1);
  await srcNote('רמה 2');
  await play('memory');
  const fromL2 = await page.evaluate(async () => { const l2 = new Set((await loadLevel(2)).map(w => w.en)); const en = [...document.querySelectorAll('.mem-pair .mem-en')].map(e => e.textContent); return en.length > 0 && en.every(e => l2.has(e)); });
  check(fromL2, 'the memory game uses level 2 words');
  await page.evaluate(() => { delete learnProgress[1]; });
  await page.click('#games-back');
  // 📷 from a photo
  await page.evaluate(() => { localStorage.setItem('englishquiz-words', 'apple\tתפוח\ndog\tכלב\ncat\tחתול\nsun\tשמש\nbook (n)\tספר'); gamesMenu(); });
  check((await page.$eval('#gsrc-picture', e => e.textContent)).includes('(5)'), 'the 📷 button says how many words the photo list has');
  await page.click('#gsrc-picture');
  note = await srcNote('מתמונה');
  check(await page.$eval('#gsrc-picture', e => e.classList.contains('on') && e.getAttribute('aria-pressed') === 'true') && note.includes('5 מילים'), `📷 chosen: the photo list's words (${note})`);
  await play('memory');
  const memWords = await page.evaluate(async () => { const c = [...document.querySelectorAll('.mem-card')]; return c.length; });
  check(memWords === 10, `memory on a list of 5 words: 5 pairs (${memWords} cards)`);
  await page.click('#games-back');
  await play('listen');
  const lw = new Set();
  for (let n = 0; n < 5; n++) {
    await page.waitForSelector('.listen-box', { timeout: 3000 });
    const word = await page.$eval('.listen-box', e => e.dataset.word);
    lw.add(word);
    await page.evaluate(w => [...document.querySelectorAll('.listen-answers button')].find(b => b.textContent === w).click(), word);
    await wait(900);
  }
  check([...lw].every(w => ['apple', 'dog', 'cat', 'sun', 'book'].includes(w)) && lw.size === 5, `listening uses only the photo list's words (${[...lw].join(', ')})`);
  await page.waitForSelector('.game-end', { timeout: 3000 });
  await page.evaluate(() => { localStorage.setItem('englishquiz-words', 'apple\tתפוח\ndog\tכלב'); gamesMenu(); });
  await play('listen');
  check((await page.$eval('#game-few', e => e.textContent)).includes('5'), 'a photo list too short for a game (a game on photo words needs 5) says so');
  await page.evaluate(() => { localStorage.removeItem('englishquiz-words'); gamesMenu(); });
  check((await srcNote('אין עדיין')).includes('אין עדיין מילים מתמונה'), 'no photo list yet: it says how to make one');
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => document.getElementById('gsrc-picture'), { timeout: 5000 });
  check(await page.$eval('#gsrc-picture', e => e.classList.contains('on')), 'the choice is kept after reopening the app');
  await page.click('#gsrc-level');
  check(await page.evaluate(() => localStorage.getItem('englishquiz-games-source') === 'level'), 'and back to by level');
  // reopening the app comes back to the games page; back from the list goes to the main screen
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => getComputedStyle(document.getElementById('games-screen')).display !== 'none', { timeout: 3000 });
  check(true, 'closing and opening the app comes back to the games page');
  await page.click('#games-back');
  check((await shown('home-screen')) && !(await shown('games-screen')), 'back from the list of games goes to the home screen');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// level 1 keeps only the colors; the shapes are the last topic of level 3 (was 2). Old green marks of level 1 move with their topics.
async function testShapes() {
  console.log('\n[shapes] colors in level 1, shapes at the end of level 3; old progress moves');
  const page = await openPage();
  const info = await page.evaluate(async () => {
    const s1 = learnSteps(await loadLevel(1)), s2 = learnSteps(await loadLevel(3));
    return { l1: s1.map(s => s.name), colors: s1[4], days: s1[3], l2: s2.flatMap(s => s.words.map(w => w.en)), last2: s2.filter(s => !/ביטויים|משפטים|פעלים עם/.test(s.name)).pop() };
  });
  check(info.colors.name === 'צבעים' && info.colors.parts === 1 && info.colors.words.length === 9 && info.colors.words.every(w => !['circle', 'square', 'triangle', 'star', 'heart', 'line'].includes(w.en)), `level 1 step 5 is only the (easy) colors (${info.colors.words.length} words)`);
  check(info.days.name === 'ימות השבוע' && info.days.words.map(w => w.en).join() === 'Sunday,Monday,Tuesday,Wednesday,Thursday,Friday,Saturday' && !info.l2.includes('Sunday'), 'the days of the week are level 1 step 4 (after the 2 parts of numbers), not in level 3');
  check(!info.l1.some(n => n.includes('צורות')), 'level 1 has no shapes topic');
  check(info.last2.name === 'צורות' && info.last2.words.map(w => w.en).join() === 'circle,square,triangle,star,heart,line', 'the shapes are the last topic of level 3 (before the phrases topics)');
  // an old save: level 1 parts 0,1,2 green, colors+shapes part 2 (index 4) green, 5 and 7 green; a level-1 quiz open at index 5
  await page.evaluate(() => {
    localStorage.removeItem('englishquiz-shapes-moved');
    localStorage.setItem('englishquiz-learn-progress', JSON.stringify({ 1: [0, 1, 2, 4, 5, 7], 2: [0, 3] }));
    localStorage.setItem('englishquiz-session', JSON.stringify({ screen: 'learn', learn: { level: 1, index: 5, i: 2 } }));
  });
  await page.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 800));
  const after = await page.evaluate(() => ({ p: learnProgress, flag: localStorage.getItem('englishquiz-shapes-moved'), learnShown: getComputedStyle(document.getElementById('learn-screen')).display !== 'none' }));
  check(JSON.stringify(after.p[1]) === '[0,1,2,3,4,6]' && JSON.stringify(after.p[2]) === '[0,3]', `level 1 green marks move with their topics (${JSON.stringify(after.p)})`);
  check(after.flag === '1' && !after.learnShown, 'a level-1 topic open past the colors starts again from the main screen');
  // it happens once: a later reload keeps the marks
  await page.reload({ waitUntil: 'load' });
  check(JSON.stringify(await page.evaluate(() => learnProgress[1])) === '[0,1,2,3,4,6]', 'the move happens only once');
  // the days of the week moved into level 1 as step 3: level 1's green marks from step 3 on move forward by one
  const daysMove = async (flags, progress) => {
    await page.evaluate((flags, progress) => {
      for (const k of flags) localStorage.removeItem(k);
      localStorage.setItem('englishquiz-learn-progress', JSON.stringify(progress));
      localStorage.setItem('englishquiz-session', JSON.stringify({ screen: 'learn', learn: { level: 1, index: 3, i: 0 } }));
    }, flags, progress);
    await page.reload({ waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 600));
    return page.evaluate(() => ({ p: learnProgress, flag: localStorage.getItem('englishquiz-days-moved'), learnShown: getComputedStyle(document.getElementById('learn-screen')).display !== 'none' }));
  };
  // a player who already had the colors move: greetings, numbers 1-2, colors 3, family 4... -> colors 4, family 5...
  let dm = await daysMove(['englishquiz-days-moved'], { 1: [0, 1, 2, 3, 4, 6], 2: [0, 1] });
  check(JSON.stringify(dm.p[1]) === '[0,1,2,4,5,7]' && JSON.stringify(dm.p[2]) === '[0,1]' && dm.flag === '1' && !dm.learnShown, `days move: level 1 marks from step 3 on move forward (${JSON.stringify(dm.p[1])}), level 2 stays, an open level-1 topic starts again`);
  // an older player: both moves at once (colors+shapes 3-4 -> colors 3 -> colors 4)
  dm = await daysMove(['englishquiz-days-moved', 'englishquiz-shapes-moved'], { 1: [0, 1, 2, 4, 5, 7] });
  check(JSON.stringify(dm.p[1]) === '[0,1,2,4,5,7]', `both moves at once keep every mark on its topic (${JSON.stringify(dm.p[1])})`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// level 1 was split in two: its easy words stay in level 1, the harder ones are a new level 2 (the same topics, at least 5
// words each); levels 2-9 became 3-10. The prize box of levels 1-2 is half (500 coins, a 50-question quiz). Old saves move.
async function testSplit() {
  console.log('\n[split] old level 1 split by difficulty into levels 1 and 2; levels 2-9 are now 3-10; progress moves');
  const page = await openPage();
  const cats = lv => { const out = []; for (const l of fs.readFileSync(path.join(root, 'wordbank', `level-${lv}.txt`), 'utf8').split(/\r?\n/)) {
    if (l.startsWith('#')) out.push({ name: l.slice(1).trim(), words: [] }); else if (l.includes('|')) out[out.length - 1].words.push(l.split('|')[0]); } return out; };
  const c1 = cats(1), c2 = cats(2), n1 = c1.flatMap(c => c.words), n2 = c2.flatMap(c => c.words);
  check(c1.every(c => c.words.length >= 5) && c2.every(c => c.words.length >= 5), `every topic of levels 1 and 2 has at least 5 words (${Math.min(...c1.concat(c2).map(c => c.words.length))} the fewest)`);
  check(c2.every(c => c1.some(x => x.name === c.name)) && c2.map(c => c.name).join() === c1.filter(c => c2.some(x => x.name === c.name)).map(c => c.name).join(), `level 2 has the same topics as level 1, in the same order (${c2.length} of ${c1.length})`);
  check(['hello', 'one', 'red', 'mom', 'dog', 'apple', 'car'].every(w => n1.includes(w)) && ['eleven', 'gray', 'aunt', 'kangaroo', 'broccoli', 'submarine'].every(w => n2.includes(w)), 'easy words are in level 1, harder ones in level 2');
  check(n1.length + n2.length >= 500 && !n1.some(w => n2.includes(w)), `the old level 1's 501 words are all there (eyes became eye, already in level 1; school words and phrases added), each once (${n1.length} + ${n2.length})`);
  check((await page.$$eval('#level-select option', os => os.map(o => o.value).join())) === '1,2,3,4,5,6,7,8,9,10', 'the level picker has levels 1-10');
  // the prize box: every 2 levels 500 more (1-2 500, 3-4 1000 ... 9-10 2500)
  const prizes = await page.evaluate(() => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(levelBonusOf).join());
  check(prizes === '500,500,1000,1000,1500,1500,2000,2000,2500,2500', `the big quiz prize grows by 500 every 2 levels (${prizes})`);
  const box = await page.evaluate(lv => [1, 2, 3].map(lv => { const b = prizeCard(lv, true); return b.querySelector('.cat-name').textContent + ' | ' + b.querySelector('.cat-meta').textContent; }));
  check(box[0].startsWith('250 מטבעות') && box[0].includes('100 שאלות') && box[0].includes('70') && box[1].startsWith('250') && box[2].startsWith('500 מטבעות') && box[2].includes('100 שאלות') && box[2].includes('70'), `the all-green box (half the prize): levels 1-2 250, the same 100 questions, 70 right; level 3: 500, 100, 70 (${box.join(' / ')})`);
  await page.evaluate(() => { daily = { last: dayStr(), days: 0 }; startLevelExam(1); });
  await page.waitForFunction(() => wordsData.length > 0, { timeout: 5000 });
  check(await page.evaluate(() => wordsData.length) === 100, 'the level-1 box quiz has 100 questions too');
  // an old save moves once: old level 1 (42 parts) -> new levels 1 and 2; everything else up by one level
  await page.evaluate(() => {
    localStorage.removeItem('englishquiz-level1-split');
    // old level 1: greetings 0, numbers 1-2, days 3, colors 4, wild animals part 1 of 3 (11), food all 3 parts (14-16)
    localStorage.setItem('englishquiz-learn-progress', JSON.stringify({ 1: [0, 1, 2, 3, 4, 11, 14, 15, 16], 2: [0, 5], 9: [1] }));
    localStorage.setItem('englishquiz-learn-purple', JSON.stringify({ 1: [0], 4: [2] }));
    localStorage.setItem('englishquiz-level-bonus', JSON.stringify([1, 4]));
    localStorage.setItem('englishquiz-level-bonus2', JSON.stringify([2]));
    localStorage.setItem('englishquiz-level-v2', '4');
    localStorage.setItem('englishquiz-history', JSON.stringify([{ t: Date.now(), k: 'learn', name: 'x', lv: 3, n: 5, coins: 0 }, { t: Date.now(), k: 'learn', name: 'y', lv: 1, n: 5, coins: 0 }]));
    localStorage.setItem('englishquiz-session', JSON.stringify({ screen: 'start' }));
  });
  await page.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 600));
  const m = await page.evaluate(() => ({ p: learnProgress, pur: JSON.parse(localStorage.getItem('englishquiz-learn-purple')), b1: levelBonusGiven, b2: levelBonus2Given,
    lv: document.getElementById('level-select').value, clv: document.getElementById('cat-level-select').value, h: histLog.map(x => x.lv), flag: localStorage.getItem('englishquiz-level1-split') }));
  check(JSON.stringify(m.p[1]) === '[0,1,2,3,4,10,11,12,13]', `new level 1: greetings, numbers (2 parts), days, colors, both wild-animal parts (one old part was green) and food (${JSON.stringify(m.p[1])})`);
  check(JSON.stringify(m.p[2]) === '[0,1,2,10,11]', `new level 2: only topics whose old parts were all green - greetings, numbers, colors, food (${JSON.stringify(m.p[2])})`);
  check(JSON.stringify(m.p[3]) === '[0,5]' && JSON.stringify(m.p[10]) === '[1]' && !m.p[9], `old levels 2 and 9 are now 3 and 10 (${JSON.stringify(m.p)})`);
  check(JSON.stringify(m.pur) === '{"1":[0],"2":[0],"5":[2]}', `purple marks move the same way (${JSON.stringify(m.pur)})`);
  check(JSON.stringify(m.b1) === '[1,2,5]' && JSON.stringify(m.b2) === '[3]', `a prize taken in old level 1 counts as taken in levels 1 and 2; the others move up (${JSON.stringify(m.b1)} ${JSON.stringify(m.b2)})`);
  check(m.lv === '5' && m.clv === '5', `the chosen level 4 is now 5 (${m.lv}, ${m.clv})`);
  check(m.h.join() === '4,1' && m.flag === '1', `the history's levels move too (${m.h.join()})`);
  await page.evaluate(() => { learnProgress[1] = [0]; localStorage.setItem('englishquiz-learn-progress', JSON.stringify(learnProgress)); });
  await page.reload({ waitUntil: 'load' });
  check(JSON.stringify(await page.evaluate(() => learnProgress)) === JSON.stringify({ ...m.p, 1: [0] }), 'the move happens only once');
  // levels 1-2: no part over 10 words; a save from 2.3.4 (parts of up to 15) moves once
  const big = await page.evaluate(() => Promise.all([1, 2, 3].map(async lv => Math.max(...learnSteps(await loadLevel(lv)).map(s => s.words.length)))));
  check(big[0] <= 10 && big[1] <= 10 && big[2] > 10, `levels 1-2 have parts of up to 10 words, level 3 still up to 15 (${big.join(', ')})`);
  await page.evaluate(() => {
    localStorage.removeItem('englishquiz-kid-parts10');
    // level 1 (up to 15): numbers 1 (11 words), things we do 22-23 (2 x 11), little place words 27; level 2: body 4 (13 words); level 3 stays
    localStorage.setItem('englishquiz-learn-progress', JSON.stringify({ 1: [1, 22, 23, 27], 2: [4], 3: [0, 5] }));
    localStorage.setItem('englishquiz-learn-purple', JSON.stringify({ 1: [22], 2: [4] }));
    localStorage.setItem('englishquiz-session', JSON.stringify({ screen: 'learn', learn: { level: 2, index: 4, i: 0 } }));
  });
  await page.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 600));
  const k = await page.evaluate(() => ({ p: learnProgress, pur: JSON.parse(localStorage.getItem('englishquiz-learn-purple')), learnShown: getComputedStyle(document.getElementById('learn-screen')).display !== 'none' }));
  check(JSON.stringify(k.p) === '{"1":[1,2,29,30,31,35],"2":[4,5],"3":[0,5]}', `a green topic stays green in all its new parts; a new part with words of a part not green is not (${JSON.stringify(k.p)})`);
  check(JSON.stringify(k.pur) === '{"1":[29],"2":[4,5]}' && !k.learnShown, `purple the same way; a level 1-2 topic left open starts again from the main screen (${JSON.stringify(k.pur)})`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🧊 ice cubes (from the shop box): a day with no quiz uses one instead of losing the 🔥 days
async function testIce() {
  console.log('\n[ice] a missed day uses a 🧊 and keeps the 🔥 days');
  const page = await openPage();
  const daysAgo = n => page.evaluate(n => { const d = new Date(); d.setDate(d.getDate() - n); return dayStr(d); }, n);
  const setup = async (ice, last, days) => {
    await page.evaluate((ice, last, days) => {
      const sh = JSON.parse(localStorage.getItem(SHOP_KEY) || '{}'); sh.ice = ice; localStorage.setItem(SHOP_KEY, JSON.stringify(sh));
      localStorage.setItem(DAILY_KEY, JSON.stringify({ last, days }));
    }, ice, last, days);
    await page.reload({ waitUntil: 'load' });
    await new Promise(r => setTimeout(r, 500));
    return page.evaluate(() => ({ ice: shop.ice, saved: JSON.parse(localStorage.getItem(SHOP_KEY)).ice, daily, fire: document.getElementById('menu-fire').textContent,
      shopIce: (openShop(), document.getElementById('shop-ice').textContent), toast: document.getElementById('box-toast').textContent }));
  };
  // no ice: nothing shows on the main screen
  let r = await setup(0, await daysAgo(1), 4);
  check(r.shopIce === '🧊 × 0' && r.fire === '🔥 4', `no 🧊: 🧊 × 0 in the shop, 🔥 4 (${r.fire})`);
  // one day missed (last quiz 2 days ago) with 2 ice cubes: one is used, the 🔥 days stay
  r = await setup(2, await daysAgo(2), 5);
  check(r.ice === 1 && r.saved === 1 && r.daily.last === (await daysAgo(1)) && r.daily.days === 5, `one missed day uses one 🧊 (2 -> ${r.ice}), the 🔥 days stay (${r.daily.days})`);
  check(r.fire === '🔥 5' && r.shopIce === '🧊 × 1' && r.toast.includes('🧊'), `${r.fire}, ${r.shopIce} in the shop, and a note says the ice was used`);
  // the next quiz today adds a day
  const added = await page.evaluate(() => { countDailyPlay(); return daily.days; });
  check(added === 6, `a quiz today goes on: 🔥 6 (${added})`);
  // two days missed with 2 ice cubes: both are used
  r = await setup(2, await daysAgo(3), 7);
  check(r.ice === 0 && r.fire === '🔥 7' && r.shopIce === '🧊 × 0', `two missed days use two 🧊 (left ${r.ice}), 🔥 7 stays`);
  // three days missed with only 1 ice cube: the 🔥 days start again and the ice is kept
  r = await setup(1, await daysAgo(4), 8);
  check(r.ice === 1 && r.fire === '🔥 0', `not enough 🧊 for the missed days: 🔥 starts again (${r.fire}), the 🧊 is kept (${r.ice})`);
  // played yesterday or today: no ice used
  r = await setup(1, await daysAgo(1), 3);
  check(r.ice === 1 && r.fire === '🔥 3', 'no day missed: no 🧊 used');
  // the shop shows them, and the box can give one
  await page.evaluate(() => { Math.random = () => 0.95; shop.boxes = 1; saveShop(); openShop(); });
  check((await page.$eval('#shop-ice', e => e.textContent)) === '🧊 × 1', 'the shop shows the ice cubes (🧊 × 1)');
  await page.click('#box-open');
  await page.waitForSelector('#box-reveal', { timeout: 3000 });
  const rv = await page.evaluate(() => ({ cls: document.getElementById('box-reveal').className, big: document.querySelector('#box-reveal .br-big').textContent, ice: shop.ice, shopIce: document.getElementById('shop-ice').textContent }));
  check(rv.cls === 'ice' && rv.big === 'קוביית קרח!' && rv.ice === 2 && rv.shopIce === '🧊 × 2', `the box can give an ice cube: "${rv.big}" (now ${rv.ice})`);
  const chance = await page.$eval('#box-reveal .br-chance', e => e.textContent);
  check(chance.includes('פחות מ-3') && chance.includes('בטוח'), `fewer than 3 ice cubes: the box always gives one, and the pop-up says why (${chance})`);
  await page.evaluate(() => document.getElementById('box-reveal')?.remove());
  // still fewer than 3: even a draw that would be coins gives an ice cube
  const low = await page.evaluate(() => { Math.random = () => 0.3; shop.boxes = 1; const t = grandTotal; openBox(); return { ice: shop.ice, coins: grandTotal - t }; });
  check(low.ice === 3 && low.coins === 0, `with 2 ice cubes a box still gives one, not coins (${JSON.stringify(low)})`);
  await new Promise(r => setTimeout(r, 900)); await page.evaluate(() => document.getElementById('box-reveal')?.remove());
  // 3 or more: back to the usual odds
  const at3 = await page.evaluate(() => { Math.random = () => 0.3; shop.boxes = 1; const t = grandTotal; openBox(); return { ice: shop.ice, coins: grandTotal - t }; });
  check(at3.ice === 3 && at3.coins === 50, `with 3 ice cubes the box can give coins again (${JSON.stringify(at3)})`);
  await new Promise(r => setTimeout(r, 900)); await page.evaluate(() => document.getElementById('box-reveal')?.remove());
  await page.evaluate(() => { Math.random = () => 0.95; shop.boxes = 1; openBox(); });
  await page.waitForSelector('#box-reveal', { timeout: 3000 });
  const chance3 = await page.$eval('#box-reveal .br-chance', e => e.textContent);
  check(chance3.includes('20%'), `with 3 or more, the pop-up says how likely it was (${chance3})`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🎮 the 4 newer games: matching, missing letter, picture, bubbles
async function testGames2() {
  console.log('\n[games2] matching, missing letter, picture, bubbles');
  {   // two words with the same meaning (bike, bicycle = אופניים): either one is right, and they are never both answers
    const p = await openPage();
    const r = await p.evaluate(async () => {
      document.getElementById('games-screen').style.display = 'flex';
      const W = [['bike', 'אופניים'], ['bicycle', 'אופניים'], ['car', 'מכונית'], ['bus', 'אוטובוס'], ['plane', 'מטוס']].map(([en, he]) => ({ en, he, pic: '🚲' }));
      const g = id => GAMES.find(x => x.id === id), out = {};
      playMatch(W, gameToken, g('match'));
      const cell = (side, k) => document.querySelector(`.match-cell[data-side="${side}"][data-k="${k}"]`);
      cell('en', 0).click(); cell('he', 1).click(); out.match1 = document.querySelectorAll('.match-cell.done').length;
      cell('en', 1).click(); cell('he', 0).click(); out.match2 = document.querySelectorAll('.match-cell.done').length;
      cell('en', 2).click(); cell('he', 3).click(); out.match3 = document.querySelectorAll('.match-cell.done').length;
      playMemory(W, gameToken, g('memory'));
      const card = (k, en) => [...document.querySelectorAll('.mem-card')].find(b => b.card.k === k && b.card.en === en);
      card(0, true).click(); card(1, false).click(); out.mem = document.querySelectorAll('.mem-card.done').length;
      card(1, true).click(); card(2, true).click(); out.mem2 = document.querySelectorAll('.mem-card.done').length;
      out.both = 0;
      for (let i = 0; i < 60; i++) {
        if (gOthers(W, W[0], 4).includes(W[1])) out.both++;
        const q = duelMakeQ('picture', W); if (/^bi/.test(q.ans) && q.opts.includes('bike') && q.opts.includes('bicycle')) out.both++;
        if (!q.opts.includes(q.ans)) out.both++;
      }
      return out;
    });
    check(r.match1 === 2 && r.match2 === 4, `matching: bike and bicycle each connect to either אופניים (${r.match1}, ${r.match2})`);
    check(r.match3 === 4, 'matching: a wrong meaning still does not connect');
    check(r.mem === 2 && r.mem2 === 2, `memory: bike and the other אופניים are a pair, two English cards are not (${r.mem}, ${r.mem2})`);
    check(r.both === 0, 'bike and bicycle are never both among the answers for אופניים');
    await p.close();
  }
  const page = await openPage();
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const money = () => page.evaluate(() => grandTotal);
  await page.setViewport({ width: 360, height: 640 });
  await page.evaluate(() => setMode('category'));
  await page.click('#games-btn');
  const cards = await page.$$eval('#games-body .game-card', bs => bs.map(b => b.dataset.game));
  check(cards.join() === 'memory,spell,listen,truefalse,match,missing,picture,bubbles', `8 games: ${cards.join(', ')}`);
  const fit = await page.evaluate(() => { const b = document.getElementById('games-body'); return { over: b.scrollHeight - b.clientHeight, page: document.documentElement.scrollWidth - innerWidth }; });
  check(fit.over <= 0 && fit.page <= 0, `360x640: all 8 games fit with no scrolling (${fit.over}px)`);
  const play = async id => { await page.click(`.game-card[data-game="${id}"]`); await page.waitForFunction(id => curGame === id && !document.querySelector('#games-body').textContent.includes('טוען'), { timeout: 5000 }, id); };
  const end = async () => { await page.waitForSelector('.game-end', { timeout: 4000 }); };

  // 🔗 matching: 2 boards of 5; one wrong pair, then all right
  let t0 = await money();
  await play('match');
  const pairs = async () => page.$$eval('.match-cell', cs => cs.filter(c => !c.disabled).length / 2);
  check((await pairs()) === 5, 'matching: a board of 5 words and 5 meanings');
  await page.evaluate(() => { const en = document.querySelector('.match-cell[data-side="en"][data-k="0"]'), he = document.querySelector('.match-cell[data-side="he"][data-k="1"]'); en.click(); he.click(); });
  check(await page.$$eval('.match-cell.done', c => c.length) === 0, 'a word and a wrong meaning do not connect');
  for (let board = 0; board < 2; board++) {
    await page.waitForFunction(() => document.querySelectorAll('.match-cell:not(.done)').length === 10, { timeout: 3000 });
    await page.evaluate(() => { for (let k = 0; k < 5; k++) { document.querySelector(`.match-cell[data-side="en"][data-k="${k}"]`).click(); document.querySelector(`.match-cell[data-side="he"][data-k="${k}"]`).click(); } });
    if (board === 0) check(await page.$$eval('.match-cell.done', c => c.length) === 10, 'a word and its meaning connect (green)');
  }
  await end();
  let t1 = await money();
  check(t1 - t0 === 6, `10 pairs with 1 mistake: +6 ⭐ (${t1 - t0})`);

  // 🧩 missing letter: 8 words; the first one wrong first
  await page.click('#game-menu');
  t0 = await money();
  await page.evaluate(() => { window.__said = []; const orig = speakTexts; speakTexts = t => { window.__said.push(...t); return orig(t); }; });
  await play('missing');
  check((await page.evaluate(() => window.__said)).join() === (await page.$eval('.missing-box', e => e.dataset.word)), 'the English word is said at the start of the round (before answering)');
  for (let n = 0; n < 8; n++) {
    await page.waitForFunction(n => document.querySelector('.missing-box .g-progress')?.textContent === `${n + 1}/8`, { timeout: 3000 }, n);
    const [word, letter] = await page.$eval('.missing-box', e => [e.dataset.word, e.dataset.letter]);
    if (n === 0) {
      check((await page.$eval('.missing-word', e => e.textContent)).includes('_') && (await page.$$eval('.missing-answers button', b => b.length)) === 4, `a word with a missing letter and 4 letters to pick (${word})`);
      await page.evaluate(l => [...document.querySelectorAll('.missing-answers button')].find(b => b.textContent !== l).click(), letter);
    }
    await page.evaluate(l => [...document.querySelectorAll('.missing-answers button')].find(b => b.textContent === l).click(), letter);
    if (n === 0) check((await page.$eval('.missing-word', e => e.textContent)) === word, 'the right letter completes the word');
  }
  await end();
  t1 = await money();
  check(t1 - t0 === 5, `8 words, the first after a mistake: +5 ⭐ (${t1 - t0})`);

  // 🖼️ picture: 8 pictures, all right
  await page.click('#game-menu');
  t0 = await money();
  await play('picture');
  for (let n = 0; n < 8; n++) {
    await page.waitForFunction(n => document.querySelector('.pic-box .g-progress')?.textContent === `${n + 1}/8`, { timeout: 3000 }, n);
    const word = await page.$eval('.pic-box', e => e.dataset.word);
    if (n === 0) check((await page.$eval('.pic-big', e => e.textContent)).length > 0 && (await page.$$eval('.pic-box .btn-answer', b => b.length)) === 4, `a picture and 4 words (${word})`);
    await page.evaluate(w => [...document.querySelectorAll('.pic-box .btn-answer')].find(b => b.textContent === w).click(), word);
  }
  await end();
  t1 = await money();
  check(t1 - t0 === 2, `8 pictures all right: +2 ⭐ (picture gives 1-2) (${t1 - t0})`);

  // 🫧 bubbles: 10 rounds, 5 bubbles; two wrong first tries
  await page.click('#game-menu');
  t0 = await money();
  await play('bubbles');
  for (let n = 0; n < 10; n++) {
    await page.waitForFunction(n => document.querySelector('.bub-box .g-progress')?.textContent === `${n + 1}/10`, { timeout: 3000 }, n);
    const word = await page.$eval('.bub-box', e => e.dataset.word);
    if (n === 0) check((await page.$$eval('.bubble', b => b.length)) === 5, '5 bubbles with English words');
    if (n < 2) {
      await page.evaluate(w => [...document.querySelectorAll('.bubble')].find(b => b.textContent !== w).click(), word);
      if (n === 0) check((await page.$$eval('.bubble.popped', b => b.length)) === 1, 'a wrong bubble pops away');
    }
    await page.evaluate(w => [...document.querySelectorAll('.bubble')].find(b => b.textContent === w).click(), word);
  }
  await end();
  t1 = await money();
  check(t1 - t0 === 2, `10 bubbles, 2 after a mistake: +2 ⭐ (bubbles gives 1-2) (${t1 - t0})`);

  // a list with no pictures: the picture game says what it needs
  await page.evaluate(() => { localStorage.setItem('englishquiz-words', 'apple\tתפוח\ndog\tכלב\ncat\tחתול\nsun\tשמש\nbook\tספר'); gameSrc = 'picture'; showHome(); });   // (the games on the 📷 photo list)
  await page.click('#games-btn');
  await play('picture');
  check((await page.$eval('#game-few', e => e.textContent)).includes('תמונה'), 'on a list with no pictures the picture game says it needs words with pictures');
  await page.click('#games-back');
  await play('match');
  check(await page.$$eval('.match-cell', c => c.length) === 10, 'matching on a list of 5 words: one board of 5 pairs');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🎁 the mid boxes: every 100 words along a level's path, a big quiz on those words (70 right, half the level's prize)
async function testMid() {
  console.log('\n[mid] every 100 words of the path: a box with a quiz of those words, 70 right, half the prize; the end boxes: half (green) and all (purple)');
  const page = await openPage();
  await page.evaluate(() => { speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 20); window.coinSound = () => {}; playUnlockSound = () => {}; daily = { last: '', days: 0 }; });
  const info = await page.evaluate(async () => { const st = learnSteps(await loadLevel(1)), ch = midChunks(st);
    return { steps: st.length, ch, sizes: ch.map(c => st.slice(c.from, c.to + 1).reduce((n, s) => n + s.words.length, 0)), total: st.reduce((n, s) => n + s.words.length, 0) }; });
  check(info.ch.length === Math.floor(info.total / 100) || info.ch.length === Math.floor(info.total / 100) - 1, `level 1 (${info.total} words): ${info.ch.length} mid boxes`);
  check(info.ch.length >= 2 && info.sizes.every(n => n >= 100) && info.ch.every(c => c.to < info.steps - 1) && info.ch.every((c, k) => !k || c.from === info.ch[k - 1].to + 1),
    `each covers the topics since the last one, at least 100 words, never after the last topic (${info.sizes.join(', ')})`);
  const path = async () => { await page.evaluate(() => { showStart(); setMode('category'); document.getElementById('cat-level-select').value = '1'; }); await page.evaluate(() => renderPath());
    return page.$$eval('#cat-list > *', es => es.map(e => e.classList.contains('cat-row') ? 'r' : e.classList.contains('mid') ? (e.classList.contains('mid2') ? 'N' : 'M') + (e.classList.contains('open') ? 'o' : e.classList.contains('taken') ? 't' : 'l') : e.classList.contains('tier2') ? 'P' : 'G')); };
  let p = await path();
  const firstMid = p.indexOf('Ml');
  check(firstMid === info.ch[0].to + 1 && p.filter(x => x[0] === 'M').length === info.ch.length && p.filter(x => x[0] === 'N').length === info.ch.length && p[firstMid + 1] === 'Nl' && p.at(-2) === 'G' && p.at(-1) === 'P', `the path: each mid box right after its last topic, locked; the two end boxes stay last (${p.join('')})`);
  const meta = await page.evaluate(() => { const b = document.querySelector('#cat-list .cat-prize.mid'); return b.querySelector('.cat-name').textContent + ' | ' + b.querySelector('.cat-meta').textContent; });
  check(meta.startsWith('125 מטבעות') && meta.includes(`1–${info.ch[0].to + 1}`), `a locked mid box: a quarter of the level's prize (its two rounds together: half), and which topics open it ("${meta}")`);
  const ends = await page.evaluate(() => [prizeCard(1, true, 1), prizeCard(1, true, 2), prizeCard(5, true, 1), prizeCard(5, true, 2)].map(b => b.querySelector('.cat-name').textContent).join(' / '));
  check(ends === '250 מטבעות / 500 מטבעות / 750 מטבעות / 1500 מטבעות', `the end boxes: all green (70) half, all purple (90) the whole prize (${ends})`);
  // the first chunk's topics green: its box opens; the quiz has only those topics' words
  await page.evaluate(to => { learnProgress[1] = Array.from({ length: to + 1 }, (_, i) => i); localStorage.setItem(LEARN_KEY, JSON.stringify(learnProgress)); }, info.ch[0].to);
  p = await path();
  check(p[firstMid] === 'Mo' && p.filter(x => x === 'Mo').length === 1, `its topics all green: that box opens, the next one stays locked (${p.join('')})`);
  await page.click('#cat-list .cat-prize.mid.open');
  await page.waitForFunction(() => stepQuiz && stepQuiz.exam === 11 && wordsData.length > 0, { timeout: 5000 });
  const ex = await page.evaluate(c => { const words = new Set(stepQuiz.steps.slice(c.from, c.to + 1).flatMap(s => s.words.map(w => w.en)));
    return { n: wordsData.length, inChunk: wordsData.every(w => words.has(w.word)), need: document.getElementById('exam-need-text').textContent }; }, info.ch[0]);
  check(ex.n === 50 && ex.inChunk && ex.need.includes('0/40') && ex.need.includes('125'), `its quiz: 50 words, all from those topics, 40 needed for 125 ("${ex.need}")`);
  const before = await page.evaluate(() => grandTotal);
  await page.evaluate(() => { for (let k = 0; currentIndex < wordsData.length; k++) { const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container .btn-answer')];
    if (k >= 40) bs.find(x => x.innerText !== c).click(); bs.find(x => x.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); } });
  await page.waitForSelector('#level-bonus', { timeout: 4000 });
  const won = await page.evaluate(b => ({ got: grandTotal - b, saved: JSON.parse(localStorage.getItem('englishquiz-level-bonus-mid') || '[]'), green: JSON.parse(localStorage.getItem('englishquiz-level-bonus') || '[]'), title: document.querySelector('#level-bonus .lb-title').textContent }), before);
  check(won.got >= 125 && won.got < 175 && won.saved.join() === '1:1' && !won.green.length && won.title.includes('הבוחן הגדול'), `40 of 50 right: 125 coins (and the quiz's own points), saved for that box only (${JSON.stringify(won)})`);
  await page.evaluate(() => document.getElementById('level-bonus')?.remove());
  p = await path();
  check(p[firstMid] === 'Mt', `the box shows the prize was taken (${p.join('')})`);
  await page.reload({ waitUntil: 'load' });
  p = await path();
  check(p[firstMid] === 'Mt', 'and stays taken after a reload');
  check(p[firstMid + 1] === 'Nl', `its second round stays locked while the topics aren't purple (${p.join('')})`);
  // 💜 the topics passed a second time: the second round opens; 45 of 50 gives the other 125
  await page.evaluate(to => { const all = Array.from({ length: to + 1 }, (_, i) => i); learnPurple[1] = all; localStorage.setItem('englishquiz-learn-purple', JSON.stringify(learnPurple)); }, info.ch[0].to);
  p = await path();
  check(p[firstMid + 1] === 'No', `all its topics purple: the second round opens (${p.join('')})`);
  await page.click('#cat-list .cat-prize.mid2.open');
  await page.waitForFunction(() => stepQuiz && stepQuiz.exam === 31 && wordsData.length > 0, { timeout: 5000 });
  check(await page.evaluate(() => wordsData.length === 50 && document.getElementById('exam-need-text').textContent.includes('0/45')), 'its quiz: 50 words, 45 needed');
  const play2 = n => page.evaluate(n => { for (let k = 0; currentIndex < wordsData.length; k++) { const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container .btn-answer')];
    if (k >= n) bs.find(x => x.innerText !== c).click(); bs.find(x => x.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); } }, n);
  const b2 = await page.evaluate(() => grandTotal);
  await play2(44);
  check(await page.evaluate(b => grandTotal - b < 125 && !JSON.parse(localStorage.getItem('englishquiz-level-bonus-mid')).includes('1:2:1'), b2), '44 right: no prize');
  await page.evaluate(() => startLevelExam(1, 31)); await page.waitForFunction(() => stepQuiz && stepQuiz.exam === 31 && currentIndex === 0, { timeout: 5000 });
  const b3 = await page.evaluate(() => grandTotal);
  await play2(45);
  await page.waitForSelector('#level-bonus', { timeout: 4000 });
  check(await page.evaluate(b => grandTotal - b >= 125 && grandTotal - b < 175 && JSON.parse(localStorage.getItem('englishquiz-level-bonus-mid')).join() === '1:1,1:2:1', b3), '45 right: the other 125 coins, saved for the second round');
  await page.evaluate(() => document.getElementById('level-bonus')?.remove());
  p = await path();
  check(p[firstMid] === 'Mt' && p[firstMid + 1] === 'Nt', `both rounds show taken (${p.join('')})`);
  check(!page.pageErrors.length, `no page errors (${page.pageErrors.join(' | ')})`);
  await page.close();
}
// 💜 a green topic passed again turns purple; after the first level box is won, a second box opens when all topics are purple (90 right)
async function testPurple() {
  console.log('\n[purple] topics passed twice turn purple; the second level box needs all purple and 90 right');
  const page = await openPage();
  check(await page.evaluate(() => document.documentElement.getAttribute('translate') === 'no' && document.querySelector('meta[name="google"]')?.content === 'notranslate'), 'the page asks browsers not to translate it (the Hebrew must stay Hebrew)');
  await page.evaluate(() => { speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 20); window.coinSound = () => {}; playUnlockSound = () => {}; });
  const play = n => page.evaluate(n => { for (let k = 0; currentIndex < wordsData.length; k++) { const c = wordsData[currentIndex].correct, bs = [...document.querySelectorAll('#answers-container .btn-answer')];
    if (k >= n) bs.find(x => x.innerText !== c).click(); bs.find(x => x.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); } }, n);
  const res = () => page.$eval('#step-result', e => e.textContent);
  const cards = async () => { await page.evaluate(() => { showStart(); setMode('category'); document.getElementById('cat-level-select').value = '3'; }); await page.evaluate(() => renderPath());
    return page.$$eval('#cat-list .cat-prize:not(.mid)', bs => bs.map(b => b.className)); };
  const n = await page.evaluate(async () => { document.getElementById('cat-level-select').value = '3'; const st = learnSteps(await loadLevel(3)); learnProgress[3] = [1]; localStorage.setItem(LEARN_KEY, JSON.stringify(learnProgress)); return st.length; });
  await page.evaluate(() => quizStep(3, 0)); await play(999);
  check(!(await page.evaluate(() => purpleSet(3).has(0))), 'a topic passed the first time is green, not purple');
  await page.evaluate(() => quizStep(3, 1)); await play(999);
  check((await page.evaluate(() => [...purpleSet(3)].join())) === '1' && (await res()).includes('סגול'), `passing a green topic again turns it purple ("${await res()}")`);
  await page.evaluate(() => quizStep(3, 2)); await play(0);
  check(!(await page.evaluate(() => purpleSet(3).has(2))), 'a quiz with mistakes turns nothing purple');
  // 🔁 points: a green topic again (it turns purple) gives the full points; a purple topic again gives half
  const quizPts = async i => { await page.evaluate(() => { daily = { last: dayStr(), days: 1 }; boxExtra.at = 999; }); await page.evaluate(i => quizStep(3, i), i);
    const words = await page.evaluate(() => wordsData.length); await play(999); return { words, pts: await page.evaluate(() => totalScore), badge: await page.$eval('#bonus-container', e => e.textContent) }; };
  let qp = await quizPts(1);
  check(qp.pts === Math.ceil(qp.words / 2) && !qp.badge.includes('חצי'), `a purple topic again: half the points, not said on the screen (${qp.pts} for ${qp.words} right, "${qp.badge}")`);
  qp = await quizPts(0);
  check(qp.pts === qp.words && !qp.badge.includes('חצי'), `a green topic again (turning purple): the full points (${qp.pts} for ${qp.words})`);
  await page.evaluate(() => { learnPurple[3] = [1]; localStorage.setItem(PURPLE_KEY, JSON.stringify(learnPurple)); });
  let c = await cards();
  const row = await page.$eval('#cat-list .cat-row:nth-of-type(2) .cat-step', e => ({ cls: e.className, state: e.querySelector('.cat-state').textContent }));
  check(row.cls.includes('purple') && row.state === '💜' && (await page.$eval('#path-progress', e => e.textContent)).includes('💜 1/'), `the path shows it purple with 💜 (${row.cls})`);
  check(c.length === 2 && c[1].includes('locked') && c[1].includes('tier2'), `the second box is always there, locked before the first box is won (${c.join(' / ')})`);
  await page.evaluate(n => { learnPurple[3] = Array.from({ length: n }, (_, i) => i); }, n);
  c = await cards();
  check(c[1].includes('locked'), 'even with all topics purple it stays locked until the first box is won');
  await page.evaluate(() => { learnPurple[3] = [1]; });
  await page.evaluate(n => { learnProgress[3] = Array.from({ length: n }, (_, i) => i); localStorage.setItem(LEARN_KEY, JSON.stringify(learnProgress)); }, n);
  await page.evaluate(() => startLevelExam(3, 1)); await play(70);
  await new Promise(r => setTimeout(r, 1500)); await page.evaluate(() => document.getElementById('level-bonus')?.remove());
  c = await cards();
  check(c.length === 2 && c[0].includes('taken') && c[1].includes('locked') && c[1].includes('tier2'), `after winning the first box the second one is still locked (${c.join(' / ')})`);
  await page.evaluate(n => { learnPurple[3] = Array.from({ length: n - 1 }, (_, i) => i); localStorage.setItem(PURPLE_KEY, JSON.stringify(learnPurple)); }, n);
  c = await cards();
  check(c[1].includes('locked'), 'one topic not purple: still locked');
  await page.evaluate(n => quizStep(3, n - 1), n); await play(999);
  check((await res()).includes('בוחן שני'), `the last topic turning purple opens it ("${await res()}")`);
  c = await cards();
  check(c[1].includes('open'), 'all purple: the second box is open');
  await page.evaluate(() => document.querySelector('#cat-list .cat-prize.tier2').click());
  await page.waitForFunction(() => stepQuiz && stepQuiz.exam === 2 && wordsData.length === 100, { timeout: 5000 });
  await play(89);
  check(!(await page.evaluate(() => levelBonus2Given.includes(3))) && (await res()).includes('90'), `89 right: no prize, 90 are needed ("${await res()}")`);
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => startLevelExam(3, 2)); await new Promise(r => setTimeout(r, 300));
  await page.evaluate(() => { for (let k = 0; k < 5; k++) { const c = wordsData[currentIndex].correct; [...document.querySelectorAll('#answers-container .btn-answer')].find(x => x.innerText === c).click(); clearTimeout(nextQuestionTimer); nextQuestionTimer = null; currentIndex++; loadQuestion(); } });
  await page.reload({ waitUntil: 'load' }); await new Promise(r => setTimeout(r, 800));
  check(await page.evaluate(() => stepQuiz && stepQuiz.exam === 2 && wordsData.length === 100 && currentIndex === 5 && correctFirstTryCount === 5), 'reopening the app in the middle keeps it the second box\'s quiz, at the same question');
  await play(100);
  await page.waitForSelector('#level-bonus', { timeout: 4000 });
  const title = await page.$eval('#level-bonus .lb-title', e => e.textContent);
  check(await page.evaluate(() => levelBonus2Given.includes(3) && JSON.parse(localStorage.getItem('englishquiz-level-bonus2')).includes(3)) && title.includes('סגולים'), `90+ right: the second prize, saved ("${title}")`);
  await page.evaluate(() => document.getElementById('level-bonus')?.remove());
  c = await cards();
  check(c[1].includes('taken'), 'then the second box shows it was taken (once per level)');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// ⚔️ the characters' page has two tabs: 🌍 worlds and ⚔️ battles; a battle: your character against a random one, English questions, no prize
async function testBattle() {
  console.log('\n[battle] your character against a random one: a right answer = +1, a wrong one = -1, 5 ahead wins; no prize');
  const page = await openPage();
  await page.evaluate(() => { speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 20); speechSynthesis.cancel = () => {}; shop.owned = [SHOP_AVATARS[0].id]; saveShop(); showHouse(); });
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  check((await page.$eval('#house-go-world', e => e.textContent)).includes('עולמות') && (await page.$eval('#house-go-battle', e => e.textContent)).includes('קרב') && (await page.$eval('#house-go-battle', e => e.textContent)).includes('💎') && !(await vis('house-body')) && !(await vis('battle-panel')), 'the characters\' page opens on two squares: 🌍 worlds and ⚔️ battles');
  await page.click('#house-go-world');
  check(await vis('house-body') && !(await vis('house-menu')), 'the 🌍 square opens the worlds');
  await page.click('#house-back');
  check(await vis('house-menu') && await vis('house-screen'), 'back from the worlds: the two squares');
  await page.evaluate(() => { shop.owned = []; saveShop(); });
  await page.click('#house-go-battle');
  check(!(await vis('house-body')) && (await page.$eval('#battle-panel', e => e.textContent)).includes('צריך דמות'), 'battles with no character: it says one is needed (the world is hidden)');
  const ids = await page.evaluate(() => SHOP_AVATARS.slice(0, 4).map(a => a.id));
  await page.evaluate(id => { shop.owned = SHOP_AVATARS.slice(0, 4).map(a => a.id); shop.avatar = id; saveShop(); houseMode('battle'); }, ids[2]);
  const chosen = () => page.$$eval('#battle-panel .bt-pick', bs => bs.filter(b => b.classList.contains('a')).map(b => b.dataset.id).join());
  check((await page.$$('#battle-panel .bt-pick')).length === 4 && await chosen() === ids[2] && !(await page.$eval('#battle-go', b => b.disabled)),
    'only your own characters can be chosen; the one in use is chosen already as 🔵');
  await page.click(`.bt-pick[data-id="${ids[1]}"]`);
  check(await chosen() === ids[1] && !(await page.$('#battle-panel .bt-pick.b')), 'a tap chooses another one: only one is chosen (no 🔴 to choose)');
  const price = await page.evaluate(id => SHOP_AVATARS.find(a => a.id === id).price, ids[1]);
  const hpTxt = await page.$eval(`.bt-pick[data-id="${ids[1]}"] .bt-hp`, e => e.textContent);
  let gems = await page.evaluate(() => gemPool());
  check(hpTxt === `💎 ${gems} · 🧪 0` && gems === await page.evaluate(() => shop.owned.filter(x => SHOP_AVATARS.some(a => a.id === x)).reduce((n, x) => n + Math.floor(SHOP_AVATARS.find(a => a.id === x).price / 10), 0)),
    `the choosing list: 💎 = one shared total, every owned character's price ÷ 10 added once; no free 🧪 potions (${hpTxt}, price ${price})`);
  check(!(await page.$('.bt-pick .bt-next')), 'no more "wins to the next 🧪"');
  check(await page.evaluate(() => [['dragon', 100], ['robot', 57], ['dog', 1]].every(([id, n]) => oldGems(id) === n && battleWands(id) === 0)), 'price ÷ 10: the dragon (1000) 100 💎, the robot (570) 57, the dog (10) 1; no potions');
  check(await page.evaluate(() => { battleSave.hp.robot = 600; const g = oldGems('robot'); delete battleSave.hp.robot; return g; }) === 60, 'an old saved ❤️ 600 becomes 💎 60');
  check(await page.evaluate(() => { const g0 = gemPool(), dw = battleGems('dog') === battleGems('dragon'); shop.owned.push('robot'); const g1 = gemPool(), g2 = gemPool(); shop.owned.pop(); return dw && g1 === g0 + 57 && g2 === g1; }),
    '💎 shared: every character shows the same total; a new character adds its 💎 once');
  // the squares: 2 in a row, big; 🏆 in the upper right corner, the level in the upper left
  const sq = await page.$$eval('#battle-panel .bt-pick', bs => bs.map(b => { const r = b.getBoundingClientRect(), t = b.querySelector('.bt-tr').getBoundingClientRect(), l = b.querySelector('.bt-lv').getBoundingClientRect();
    return { top: Math.round(r.top), w: r.width, tr: r.right - t.right < 16 && t.top - r.top < 16, lv: l.left - r.left < 16 && l.top - r.top < 16, txt: b.querySelector('.bt-tr').textContent + ' ' + b.querySelector('.bt-lv').textContent }; }));
  check(sq[0].top === sq[1].top && sq[2].top > sq[0].top && sq[0].w > 120 && sq.every(q => q.tr && q.lv), `the squares: 2 in a row, big, 🏆 in the upper right, the level in the upper left (${JSON.stringify(sq[0])})`);
  await page.evaluate(id => { battleSave.wands[id] = 3; }, ids[1]);   // (some potions, to try the 🧪 button)
  check((await page.$eval('#battle-panel .bt-note', e => e.textContent)) === 'בחרו את הדמות שלכם לקרב\nכל 10 🏆 = עולים לרמה הבאה 🌟\nכל ניצחון = 💎 יהלום · כל 10 ניצחונות = 🧪 שיקוי קסם (עד 5)', 'the note: choose your character for the battle, and every 10 🏆 = the next level');
  { const bp = await page.evaluate(() => { const keep = shop.owned.slice(); shop.owned = SHOP_AVATARS.map(a => a.id); battlePick();
      const go = document.getElementById('battle-go').getBoundingClientRect(), list = document.querySelector('#battle-panel .bt-list'), n = document.getElementById('battle-potion-note').textContent;
      const r = { bottom: go.bottom <= innerHeight && go.bottom > innerHeight - 90, scrolls: list.scrollHeight > list.clientHeight, pot: n.includes('🧪') && n.includes('נקודה') };
      shop.owned = keep; battlePick(); return r; });
    check(bp.bottom && bp.scrolls && bp.pot, `the battle page explains the 🧪 potions, and with many characters ⚔️ stays at the bottom while they scroll (${JSON.stringify(bp)})`); }
  const total0 = await page.evaluate(() => grandTotal);
  await page.click('#battle-go');
  await page.waitForSelector('.bt-ans .btn-answer', { timeout: 5000 });
  const lead = () => page.$$eval('.pk-box', e => e.map(x => +x.dataset.lead + ':' + x.querySelector('.pk-num').textContent).join(' '));
  const foe = () => page.evaluate(() => document.querySelector('.pk-box.foe .pk-name').textContent);
  await page.waitForFunction(() => document.querySelector('.pk-text').textContent.includes('מה הפירוש'), { timeout: 8000 });
  const name = await page.evaluate(id => SHOP_AVATARS.find(a => a.id === id).name, ids[1]);
  check(await lead() === '0:0 0:0' && (await page.$$('.pk-moves .pk-move')).length === 4 && !!(await page.$('.pk-spot.foe')) && !!(await page.$('.pk-spot.me'))
    && (await page.$eval('.pk-box.me .pk-name', e => e.textContent)).includes(name) && !(await foe()).includes(name),
    `the arena: yours 🔵 near, a different one 🔴 far away (${await foe()}), the lead 0 on both, a word with 4 meanings`);
  check(await page.evaluate(() => battleLevel) === 1, 'a level 1 character: words from level 1');
  gems = await page.evaluate(() => gemPool());
  check((await page.$eval('.pk-box.me .pk-hp', e => e.textContent)) === `💎${gems}`, 'the arena: 💎 in its box');
  const answer = right => page.evaluate(async right => {
    const w = document.querySelector('.bt-q').dataset.word, words = await loadLevel(battleLevel), he = words.find(x => x.en === w).he;
    const bs = [...document.querySelectorAll('.bt-ans .btn-answer')]; (right ? bs.find(b => b.textContent === he) : bs.find(b => b.textContent !== he)).click(); }, right);
  const waitNext = () => page.waitForFunction(() => document.querySelector('#battle-result') || (document.querySelector('.bt-ans') && !document.querySelector('.bt-ans').dataset.done), { timeout: 15000 });
  await answer(false); await waitNext();
  check(await lead() === '0: 1:+1', `a wrong answer: the opponent leads by 1 - the count on its side (${await lead()})`);
  await answer(true); await waitNext();
  check(await lead() === '0:0 0:0', `a right answer: back to a tie, 0 on both (${await lead()})`);
  await answer(true); await waitNext();
  check(await lead() === '1:+1 0:' && (await page.$eval('.pk-box.me', e => e.classList.contains('lead'))), `another right answer: yours leads by 1, on its side (${await lead()})`);
  // 🧪 a potion: +1 point for yours, one a question
  const w0 = 3;
  check((await page.$eval('#battle-potion', b => b.textContent)) === `🧪${w0}` && !(await page.$eval('#battle-potion', b => b.disabled)), `a 🧪 button by the word, with the potions (${w0})`);
  await page.click('#battle-potion');
  check(await page.$('.pot-fly') !== null, 'a potion: a quick animation (the 🧪 flies to the character)');
  await new Promise(r => setTimeout(r, 500));
  check(await page.$('.pot-ring') !== null || await page.$('.pot-plus') !== null, '...then a green ring and a +1');
  const pd = await page.evaluate(() => ({ b: document.getElementById('battle-potion').textContent, dis: document.getElementById('battle-potion').disabled, faded: document.querySelectorAll('.bt-ans .faded').length }));
  check(await lead() === '2:+2 0:' && pd.b === `🧪${w0 - 1}` && pd.dis && !pd.faded, `the potion gives a point: yours leads by 2; one potion a question (${await lead()}, ${JSON.stringify(pd)})`);
  check(await page.evaluate(id => JSON.parse(localStorage.getItem('englishquiz-battle')).wands[id], ids[1]) === w0 - 1, 'the potions left are saved');
  check(await page.evaluate(() => shop.wands || 0) === 2, 'the quiz wands are not touched (the 2 a first-time player gets)');
  // 🔊 the automatic reading: a switch in the arena, the same as the one in the settings
  const autoSt = () => page.$eval('#battle-auto', b => b.getAttribute('aria-pressed') + '|' + b.textContent);
  check((await autoSt()).startsWith('true|🔊'), `the arena has a switch for reading the word aloud by itself, on (${await autoSt()})`);
  await page.click('#battle-auto');
  check((await autoSt()).startsWith('false|🔇') && await page.evaluate(() => isQuiet('battleWord') && JSON.parse(localStorage.getItem('englishquiz-settings')).quiet.battleWord === true), `a tap turns it off (the setting is saved: ${await autoSt()})`);
  await page.click('#battle-auto');
  check((await autoSt()).startsWith('true|🔊') && await page.evaluate(() => !isQuiet('battleWord')), 'another tap turns it on again');
  let rights = 0;
  const fight = async () => { for (let k = 0; k < 12 && !(await page.$('#battle-result')); k++) { await answer(true); rights++; await waitNext(); } };
  await fight();
  const res = await page.$eval('#battle-result', e => e.textContent);
  check(rights === 3 && await lead() === '5:+5 0:', `5 ahead ends the battle (3 more right answers, ${await lead()})`);
  check(res.includes(name) && res.includes('🏆 +1 (1)') && res.includes('עוד 9'), `right answers: 🔵 wins, +1 🏆, 9 more wins to level 2 ("${res}")`);
  const resLines = await page.$eval('#battle-result', e => e.innerText.split('\n').filter(Boolean));
  check(resLines.length === 6 && resLines[0].includes(name) && resLines[1] === '🏆 +1 (1)' && resLines[2].startsWith('💎 +1') && resLines[3] === '🧪 עוד 9 ניצחונות לשיקוי קסם' && resLines[4].startsWith('🪙 +1') && resLines[5].includes('עוד 9'), `the result: each sentence on its own line (${resLines.join(' | ')})`);
  check(res.includes(`💎 +1 (${gems + 1})`) && await page.evaluate(id => battleGems(id), ids[1]) === gems + 1 && (await page.$eval('.pk-box.me .pk-hp', e => e.textContent)) === `💎${gems + 1}`,
    `a win: 💎 +1 diamond (${gems} → ${gems + 1})`);
  check((await page.evaluate(() => grandTotal)) === total0 + 1 && res.includes('🪙 +1'), 'a won battle also gives 1 coin (+1 ⭐)');
  check((await page.evaluate(id => JSON.parse(localStorage.getItem('englishquiz-battle')).wins[id], ids[1])) === 1, 'the win is saved for 🔵');
  // the opponent: drawn from ALL the characters, not only yours, again every battle
  const last = await page.evaluate(() => SHOP_AVATARS[SHOP_AVATARS.length - 1].name);
  await page.evaluate(() => { window._rnd = Math.random; Math.random = () => 0.9999; });
  await page.click('#battle-again');
  await page.waitForSelector('.pk-box.foe', { timeout: 5000 });
  const foe2 = await foe();
  await page.evaluate(() => { Math.random = window._rnd; });
  check(foe2.includes(last), `another battle: a new random opponent, from all the characters (even one you don't have: ${foe2})`);
  await page.waitForFunction(() => document.querySelector('.pk-text').textContent.includes('מה הפירוש'), { timeout: 8000 });
  check(await lead() === '0:0 0:0', 'another battle: the lead starts again from 0');
  // the 10th win: it levels up in the arena (a stronger look), saved; no 🧪 is given anymore
  const wb = await page.evaluate(id => { battleSave.wins[id] = 9; battleSave.won[id] = 9; setGems(9); return battleWands(id); }, ids[1]);
  await fight();
  await page.waitForSelector('#battle-result', { timeout: 15000 });
  const lv = await page.evaluate(id => ({ lv: battleLv(id), fig: !!document.querySelector('.pk-spot.me .pk-fig.lv2.up .pk-aura'), res: document.getElementById('battle-result').textContent }), ids[1]);
  check(lv.lv === 2 && lv.fig && lv.res.includes('רמה 2'), `10 wins: it levels up to 2, with a stronger look in the arena ("${lv.res}")`);
check(await page.evaluate(id => battleGems(id), ids[1]) === 10 && await page.evaluate(id => battleWands(id), ids[1]) === Math.min(5, wb + 1) && lv.res.includes('🧪'), `the 10th win: 💎 +1 and a 🧪 potion (${wb}; "${lv.res}")`);
  // 🧪 potions: one every 10 wins (counted forever), at most 5
  const pots = await page.evaluate(() => { const id = 'zzz', out = []; battleSave.wands[id] = 4;
    for (const won of [20, 21, 30]) { battleSave.won[id] = won; out.push(battlePotionWin(id) + '=' + battleWands(id)); }
    delete battleSave.wands[id]; delete battleSave.won[id]; saveBattle(); return out.join(' | '); });
  check(pots === '🧪 +1 שיקוי קסם! (5/5)=5 | 🧪 עוד 9 ניצחונות לשיקוי קסם=5 | 🧪 יש כבר 5 שיקויים – המקסימום=5', `a potion every 10 wins, never more than 5 (${pots})`);
  // 💥 special punches: each character its own; a pet one for each stage
  const pu = await page.evaluate(() => { const c = id => SHOP_AVATARS.find(a => a.id === id), o = [];
    o.push(punchOf(c('messi'), 1).name, punchOf(c('dragon'), 1).kind);
    pets.zzz = 0; for (const st of [0, 1, 2]) { pets.cat = { stage: st, fed: 0, played: 0 }; const p = punchOf(c('cat'), 1); o.push(p.kind + ':' + p.ult); } delete pets.cat; delete pets.zzz;
    const names = new Set(SHOP_AVATARS.map(a => punchOf(a, 1).name)); o.push(names.size === SHOP_AVATARS.length);
    return o.join(); });
  check(pu === 'בעיטת הגול של מסי,beam,toss:false,spin:false,beam:true,true', `every character its own special punch, a pet a new one at each stage (${pu})`);
  await page.evaluate(id => { battleSave.wins[id] = 12; }, ids[1]);
  await page.click('#battle-again');
  await page.waitForFunction(() => document.querySelector('.pk-text').textContent.includes('מה הפירוש'), { timeout: 8000 });
  check(await page.evaluate(() => battleLevel) === 2 && (await page.$eval('.pk-box.me .pk-lv', e => e.firstChild.textContent)) === 'Lv2', '12 🏆 = level 2: words from level 2, and Lv2 in its box');
  const inLv2 = await page.evaluate(async () => (await loadLevel(2)).some(x => x.en === document.querySelector('.bt-q').dataset.word));
  check(inLv2, 'the question word is a level 2 word');
  // a potion at 4 ahead wins the battle
  await page.evaluate(id => { battleSave.wands[id] = 2; }, ids[1]);
  for (let k = 0; k < 4; k++) { await answer(true); await waitNext(); }
  await page.click('#battle-potion');
  await page.waitForSelector('#battle-result', { timeout: 15000 });
  check(await lead() === '5:+5 0:', `at 4 ahead a potion makes 5: the battle is won (${await lead()})`);
  await page.evaluate(id => { battleSave.wins[id] = 12; }, ids[1]);
  await page.click('#battle-again');
  await page.waitForFunction(() => document.querySelector('.pk-text').textContent.includes('מה הפירוש'), { timeout: 8000 });
  // a loss: -1 🏆, the level stays
  const lose = async () => { for (let k = 0; k < 15 && !(await page.$('#battle-result')); k++) { await answer(false); await waitNext(); } };
  await lose();
  const lost = await page.evaluate(id => ({ w: battleWins(id), lv: battleLv(id), res: document.getElementById('battle-result').textContent }), ids[1]);
  check(lost.w === 11 && lost.lv === 2 && lost.res.includes('−1') && await lead() === '0: 5:+5', `losing as 🔵 (the opponent 5 ahead): 🏆 −1 (12 → ${lost.w}), the level stays 2 ("${lost.res}")`);
  // the looks: up to level 10, more and more around it
  const looks = await page.evaluate(() => [1, 3, 4, 6, 7, 8, 10].map(l => { const f = battleFig(SHOP_AVATARS[0], l); return l + ':' + ['.pk-spark', '.pk-arm', '.pk-fire', '.pk-orb', '.pk-crown', '.pk-star'].filter(q => f.querySelector(q)).length; }).join(' '));
  check(looks === '1:0 3:1 4:2 6:3 7:4 8:5 10:6', `every level looks stronger (${looks})`);
  check(await page.evaluate(id => { battleSave.wins[id] = 500; return battleLv(id); }, ids[1]) === 10, 'at most level 10');
  await page.evaluate(id => { battleSave.wins[id] = 10; }, ids[1]);
  await page.click('#battle-again');
  await page.waitForFunction(() => document.querySelector('.pk-text').textContent.includes('מה הפירוש'), { timeout: 8000 });
  // ← back: from a battle to choosing, from choosing to the worlds (not the main screen)
  await page.click('#house-back');
  check(!!(await page.$('#battle-panel .bt-pick')) && await vis('house-screen'), 'back from a battle: to choosing the characters');
  check((await page.$eval(`.bt-pick[data-id="${ids[1]}"]`, b => b.textContent)).includes('Lv2'), 'the choice list shows its level');
  await page.click('#house-back');
  check(await vis('house-screen') && await vis('house-menu') && !(await vis('battle-panel')), 'back from choosing: to the two squares');
  await page.click('#house-go-battle'); await page.click('#battle-go');
  await page.waitForSelector('.pk-field', { timeout: 5000 });
  // one history entry per step back, all added during the taps (an entry added after a back would be skipped by Chrome's back button)
  const hist = () => page.evaluate(() => ({ eq: history.state && history.state.eq, len: history.length }));
  const h0 = await hist();
  check(h0.eq === 3, `in a battle there are 3 steps back in the history (${JSON.stringify(h0)})`);
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !!document.querySelector('#battle-panel .bt-pick'), { timeout: 5000 });
  await new Promise(r => setTimeout(r, 300));
  const h1 = await hist();
  check(await vis('house-screen') && h1.eq === 2 && h1.len === h0.len, `the phone's back button does the same (a battle: back to choosing), and adds no new entry (${JSON.stringify(h1)})`);
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => houseView === 'menu', { timeout: 5000 });
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => getComputedStyle(document.getElementById('home-screen')).display !== 'none', { timeout: 5000 });
  check((await hist()).len === h0.len, 'back, back, back: the squares, then the home screen - with the entries added at the start');
  await page.evaluate(() => { showHouse(); }); await page.click('#house-go-battle');
  await page.click('#house-back');
  await page.click('#house-back');
  check(!(await vis('house-screen')) && await vis('home-screen'), 'back from the two squares: the home screen');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// 🛍️ the upgrades store: things for your characters (hats, glasses...), bought with the character's 💎
// 🤝 playing with a friend: two phones (two pages) share a fake cloud here in the test; one invites, the other gets the invitation
async function testGroup() {
  console.log('\n[group] 👥 a group game: up to 3 friends, the first right answer gets the point, each one who lost gives 10 coins to the winner');
  const store = {}; let nid = 0;
  const people = [['test', 'u1'], ['test2', 'u2'], ['test6', 'u3']];
  const pages = [await openPage(), await openPage(), await openPage()];
  for (const [k, page] of pages.entries()) {
    const [me, uid] = people[k], friendsOf = people.filter((_, j) => j !== k);
    await page.exposeFunction('__gCreate', (host, uids, data) => {
      const id = 'g' + (++nid);
      store[id] = { ...data, host, p: [host, ...uids], names: { ...data.names, [host]: data.hostName }, acc: { [host]: 1 }, rd: { [host]: data.hostRead }, state: 'invite', at: Date.now() };
      return id;
    });
    await page.exposeFunction('__gSet', (id, patch) => {   // (a key "a.b" changes only that part, as in Firestore)
      const d = store[id]; if (!d) throw new Error('no such game');
      for (const [key, v] of Object.entries(patch)) { const ks = key.split('.'); let o = d; for (const x of ks.slice(0, -1)) o = o[x] = o[x] || {}; o[ks.at(-1)] = v; }
      return true;
    });
    await page.exposeFunction('__gDel', id => { delete store[id]; return true; });
    await page.exposeFunction('__gGet', id => store[id] || null);
    await page.exposeFunction('__gInv', u => Object.entries(store).filter(([, d]) => d.p.includes(u) && d.host !== u && d.state === 'invite').map(([id, d]) => ({ id, ...d })));
    await page.evaluate((me, uid, fr) => {
      speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 20); speechSynthesis.cancel = () => {};
      window.cloud = { sync() {}, claim: async () => 'ok', top: async () => [], search: async () => [], online: async () => [],
        friends: async names => names.map(n => { const f = fr.find(x => x[0] === n); return { name: n, uid: f ? f[1] : '', online: !!f, points: 1 }; }),
        duelInvite: async () => 'x', duelSet: async () => true, duelDelete: async () => true, duelWatch: () => () => {},
        myUid: async () => uid,
        groupCreate: async (uids, data) => ({ id: await __gCreate(uid, uids, data), uid }),
        groupSet: (id, p) => __gSet(id, p), groupDelete: id => __gDel(id),
        groupWatch: (id, cb) => { let last = '?'; const t = setInterval(async () => { const d = await __gGet(id); const s = JSON.stringify(d); if (s !== last) { last = s; cb(d && JSON.parse(s)); } }, 120); return () => clearInterval(t); } };
      setInterval(async () => groupInvited(await __gInv(uid)), 250);
      grandTotal = 100; localStorage.setItem(TOTAL_KEY, '100');
      setPlayerName(me); friends = fr.map(x => x[0]); saveFriends(); showHome();
    }, me, uid, friendsOf);
  }
  const [p1, p2, p3] = pages;
  const until = async (page, fn, arg, ms = 8000) => { try { await page.waitForFunction(fn, { timeout: ms, polling: 100 }, arg); return true; } catch (e) { return false; } };
  // the host: the 👥 button, choose both friends, then a game
  await p1.click('#home-duel');
  await until(p1, () => document.getElementById('duel-group'));
  await p1.click('#duel-group');
  check(await until(p1, () => document.querySelectorAll('#group-friends .dl-go').length === 2) && await p1.$eval('#group-games .dl-game', b => b.disabled),
    'the 👥 page: the online friends to choose from; the games wait until a friend is chosen');
  for (const k of [0, 1]) { await p1.evaluate(k => document.querySelectorAll('#group-friends .dl-go')[k].click(), k); await until(p1, k => document.querySelectorAll('#group-friends .dl-go.picked').length === k + 1, k); }
  const games = await p1.$$eval('#group-games .dl-game', bs => bs.map(b => b.dataset.game + (b.disabled ? '-' : '')).join());
  check(games === 'listen,truefalse,picture,missing,memory', `both chosen: the 4 question games and memory can be played (${games})`);
  await p1.click('#group-games .dl-game[data-game="truefalse"]');
  check(await until(p1, () => document.querySelectorAll('#group-status li').length === 2), 'the invitation is sent: each friend\'s answer shows');
  // the friends get the invitation, with the names of the others
  for (const p of [p2, p3]) check(await until(p, () => document.querySelector('#group-ask')), 'the friend gets a question: join the group game?');
  check((await p2.$eval('#group-ask', e => e.textContent)).includes('test') && (await p2.$eval('#group-ask', e => e.textContent)).includes('test6'), 'it says who invites and who else plays');
  for (const p of [p2, p3]) await p.evaluate(() => [...document.querySelectorAll('#group-ask button')].find(b => b.textContent.includes('להצטרף')).click());
  // everyone joined: it starts by itself, with a board of 3
  for (const p of pages) check(await until(p, () => document.querySelectorAll('#group-board .dl-gp').length === 3, null, 10000), 'everyone answered: the game starts by itself, a board with the 3 players');
  check((await p1.$eval('#duel-stake', e => e.textContent)).includes('20'), 'the winner gets 10 coins from each one who lost (2 x 10)');
  // test2 answers right first every time: a point each time, 5 wins
  for (let n = 1; n <= 5; n++) {
    const ok = await until(p2, n => window.duel && duel.round2 === n && document.querySelector('#duel-panel .bt-ans button:not(:disabled)'), n, 10000);
    if (!ok) { check(false, `question ${n} came`); break; }
    const id = Object.keys(store).find(k => store[k].state === 'play' || store[k].state === 'end');
    const right = store[id].r.ans;
    if (n === 1) {   // test6 answers wrong first: no point for anyone for that, the round goes on
      await until(p3, n => window.duel && duel.round2 === n, n);
      await p3.evaluate(r => [...document.querySelectorAll('#duel-panel .bt-ans button')].find(b => b.textContent !== r).click(), right);
      await new Promise(r => setTimeout(r, 400));
      check(!store[id].res, 'a wrong answer only locks that player out of the question: the round goes on');
    }
    await p2.evaluate(r => [...document.querySelectorAll('#duel-panel .bt-ans button')].find(b => b.textContent === r).click(), right);
    check(await until(p1, n => window.duel && duel.res === n, n, 6000), `question ${n}: the first right answer ends it`);
  }
  for (const p of pages) await until(p, () => document.getElementById('duel-result'), null, 8000);
  const end = await Promise.all(pages.map(p => p.evaluate(() => ({ coins: grandTotal, res: document.getElementById('duel-result')?.textContent || '', sc: [...document.querySelectorAll('#group-board .dl-gsc')].map(e => e.textContent).join() }))));
  check(end[1].coins === 120 && end[1].res.includes('ניצח'), `the winner gets 10 coins from each of the 2 who lost (${end[1].coins}: ${end[1].res})`);
  check(end[0].coins === 90 && end[2].coins === 90, `each one who lost gives 10 coins (${end[0].coins}, ${end[2].coins})`);
  check(end[0].sc === '0,5,0', `the board: 5 points to the winner (${end[0].sc})`);
  // 🔁 again with the same friends: test6 can't now, test2 joins - it starts with the two; test2 leaves in the middle: test wins
  await p1.click('#group-rematch');
  for (const p of [p2, p3]) await until(p, () => document.querySelector('#group-ask'));
  await p3.evaluate(() => document.querySelector('#group-ask [data-cancel]').click());
  check(await until(p1, () => document.querySelector('#group-status')?.textContent.includes('לא יכול')), 'the host sees who cannot play now');
  await p2.evaluate(() => [...document.querySelectorAll('#group-ask button')].find(b => b.textContent.includes('להצטרף')).click());
  check(await until(p1, () => document.querySelectorAll('#group-board .dl-gp').length === 2, null, 10000), 'everyone answered: it starts with the ones who joined (2)');
  await until(p2, () => document.querySelectorAll('#group-board .dl-gp').length === 2);
  await p2.evaluate(() => duelMenu());   // (test2 leaves)
  check(await until(p1, () => document.getElementById('duel-result')?.textContent.includes('יצאו'), null, 8000), 'the others left: the one still playing wins');
  const left = await Promise.all([p1, p2].map(p => p.evaluate(() => grandTotal)));
  check(left[0] === 100 && left[1] === 110, `leaving in the middle gives your 10 coins to the winner (${left})`);
  // 🃏 memory in a group: in turns, in the order they joined (the host first); not a pair = the next one's turn
  await p1.evaluate(() => { groupSel = null; duelMenu(); });
  await until(p1, () => document.getElementById('duel-group'));
  await p1.click('#duel-group');
  await until(p1, () => document.querySelectorAll('#group-friends .dl-go').length === 2);
  for (const k of [0, 1]) { await p1.evaluate(k => document.querySelectorAll('#group-friends .dl-go')[k].click(), k); await until(p1, k => document.querySelectorAll('#group-friends .dl-go.picked').length === k + 1, k); }
  await p1.click('#group-games .dl-game[data-game="memory"]');
  for (const p of [p2, p3]) { await until(p, () => document.querySelector('#group-ask')); await p.evaluate(() => [...document.querySelectorAll('#group-ask button')].find(b => b.textContent.includes('להצטרף')).click()); }
  for (const p of pages) check(await until(p, () => document.querySelectorAll('#duel-mem .mem-card').length === 14, null, 10000), 'group memory: everyone sees the same board of 14 cards (7 pairs)');
  const mid = Object.keys(store).find(k => store[k].game === 'memory' && store[k].mem), mem = () => store[mid].mem;
  check(mem().turn === 'u1' && await p1.$eval('#group-board .dl-gp.me', e => e.classList.contains('turn')) && await p2.$eval('#duel-panel .pk-text', e => e.textContent === '🃏 test' && e.classList.contains('mem-turn') && !e.classList.contains('mine'))
    && await p1.$eval('#duel-panel .pk-text', e => e.textContent === '🃏 test' && e.classList.contains('mine')),
    'the host plays first: their row lights up, and the others see whose turn it is');
  check(await p2.$$eval('#duel-mem .mem-card', bs => bs.every(b => b.disabled)), 'not your turn: the cards can\'t be turned');
  const flip = async (page, i) => { await until(page, i => { const b = document.querySelector(`#duel-mem .mem-card[data-i="${i}"]`); return b && !b.disabled; }, i); await page.evaluate(i => document.querySelector(`#duel-mem .mem-card[data-i="${i}"]`).click(), i); };
  const cards = mem().cards, pairOf = i => cards.findIndex((c, j) => j !== i && c.k === cards[i].k), notPair = cards.findIndex((c, j) => j > 0 && c.k !== cards[0].k);
  await flip(p1, 0); await flip(p1, notPair);
  check(await until(p1, () => true) && await until(p2, () => window.duel && duel.data.mem && duel.data.mem.turn === 'u2', null, 6000), 'not a pair: the next one\'s turn (test2)');
  // test2 finds 4 pairs: 4 > 0 + the 3 left - nobody can catch up, test2 wins
  const done = new Set();
  for (let n = 0; n < 4; n++) {
    const i = cards.findIndex((c, j) => !done.has(j)), j = pairOf(i); done.add(i); done.add(j);
    await flip(p2, i); await flip(p2, j);
    if (n === 0) check(await until(p2, () => document.querySelector('#group-board .dl-gp.me .dl-gsc')?.textContent === '1', null, 6000) && mem().turn === 'u2', 'a pair: a point, and the same player turns again');
  }
  for (const p of pages) await until(p, () => document.getElementById('duel-result'), null, 10000);
  const mend = await Promise.all(pages.map(p => p.evaluate(() => ({ coins: grandTotal, res: document.getElementById('duel-result')?.textContent || '' }))));
  check(store[mid].win === 'u2' && mend[1].res.includes('ניצח') && mend[1].coins === 130, `4 pairs and nobody can catch up: test2 wins, +10 from each (${mend[1].coins}: ${mend[1].res})`);
  check(mend[0].coins === 90 && mend[2].coins === 80, `each one who lost gives 10 coins (${mend[0].coins}, ${mend[2].coins})`);
  for (const p of pages) check(!p.pageErrors.length, `no page errors (${p.pageErrors.join(' | ')})`);
  for (const p of pages) await p.close();
}
async function testDuel() {
  console.log('\n[duel] 🤝 playing with a friend: an online friend, a game, an invitation; 5 seconds a question, the first answer stops the time');
  const store = {}; let nid = 0;
  const pages = [await openPage(), await openPage()];
  const setup = async (page, me, uid, friend, fuid, av) => {
    await page.exposeFunction('__dCreate', d => { const id = 'd' + (++nid); store[id] = d; return id; });
    await page.exposeFunction('__dSet', (id, p) => { if (!store[id]) throw new Error('no such duel'); Object.assign(store[id], p); return true; });
    await page.exposeFunction('__dDel', id => { delete store[id]; return true; });
    await page.exposeFunction('__dGet', id => store[id] || null);
    await page.exposeFunction('__dInv', u => Object.entries(store).filter(([, d]) => d.b === u && d.state === 'invite').map(([id, d]) => ({ id, ...d })));
    await page.evaluate((me, uid, friend, fuid, av) => {
      speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 20); speechSynthesis.cancel = () => {};
      window.fOn = true; window.asks = 0;
      window.cloud = { sync() {}, claim: async () => 'ok', top: async () => [], search: async () => [],
        friends: async names => { asks++; return names.map(n => ({ name: n, uid: n === friend ? fuid : '', online: n === friend && fOn, points: 10, avatar: n === friend ? 'robot' : '' })); },
        online: async () => window.onlineNow || [],
        duelInvite: (to, data) => __dCreate({ ...data, a: uid, b: to, state: 'invite', at: Date.now() }),
        duelSet: (id, p) => __dSet(id, p), duelDelete: id => __dDel(id),
        duelWatch: (id, cb) => { let last = '?'; const t = setInterval(async () => { const d = await __dGet(id); const s = JSON.stringify(d); if (s !== last) { last = s; cb(d); } }, 120); return () => clearInterval(t); } };
      setInterval(async () => duelInvited(await __dInv(uid)), 250);
      shop.owned = av.split(','); shop.avatar = shop.owned[0]; saveShop(); setPlayerName(me); friends = [friend]; saveFriends(); showHome();
    }, me, uid, friend, fuid, av);
  };
  const [p1, p2] = pages;
  await setup(p1, 'test', 'u1', 'test2', 'u2', 'dog');
  await setup(p2, 'test2', 'u2', 'test', 'u1', 'dragon,dog');
  const vis = (page, id) => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const until = async (page, fn, arg, ms = 8000) => { try { await page.waitForFunction(fn, { timeout: ms, polling: 100 }, arg); return true; } catch (e) { return false; } };
  const sq = await p1.$$eval('#house-menu .h-sq', bs => bs.map(b => b.id).join());
  check(sq === 'house-go-world,house-go-battle,house-go-gear,house-go-pets', `the characters' page keeps its 4 squares (${sq})`);
  // 🤝 the square on the home screen: the friends, the online ones can be chosen; checked again every 5 seconds
  const hm = await p1.evaluate(() => { showHome(); return { pic: document.querySelector('#home-duel .hs-pic').textContent, gems: !!document.getElementById('menu-gems'), want: battleGems(shop.avatar) }; });
  check(hm.pic === '🆚' && !hm.gems, `the home screen: a 🆚 competition square, no 💎 on its bar (${hm.pic})`);
  await p1.evaluate(() => houseMode('world'));
  check(await p1.$eval('#house-stars', e => e.textContent) === `💎 ${hm.want}`, 'the worlds page shows the 💎 at the top, not the ⭐');
  await p1.evaluate(() => { showHome(); fOn = false; });
  await p1.click('#home-duel');
  check(await until(p1, () => document.querySelector('#duel-friends .dl-go')) && await p1.$eval('#duel-friends .dl-go', b => b.disabled) && (await p1.$eval('#house-title', e => e.textContent)).includes('משחק נגד חבר')
    && !(await vis(p1, 'house-body')), 'the 🤝 square on the home screen: the friends list; a friend who is not online can\'t be chosen');
  const a0 = await p1.evaluate(() => asks), t0 = Date.now();
  await p1.evaluate(() => { fOn = true; });
  check(await until(p1, () => document.querySelector('#duel-friends li.on .dl-go:not(:disabled)'), null, 7000) && Date.now() - t0 > 1000 && await p1.evaluate(() => asks) > a0,
    `a friend who comes online meanwhile shows up by itself (checked again every 5 seconds: ${Date.now() - t0}ms)`);
  const fav = await p1.$eval('#duel-friends li.on .dl-av', e => ({ t: e.title, img: !!e.querySelector('img'), txt: e.textContent }));
  check(fav.t === await p1.evaluate(() => SHOP_AVATARS.find(a => a.id === 'robot').name) && (fav.img || fav.txt), `the friend's character is shown next to their name (${JSON.stringify(fav)})`);
  // 🎲 a random player online now: none - it says so; some - one of them is picked, then a game is chosen as with a friend
  await p1.click('#duel-random');
  check(await until(p1, () => document.querySelector('#duel-panel .dl-msg')?.textContent.includes('אין עכשיו שחקנים מחוברים')), 'a random player: when nobody is online it says so');
  await p1.evaluate(() => { window.onlineNow = [{ name: 'test', uid: 'u1', online: true }, { name: 'זר', uid: 'u9', online: true }]; });
  await p1.click('#duel-random');
  check(await until(p1, () => document.querySelector('#duel-games') && duelFriend && duelFriend.uid === 'u9' && document.querySelector('#duel-panel .dl-wait').textContent.includes('שחקן אקראי: זר')),
    'a random player: one who is online is picked (never yourself), then the games to choose from');
  await p1.click('#duel-other');
  await until(p1, () => document.querySelector('#duel-friends .dl-go:not(:disabled)'));
  await p1.click('#duel-friends .dl-go');
  const games = await p1.$$eval('#duel-games .dl-game', bs => bs.map(b => b.dataset.game + (b.disabled ? '-' : '')).join());
  check(games === 'battle,listen,truefalse,picture,missing,memory' && (await p1.$eval('#duel-panel', e => e.textContent)).includes('עם test2'),
    `a friend chosen: the games to play with them (${games})`);
  // ✖️ a "no"
  await p1.click('[data-game="battle"]');
  check((await p1.$eval('#duel-panel', e => e.textContent)).includes('נשלחה לtest2'), 'invited: it waits for the friend');
  check(await until(p2, () => document.querySelector('#duel-ask') && document.querySelector('#duel-ask').textContent.includes('test מזמין אותך לקרב דמויות')), 'the friend gets the invitation, on top of what is open');
  await p2.click('#duel-ask [data-cancel]');
  check(await until(p1, () => document.querySelector('.dl-msg') && document.querySelector('.dl-msg').textContent.includes('לא יכול') && document.querySelector('#duel-games')),
    'a "no": the one who invited is told, and can choose a game again');
  check(await until(p1, () => true) && !Object.values(store).some(d => d.state === 'no'), `...and the turned-down invitation is removed from the cloud (${Object.values(store).map(d => d.state)})`);
  // ⚔️ a yes: the battle
  await p1.click('[data-game="battle"]');
  check(await until(p2, () => document.querySelector('#duel-ask')), 'invited again');
  // ⚔️ the one invited to a battle chooses their character in the invitation (the one in use is marked)
  const pick = () => p2.evaluate(() => ({ n: document.querySelectorAll('#duel-ask .gr-char').length, on: document.querySelector('#duel-ask .gr-char.on')?.dataset.id, name: document.querySelector('#duel-ask .dl-ask-name')?.textContent }));
  let pk = await pick();
  check(pk.n === 2 && pk.on === 'dragon' && pk.name.includes('דרקון'), `a battle invitation: your characters to choose from, the one in use marked (${JSON.stringify(pk)})`);
  await p2.click('#duel-ask .gr-char[data-id="dog"]');
  pk = await pick();
  check(pk.on === 'dog' && pk.name.includes('כלב'), `a tap chooses another one (${pk.name})`);
  await p2.evaluate(() => { pets.dog = { stage: 2, fed: 0, played: 0 }; });   // (the friend's dog grew all the way: their friend sees it grown)
  await p2.click('#duel-ask [data-ok]');
  const inArena = (page, sel = '.pk-field') => until(page, sel => document.querySelector('#duel-panel ' + sel) && getComputedStyle(document.getElementById('house-screen')).display !== 'none', sel);
  check(await inArena(p1) && await inArena(p2), 'a yes: both phones go to the arena (the friend from the home screen)');
  const names = pg => pg.$$eval('#duel-panel .pk-name > span:first-child', s => s.map(x => x.textContent).join('|'));
  check(await names(p1) === '🔵 test|🔴 test2' && await names(p2) === '🔵 test2|🔴 test', `each one sees their own character near (🔵) (${await names(p1)} / ${await names(p2)})`);
  const g0 = await p1.evaluate(() => grandTotal), gm0 = await p1.evaluate(() => battleGems('dog')), gp0 = await p2.evaluate(() => battleGems('dog'));
  await p1.evaluate(() => { battleSave.wands.dog = 1; });   // (a potion, to try it in a battle with a friend)
  let id = Object.keys(store).find(k => store[k].state === 'play');
check(store[id].bAv === 'dog' && await p2.evaluate(() => duel.A.id) === 'dog', 'the character chosen in the invitation is the one that fights');
  const grown = await p1.evaluate(() => document.querySelector('#duel-panel .pk-spot.foe .pk-pic img.pet-pic.st2')?.getAttribute('src'));
  check(store[id].bPet === 2 && grown === 'images/pets/adult-dog.png', `the friend sees your pet as it grew (stage ${store[id].bPet}: ${grown})`);
  check((await p1.$eval('#duel-stake', e => e.textContent)).includes('💎') && (await p1.$eval('#duel-panel', e => e.textContent)).length > 0, 'both have 💎: the game is on a 💎');
  const round = n => Promise.all(pages.map(pg => until(pg, n => window.duel && duel.round2 >= n && document.querySelectorAll('#duel-panel .pk-move').length >= 2, n, 9000)));
  const click = (pg, t) => pg.evaluate(t => [...document.querySelectorAll('#duel-panel .pk-move')].find(b => b.textContent === t).click(), t);
  // ⌛ nobody answers in 15 seconds: no point
  await round(1);
  check(await p1.$('#duel-timer') !== null, 'a word: 4 meanings and a 15-second timer bar');
  const t1 = Date.now();
  check(await until(p1, () => duel.res >= 1, null, 21000) && store[id].lead === 0 && Date.now() - t1 > 14500, `nobody answered in 15 seconds: no point (${Date.now() - t1}ms)`);
  // the first answer stops the time for both: right = attack, wrong = the friend attacks
  for (let n = 2; n <= 8; n++) {   // (-1, +1, then a 🧪 and right answers)
    if (store[id] && store[id].state === 'end') break;
    await round(n);
    const r = store[id].r, wrong = r.opts.find(t => t !== r.ans);
    if (n === 4) {   // 🧪 a potion in a battle with a friend: +1 for yours, on both phones
      check(await p1.$eval('#duel-potion', b => b.textContent === '🧪1' && !b.disabled), 'a battle with a friend: the 🧪 button by the word, with your potions');
      await p1.click('#duel-potion');
      check(await until(p1, () => duel.lead === 1) && await until(p2, () => duel.lead === -1 && document.querySelector('.pk-text').textContent.includes('שיקוי')) && store[id].ua === 1,
        `the potion gives a point: the lead is 1, the friend sees it (${store[id].lead})`);
      check(await p1.evaluate(() => battleWands('dog')) === 0 && await p1.$eval('#duel-potion', b => b.disabled), 'the potion is used up (one a question)');
    }
    if (n === 2) {
      const t2 = Date.now();
      await click(p2, r.ans);
      check(await p2.evaluate(() => document.querySelector('#duel-timer .dl-tfill').getAnimations()[0].playState) === 'paused', 'the first answer stops the ⏱️ at once on that phone');
      check(await until(p1, () => document.querySelector('#duel-timer .dl-tfill').getAnimations()[0].playState === 'paused' && [...document.querySelectorAll('#duel-panel .pk-move')].every(b => b.disabled), null, 3000) && Date.now() - t2 < 2500,
        `...and on the friend's phone too: the round is over, the friend can't answer (${Date.now() - t2}ms)`);
    }
    else if (n === 3) await click(p2, wrong);
    else { await click(p1, r.ans); await click(p2, wrong); }
    await until(p1, n => duel.res >= n, n, 9000);
    if (n === 2) check(store[id].lead === -1, `the first one right (test2) gets the point (lead ${store[id].lead})`);
    if (n === 3) check(store[id].lead === 0, `the first answer wrong: the point goes to the other one (lead ${store[id].lead})`);
  }
  let res = await Promise.all(pages.map(pg => until(pg, () => document.querySelector('#duel-result'), null, 10000).then(() => pg.$eval('#duel-result', e => e.textContent).catch(() => ''))));
  check(store[id] && store[id].state === 'end' && res[0].includes('test ניצח') && res[0].includes('🏆 +1') && res[1].includes('הפסיד'), `5 ahead wins: the winner gets 🏆 +1 and 💎, the other loses a 🏆 (${res.join(' / ').replace(/\n/g, ' ')})`);
  check(await p1.evaluate(() => battleWins('dog')) === 1, 'the battle counts like a battle: 🏆 1');
  const gB = await Promise.all([p1.evaluate(() => battleGems('dog')), p2.evaluate(() => battleGems('dog'))]);
  check(res[0].includes('💎 +1 מtest2') && res[1].includes('💎 −1') && gB[0] === gm0 + 1 && gB[1] === gp0 - 1, `played for a 💎: the winner takes 1 from the friend (${gB.join(' / ')}; ${res.join(' / ').replace(/\n/g, ' ')})`);
  // ⚡ another game with the same friend: true or false, first to 5 points
  await p1.click('#duel-again');
  check(await until(p1, () => document.querySelector('#duel-games')) && !store[id], '"another game": the games again (with the same friend); the last one is removed from the cloud');
  // 📷 the words from my photo instead of a level
  const PHOTO = ['cat', 'dog', 'sun', 'book', 'tree'];
  await p1.evaluate(() => localStorage.setItem('englishquiz-words', 'cat\tחתול\ndog\tכלב\nsun\tשמש\nbook\tספר\ntree\tעץ'));
  await p1.click('#duel-other'); await until(p1, () => document.querySelector('#duel-friends li.on .dl-go:not(:disabled)'));
  await p1.click('#duel-friends li.on .dl-go'); await until(p1, () => document.querySelector('#dsrc-picture'));
  check((await p1.$eval('#dsrc-picture', b => b.textContent)).includes('(5)') && await p1.$eval('#dsrc-level', b => b.classList.contains('on')), 'the games: 📚 by level (chosen) or 📷 from my photo (5 words)');
  await p1.click('#dsrc-picture');
  const ph = await p1.evaluate(() => ({ on: document.querySelector('#dsrc-picture').classList.contains('on'), pic: document.querySelector('[data-game="picture"]').disabled, tf: document.querySelector('[data-game="truefalse"]').disabled }));
  check(ph.on && ph.pic && !ph.tf, `📷 chosen; "what's in the picture" can't be played with photo words (${JSON.stringify(ph)})`);
  await p1.click('[data-game="truefalse"]');
  check(await until(p2, () => document.querySelector('#duel-ask') && document.querySelector('#duel-ask').textContent.includes('נכון או לא') && document.querySelector('#duel-ask').textContent.includes('📷')), 'the invitation says which game (and that the words are from a photo)');
  await p2.evaluate(() => { settings.reads = false; });   // (the friend doesn't read yet)
  await p2.click('#duel-ask [data-ok]');
  check(await inArena(p1, '#duel-board') && await inArena(p2, '#duel-board'), 'a game: both phones show the scoreboard');
  const nt = await Promise.all(pages.map(pg => until(pg, () => document.querySelector('#duel-timer')).then(() => pg.evaluate(() => ({ no: duel.noTime, hid: document.querySelector('#duel-timer').hidden, anim: document.querySelector('#duel-timer .dl-tfill').getAnimations().length })))));
  check(nt.every(x => x.no && x.hid && !x.anim), `the friend doesn't read: no time limit in the game, on both phones (${JSON.stringify(nt)})`);
  await p2.evaluate(() => { settings.reads = true; });
  const stk = await Promise.all(pages.map(pg => pg.$eval('#duel-stake', e => e.textContent)));
  check(stk.every(x => x.includes('🪙') && x.includes('10')), `the friend has no 💎: both see the game is on 🪙 10 coins (${stk.join(' / ')})`);
  await p2.evaluate(() => { grandTotal = 25; localStorage.setItem('englishquiz-total-points', '25'); });
  id = Object.keys(store).find(k => store[k].state === 'play');
  for (let n = 1; n <= 5; n++) {
    await round(n);
    const r = store[id].r;
    if (n === 1) check(store[id].src === 'picture' && PHOTO.includes(r.en), `📷 the words are from the photo (${r.en})`);
    if (n === 1) check(r.opts.join() === '✔️ נכון,✖️ לא נכון' && (await p1.$eval('#duel-panel .pk-ask', e => e.textContent)).includes(r.he), `true or false: the word and a meaning, 2 answers (${r.en} = ${r.he}: ${r.ans})`);
    await click(n === 2 ? p2 : p1, n === 2 ? r.opts.find(t => t !== r.ans) : r.ans);
    await until(p1, n => duel.res >= n, n, 9000);
  }
  const sc = await p1.$$eval('#duel-board .dl-sc', e => e.map(x => x.textContent).join(':'));
  check(sc === '5:0', `the scoreboard counts the points; a wrong first answer gives the friend the point (${sc})`);
  res = await Promise.all(pages.map(pg => until(pg, () => document.querySelector('#duel-result'), null, 10000).then(() => pg.$eval('#duel-result', e => e.textContent).catch(() => ''))));
  check(store[id].state === 'end' && res[0].includes('test ניצח') && res[0].includes('5 : 0') && res[1].includes('test ניצח'),
    `first to 5 points wins (${res.join(' / ').replace(/\n/g, ' ')})`);
  check(await p1.evaluate(() => battleWins('dog')) === 1, 'a game doesn\'t change the characters\' 🏆');
  const gm = await p1.evaluate(() => ({ g: battleGems('dog'), t: grandTotal, badge: document.getElementById('house-stars').textContent }));
  const t2 = await p2.evaluate(() => grandTotal);
  check(res[0].includes('🪙 +10') && !res[0].includes('💎') && res[1].includes('🪙 −10') && !res[1].includes('💎') && gm.g === gm0 + 1 && gm.t === g0 + 11 && t2 === 15,
    `on coins: no 💎 for anyone; the winner gets 🪙 10, the one who lost loses 10 (💎 ${gm0} → ${gm.g}, ⭐ ${g0} → ${gm.t}; the friend 25 → ${t2})`);
  check(gm.badge === `💎 ${gm.g}`, `the badge at the top shows the character's 💎, not the ⭐ (${gm.badge})`);
  // 🔁 a rematch, both asking at the same moment: one game, the same one
  await Promise.all([p1.click('#duel-rematch'), p2.click('#duel-rematch')]);
  for (const pg of [p1, p2]) {   // (when one request arrived just before the other tap, that phone has the question open: the tap beside it was not a "no")
    await until(pg, () => document.querySelector('#duel-ask') || document.querySelector('#duel-panel #duel-board'), null, 2500);
    await pg.evaluate(() => { const a = document.querySelector('#duel-ask [data-ok]'); if (a) a.click(); });
  }
  check(await inArena(p1, '#duel-board') && await inArena(p2, '#duel-board'), 'a rematch, both tapped it: both are in the game again');
  const plays = Object.values(store).filter(d => d.state === 'play');
  check(plays.length === 1 && plays[0].game === 'truefalse' && !(await p1.$('#duel-ask')) && !(await p2.$('#duel-ask')), `...one game, the same kind, no question asked (${plays.map(d => d.game)})`);
  // 🏃 leaving in the middle: the friend wins
  await p2.evaluate(() => houseBack());
  check(await until(p2, () => document.querySelector('[data-dialog] [data-ok]')), 'back in the middle of a game asks first');
  await p2.click('[data-dialog] [data-ok]');
  check(await until(p1, () => document.querySelector('#duel-result') && document.querySelector('#duel-result').textContent.includes('יצא מהמשחק'), null, 8000), 'the friend left: you win');
  check(await until(p2, () => document.querySelector('#duel-games'), null, 3000), 'the one who left is back at the games (with the same friend)');
  // 🔁 a rematch only one asks for: the friend is asked
  const keepW = await p1.evaluate(() => { const w = localStorage.getItem('englishquiz-words'), g = gameSrc; localStorage.removeItem('englishquiz-words'); gameSrc = 'picture'; return [w, g]; });   // (📷 photo words chosen on the games page, but none there)
  await p1.evaluate(() => { window.__clk = []; document.addEventListener('click', e => __clk.push(e.target.id || e.target.className || e.target.tagName), true); });
  await p1.click('#duel-rematch');
  const reSrc = Object.values(store).find(d => d.state === 'invite')?.src;
  await p1.evaluate(([w, g]) => { if (w != null) localStorage.setItem('englishquiz-words', w); gameSrc = g; }, keepW);
  const reWhy = reSrc === 'level' ? '' : await p1.evaluate(() => JSON.stringify({ clicked: __clk, duel: duel && { me: duel.me, id: duel.id, over: duel.over, arena: duel.arena }, pending: duelPending.map(x => [x.id, x.a, x.state]), panel: document.getElementById('duel-panel').textContent.slice(0, 150) }));   // (it fails now and then, only on GitHub: this tells why)
  check(reSrc === 'level', `a rematch never asks for photo words when there are too few: the levels' words (src: ${reSrc}) ${reWhy}`);
  check((await p1.$eval('#duel-panel', e => e.textContent)).includes('משחק חוזר'), 'a rematch: an invitation to the same game is sent');
  check(await until(p2, () => document.querySelector('#duel-ask') && document.querySelector('#duel-ask').textContent.includes('test רוצה משחק חוזר')), 'the friend is asked: a rematch');
  await p2.click('#duel-ask [data-cancel]');
  check(await until(p1, () => document.querySelector('.dl-msg') && document.querySelector('#duel-games')), 'a "no" to the rematch: back at the games with the same friend');
  // ⚔️ a battle is on a 💎: without one (you or the friend) it can't be played
  await p1.evaluate(() => { setGems(0); duelGames(); });
  const nb = await p1.$eval('[data-game="battle"]', b => ({ d: b.disabled, t: b.textContent }));
  check(nb.d && nb.t.includes('אין 💎') && nb.t.includes('אי אפשר'), `your character has no 💎: the battle can't be chosen, and it says why (${nb.t})`);
  await p1.evaluate(() => { setGems(2); duelGames(); });
  const g2 = await p2.evaluate(() => { const g = gemPool(); setGems(0); return g; });
  await p1.click('[data-game="battle"]');
  check(await until(p1, () => document.querySelector('.dl-msg') && document.querySelector('.dl-msg').textContent.includes('אין יהלומים') && document.querySelector('#duel-games'), null, 8000)
    && !(await p2.$('#duel-ask')), 'the friend has no 💎: no battle - the one who invited is told it cannot be played because of that');
  await p2.evaluate(g => setGems(g), g2);
  // 🃏 memory: one board, in turns; a pair = a point and another turn, not a pair = the friend's turn
  await p1.click('[data-game="memory"]');
  await until(p2, () => document.querySelector('#duel-ask'));
  await p2.click('#duel-ask [data-ok]');
  check(await inArena(p1, '#duel-mem') && await inArena(p2, '#duel-mem'), 'memory: both phones show the same board of cards');
  id = Object.keys(store).find(k => store[k].state === 'play');
  const M = () => store[id].mem, P = M().cards.length / 2;
  const ml = await p2.$$eval('#duel-mem-list .mem-pair', rs => rs.map(x => x.textContent));
  check(ml.length === 5 && ml.every(x => x.includes(' – ')), `memory with a friend: the words and their meanings are written above the cards, as in the game alone (${ml.join(', ')})`);
  check(P === 5 && M().cards.filter(c => c.en).length === P, `an odd number of pairs (5 photo words: 5 pairs), each an English word and its meaning (${P})`);
  const flip = async (pg, i) => {
    await until(pg, i => { const b = document.querySelector(`#duel-mem [data-i="${i}"]`); return b && !b.disabled; }, i, 5000);
    await pg.click(`#duel-mem [data-i="${i}"]`);
    await until(pg, i => duel.data.mem.open.includes(i), i, 5000);
  };
  const who = () => M().turn === 'a' ? [p1, p2] : [p2, p1];
  let [tp, op] = who(), t0m = M().turn;
  const en = await Promise.all([tp, op].map(pg => pg.$$eval('#duel-mem .mem-card', bs => bs.filter(b => !b.disabled).length)));
  check(en[0] === 2 * P && en[1] === 0 && await tp.$eval('.dl-side.me', e => e.classList.contains('turn')) && await op.$eval('.dl-side.foe', e => e.classList.contains('turn')),
    `only the one whose turn it is can turn cards, both see whose turn it is (${en.join(' / ')})`);
  // not a pair: the turn passes
  const cs = M().cards, c0 = 0, b0 = cs.findIndex(c => c.k !== cs[0].k);
  await flip(tp, c0);
  check(await until(op, t => [...document.querySelectorAll('#duel-mem .mem-card.open')].some(b => b.textContent === t), cs[c0].t, 4000), `a turned card shows on the friend's phone too (${cs[c0].t})`);
  await flip(tp, b0);
  check(await until(p1, t => duel.data.mem.turn !== t && duel.data.mem.open.length === 0, t0m, 5000) && (store[id].sa || 0) + (store[id].sb || 0) === 0, "not a pair: the cards turn back and it is the friend's turn, no point");
  // pairs: a point each and another turn, until more than half the pairs
  [tp, op] = who();
  const pts0 = M().turn, nm = pts0 === 'a' ? 'test' : 'test2';
  for (let k = 0; k < 3; k++) {
    const pair = M().cards.map((c, i) => [c, i]).filter(([c]) => c.k === k).map(([, i]) => i), n0 = M().n;
    await flip(tp, pair[0]); await flip(tp, pair[1]);
    await until(p1, n0 => duel.data.mem.n >= n0 + 3, n0, 5000);
    if (k === 0) check(store[id]['s' + pts0] === 1 && M().turn === pts0 && M().done.length === 2 && await until(op, () => document.querySelectorAll('#duel-mem .mem-card.done').length === 2, null, 3000),
      `a pair: a point, it stays found on both phones, and the same player turns again (${store[id].sa}:${store[id].sb})`);
  }
  res = await Promise.all(pages.map(pg => until(pg, () => document.querySelector('#duel-result'), null, 10000).then(() => pg.$eval('#duel-result', e => e.textContent).catch(() => ''))));
  check(store[id].state === 'end' && store[id].win === pts0 && res.every(t => t.includes(nm + ' ניצח')) && res.some(t => t.includes('3 : 0')),
    `more than half the pairs (3 of 5) wins (${res.join(' / ').replace(/\n/g, ' ')})`);
  await p1.click('#duel-again');
  await until(p1, () => document.querySelector('#duel-games'));
  // 👂 listening
  await p1.click('[data-game="listen"]');
  await until(p2, () => document.querySelector('#duel-ask'));
  await p2.click('#duel-ask [data-ok]');
  await inArena(p1, '#duel-board'); await inArena(p2, '#duel-board');
  await round(1);
  check(await p1.$('#duel-panel .dl-hear') !== null && (await p1.$$('#duel-panel .pk-move')).length === 4, 'listening: a big 🔊 and 4 English words');
  // ← back: a game (asks first) → the games → the friends → the home screen
  await p1.evaluate(() => houseBack());
  await until(p1, () => document.querySelector('[data-dialog] [data-ok]'));
  await p1.click('[data-dialog] [data-ok]');
  const games2 = await until(p1, () => document.querySelector('#duel-games'), null, 3000);
  await p1.evaluate(() => houseBack());
  const step = await p1.evaluate(() => !!document.querySelector('#duel-friends'));
  await p1.evaluate(() => houseBack());
  check(games2 && step && await vis(p1, 'home-screen'), 'back: from a game to the games, to the friends, and from there to the home screen');
  check(await until(p2, () => document.querySelector('#duel-result') && document.querySelector('#duel-result').textContent.includes('יצא מהמשחק'), null, 8000), '(the friend sees you left)');
  for (const pg of pages) { check(pg.pageErrors.length === 0, `no page errors${pg.pageErrors.length ? ': ' + pg.pageErrors.join('; ') : ''}`); await pg.close(); }
}
// 🥚 pets that grow: eggs (free for a character you have, or bought with 🪙), food and play (🪙) grow them baby → young → grown
async function testPets() {
  console.log('\n[pets] 🥚 pets: hatch an egg, feed and play, grow up a stage');
  const page = await openPage();
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  const until = async (fn, ms = 9000) => { try { await page.waitForFunction(fn, { timeout: ms, polling: 100 }); return true; } catch (e) { return false; } };
  await page.evaluate(() => { shop.owned = ['dog', 'dragon']; shop.avatar = 'dragon'; saveShop(); grandTotal = 2000; localStorage.setItem(TOTAL_KEY, '2000'); showHouse(); });
  const sq = await page.$$eval('#house-menu .h-sq', bs => bs.map(b => b.getBoundingClientRect()).map(r => Math.round(r.width)));
  check(await vis('house-go-pets') && sq.length === 4 && sq.every(w => Math.abs(w - sq[0]) <= 1), `the characters' page has a 🥚 pets square: 4 squares of the same size (${sq})`);
  await page.click('#house-go-pets');
  const c = await page.evaluate(() => ({ title: document.getElementById('house-title').textContent, n: document.querySelectorAll('.pt-card').length, all: PET_LIST.length, badge: document.getElementById('house-stars').textContent,
    dragon: document.querySelector('.pt-card[data-id="dragon"]').className + '|' + document.querySelector('.pt-card[data-id="dragon"] .pt-card-tag').textContent,
    rabbit: document.querySelector('.pt-card[data-id="rabbit"]').className + '|' + document.querySelector('.pt-card[data-id="rabbit"] .pt-card-tag').textContent,
    img: document.querySelector('.pt-card[data-id="rabbit"] img').getAttribute('src'), world: getComputedStyle(document.getElementById('house-body')).display }));
  check(await vis('pets-panel') && c.title.includes('חיות מחמד') && c.n === c.all && c.n >= 23 && c.world === 'none' && c.badge === '🪙 2000', `it opens the pets: all ${c.all} of them, the coins on top (${c.title} ${c.n} ${c.badge})`);
  check(c.dragon.includes('ready') && c.dragon.includes('לבקוע') && c.rabbit.includes('can') && c.rabbit.includes('🪙 30') && c.img === 'images/pets/egg-rabbit.png', `a character you have: its egg is ready to hatch; another: an egg for its price (${c.dragon} / ${c.rabbit})`);
  const ord = await page.evaluate(() => { const c = [...document.querySelectorAll('.pt-card')].map(b => b.dataset.id); return c.join() === SHOP_AVATARS.map(x => x.id).filter(i => c.includes(i)).join() ? '' : c.join(); });
  check(!ord, 'the pets are in the same order as the characters in the store' + (ord ? ` (${ord})` : ''));
  const cost = await page.evaluate(() => ['dog', 'owl', 'dragon', 'ninja'].map(id => petFoodCost(id) + '/' + petToyCost(id)).join() + '|' + !document.querySelector('.pt-card-cost'));
  check(cost === '2/3,15/30,50/100,110/220|true', `a meal and a play cost by the character's price: dog, owl, dragon, ninja (${cost})`);
  const loaded = await page.evaluate(() => Promise.all([...document.querySelectorAll('.pt-card img')].map(i => i.decode().then(() => i.naturalWidth > 0, () => false))));
  check(loaded.every(Boolean), 'all the egg pictures load');
  // 🗝️ allChars (set by hand in the database): everything open and grown, with nothing added to what was really bought
  const allOn = await page.evaluate(() => { const real = JSON.stringify([shop.owned, pets, grandTotal]); setAllChars(true); petsMenu();
    const r = { cards: [...document.querySelectorAll('.pt-card')].every(b => b.classList.contains('mine') && /images\/pets\/adult-/.test(b.querySelector('img').src)), have: SHOP_AVATARS.every(a => hasChar(a.id)), gems: battleGems('dog') };
    petPage('rabbit'); r.looks = [...document.querySelectorAll('.pt-look')].map(b => b.disabled ? '-' : '+').join('');
    document.querySelector('.pt-look[data-look="0"]').click(); r.baby = petStageOf('rabbit');
    openShop(); r.shop = [...document.querySelectorAll('#shop-avatars .shop-item, #shop-soccer .shop-item')].every(b => /owned|active/.test(b.className)); r.themes = document.querySelectorAll('#shop-themes .owned').length;
    document.querySelector('#shop-soccer [data-id="messi"]').click(); r.use = shop.avatar;
    r.same = JSON.stringify([shop.owned, pets, grandTotal]) === real; r.kept = localStorage.getItem('englishquiz-all-chars'); return r; });
  check(allOn.cards && allOn.have && allOn.looks === '+++' && allOn.baby === 0 && allOn.shop && allOn.themes === 0 && allOn.use === 'messi' && allOn.same && allOn.kept === '1', `🗝️ allChars: every character is open and grown, every look can be chosen, and nothing real is changed (${JSON.stringify(allOn)})`);
  const allOff = await page.evaluate(() => { setAllChars(false); const r = { av: shop.avatar, rabbit: petStageOf('rabbit'), messi: hasChar('messi'), dragon: hasChar('dragon'), kept: localStorage.getItem('englishquiz-all-chars') };
    shop.avatar = 'dragon'; saveShop(); applyShop(); showStart(); showHouse('pets'); return r; });
  check(allOff.av === 'dog' && allOff.rabbit === -1 && !allOff.messi && allOff.dragon && allOff.kept === null, `without it everything is as it was (${JSON.stringify(allOff)})`);
  // 🐣 hatching
  await page.click('.pt-card[data-id="dragon"]');
  check(await page.evaluate(() => !!document.querySelector('.pt-egg') && !pets.dragon && document.querySelector('.pt-page').classList.contains('hatching')), 'tapping it: the egg starts to hatch');
  check(await until(() => pets.dragon && !document.querySelector('.pt-egg')), 'it hatches (in about 5 seconds)');
  let p = await page.evaluate(() => ({ st: document.querySelector('.pt-img').dataset.stage, src: document.querySelector('.pt-img').getAttribute('src'), msg: document.querySelector('.pt-msg').textContent,
    feed: document.getElementById('pet-feed')?.textContent, play: document.getElementById('pet-play')?.textContent, prog: document.getElementById('pet-progress')?.textContent, looks: [...document.querySelectorAll('.pt-look')].map(b => b.disabled ? '-' : '+').join('') }));
  check(p.st === '0' && p.src === 'images/pets/baby-dragon.png' && p.msg.includes('בקע') && p.feed.includes('🪙 50') && p.play.includes('🪙 100') && p.prog.includes('0/3') && p.prog.includes('0/2') && p.looks === '+--',
    `a baby dragon (1000 🪙 in the store): food 🪙 50 (5%) and play 🪙 100 (10%), 0/3 and 0/2 to grow (${p.src} ${p.msg} ${p.prog} ${p.looks})`);
  // 😋 food
  await page.click('#pet-feed');
  check(await page.evaluate(() => grandTotal === 1950 && document.querySelector('.pt-item') && document.getElementById('house-stars').textContent === '🪙 1950'), 'feeding pays 50 🪙 and the food flies to it');
  check(await until(() => pets.dragon.fed === 1 && !document.querySelector('.pt-care.busy')), 'it eats (1/3)');
  // 🎉 the last play: it grows into a young dragon
  await page.evaluate(() => { pets.dragon = { stage: 0, fed: 3, played: 1 }; savePets(); });
  await page.evaluate(() => { petsMenu(); petPage('dragon'); });
  check(await page.evaluate(() => document.getElementById('pet-feed').disabled && !document.getElementById('pet-play').disabled), 'enough food: only play is left');
  await page.click('#pet-play');
  check(await until(() => pets.dragon.stage === 1 && document.querySelector('.pt-img').dataset.stage === '1' && !document.querySelector('.pt-care.busy'), 12000), 'after the play it grows up a stage');
  p = await page.evaluate(() => ({ src: document.querySelector('.pt-img').getAttribute('src'), t: grandTotal, msg: document.querySelector('.pt-msg').textContent, prog: document.getElementById('pet-progress').textContent, looks: [...document.querySelectorAll('.pt-look')].map(b => b.disabled ? '-' : '+').join(''), saved: JSON.parse(localStorage.getItem('englishquiz-pets')).dragon }));
  check(p.src === 'images/pets/pet-dragon.png' && p.t === 1850 && p.msg.includes('גדל') && p.prog.includes('0/5') && p.prog.includes('0/3') && p.looks === '++-' && p.saved.stage === 1,
    `a young dragon (${p.src}), 100 🪙 paid, the next goal 0/5 and 0/3, two looks, saved (${p.msg} ${p.t})`);
  check(await page.evaluate(() => document.querySelector('.pt-stage').dataset.st === '1' && getComputedStyle(document.querySelector('.pt-aura')).opacity !== '0'), 'the young one stands in a cool blue glow');
  // 💪 grown: the golden aura, and its power slam shakes the ground
  await page.evaluate(() => { pets.dragon = { stage: 2, fed: 0, played: 0 }; savePets(); petsMenu(); petPage('dragon'); });
  const gr = await page.evaluate(() => ({ st: document.querySelector('.pt-stage').dataset.st, src: document.querySelector('.pt-img').getAttribute('src'), txt: document.querySelector('.pt-care').textContent }));
  check(gr.st === '2' && gr.src === 'images/pets/adult-dragon.png' && gr.txt.includes('חזק'), `grown: the strong look with its aura (${gr.txt})`);
  await page.evaluate(() => { window._rnd = Math.random; Math.random = () => 0.1; });
  await page.click('.pt-stage');
  check(await until(() => document.querySelector('.pt-shock'), 3000), 'tapping the grown one: a power slam with a shockwave');
  await page.evaluate(() => { Math.random = window._rnd; pets.dragon = { stage: 1, fed: 0, played: 0 }; savePets(); petsMenu(); petPage('dragon'); });
  await until(() => !document.querySelector('.pt-shock'), 3000);
  // the baby look again, and a tap makes it move
  await page.click('.pt-look[data-look="0"]');
  check(await page.evaluate(() => document.querySelector('.pt-img').dataset.stage === '0'), 'the strip shows its younger look');
  const lk = await page.evaluate(() => { shop.avatar = 'dragon'; applyShop(); const s = JSON.parse(localStorage.getItem('englishquiz-pets')).dragon; const f = document.createElement('div'); document.body.append(f); const fig = battleFig(SHOP_AVATARS.find(a => a.id === 'dragon'), 1); const r = { look: s.look, stage: s.stage, home: document.querySelector('#home-me img')?.getAttribute('src'), fight: (e => e && (e.getAttribute('src') || e.dataset.src))(fig.querySelector('.pet-pic')), punch: punchOf(SHOP_AVATARS.find(a => a.id === 'dragon'), 1).power }; f.remove(); return r; });
  check(lk.look === 0 && lk.stage === 1 && lk.home === 'images/pets/baby-dragon.png' && lk.fight === 'images/pets/baby-dragon.png' && lk.punch === 2, `the look chosen is saved and shown everywhere (home, battles), still as strong as it grew (${JSON.stringify(lk)})`);
  await page.click('.pt-stage');
  check(await page.evaluate(() => document.querySelector('.pt-move').getAnimations().length > 0), 'tapping it: it does a trick');
  // ← back: the collection, then the squares
  await page.evaluate(() => houseBack());
  const tag = await page.evaluate(() => document.querySelector('.pt-card[data-id="dragon"] .pt-card-tag')?.textContent);
  check(tag && tag.includes('צעיר') && await vis('pets-panel'), `back: the collection, the dragon is young now (${tag})`);
  check(await page.evaluate(() => document.querySelector('.pt-card[data-id="dragon"] img')?.getAttribute('src')) === 'images/pets/baby-dragon.png', 'the collection shows the look chosen');
  // 🪙 an egg bought with coins
  await page.click('.pt-card[data-id="rabbit"]');
  check(await page.evaluate(() => (document.querySelector('[data-dialog] [data-text]')?.textContent || '').includes('30')), 'an egg to buy: asks first (30 🪙)');
  await page.evaluate(() => document.querySelector('[data-dialog] [data-ok]').click());
  check(await until(() => shop.owned.includes('rabbit') && grandTotal === 1820 && document.querySelector('.pt-egg')), 'bought: the rabbit is yours (30 🪙) and its egg hatches');
  check(await until(() => pets.rabbit && document.getElementById('pet-feed')), 'the baby rabbit hatches');
  await page.evaluate(() => houseBack());
  await page.evaluate(() => { grandTotal = 10; });
  await page.click('.pt-card[data-id="unicorn"]');
  check(await page.evaluate(() => !document.querySelector('[data-dialog]') && !shop.owned.includes('unicorn') && !document.querySelector('.pt-page')), 'not enough coins: no egg (just a note)');
  // 🔄 reopening the app comes back to the pets
  await page.reload({ waitUntil: 'load' });
  check(await until(() => getComputedStyle(document.getElementById('pets-panel')).display !== 'none' && document.querySelectorAll('.pt-card').length === PET_LIST.length, 6000), 'reopened: back on the pets');
  check(await page.evaluate(() => pets.dragon.stage === 1 && pets.rabbit && pets.rabbit.stage === 0), 'the pets are kept');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}
async function testGear() {
  console.log('\n[gear] 🛍️ the upgrades store: hats and more for your characters, bought with their 💎');
  const page = await openPage();
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  await page.evaluate(() => { speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend(), 20); speechSynthesis.cancel = () => {};
    shop.owned = ['dog', 'dragon']; shop.avatar = 'dragon'; saveShop(); setGems(359); showHouse(); });
  check(await vis('house-go-gear') && (await page.$eval('#house-go-gear', e => e.textContent)).includes('חנות שדרוגים'), 'the characters\' page has a 3rd square: 🛍️ the upgrades store');
  await page.click('#house-go-gear');
  check(await vis('gear-panel') && !(await vis('house-body')) && !(await vis('battle-panel')) && (await page.$eval('#house-title', e => e.textContent)).includes('שדרוגים'), 'it opens the store (the world and the battles hidden)');
  const st = () => page.evaluate(() => ({ char: document.querySelector('.gr-char.on')?.dataset.id, hp: document.querySelector('.gr-hp').textContent, msg: document.querySelector('.gr-msg').textContent,
    head: [...document.querySelectorAll('.gr-pic svg.pet-pic [data-g]')].map(e => e.dataset.g).join(','),
    items: Object.fromEntries([...document.querySelectorAll('.gr-item')].map(b => [b.dataset.id, b.className.replace('gr-item', '').trim() + '|' + b.querySelector('.gi-sub').textContent])) }));
  let g = await st();
  check(g.char === 'dragon' && g.hp === '💎 359 · 🧪 0' && Object.keys(g.items).length >= 11 && g.items.tophat === '|💎 40' && !('potion' in g.items) && !('sword' in g.items) && 'glasses' in g.items, `the character in use is chosen, with its 💎 (359), the upgrades ×10 (🎩 40), no 🧪 for sale, and the upgrades with prices (${g.char} ${g.hp} ${g.items.tophat})`);
check(!(await page.$('#gear-panel .bt-note')), 'no explanations in the upgrades store (they are on the battle page)');
  const tap = id => page.click(`.gr-item[data-id="${id}"]`);
  const hold = async (id, ms = 1150) => {   // ✋ press and hold
    const r = await page.$eval(`.gr-item[data-id="${id}"]`, e => { e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
    await page.mouse.move(r.x, r.y); await page.mouse.down(); await new Promise(res => setTimeout(res, ms)); await page.mouse.up(); await new Promise(res => setTimeout(res, 100));
  };
  const buy = async id => { await tap(id); await hold(id); };
  await tap('tophat'); g = await st();
  check(g.items.tophat === 'ask|✋ החזיקו לקנייה' && g.hp === '💎 359 · 🧪 0' && !g.head && g.msg.includes('החזיקו') && await page.$('.gr-item[data-id="tophat"] .hold-fill'), `the first tap only asks: hold to buy (${g.items.tophat}; ${g.msg})`);
  await tap('tophat'); g = await st();
  check(g.hp === '💎 359 · 🧪 0' && g.items.tophat.startsWith('ask') && g.msg.includes('שנייה'), `a quick second tap buys nothing: it says to hold for a second (${g.msg})`);
  await hold('tophat', 400); g = await st();
  check(g.hp === '💎 359 · 🧪 0' && !g.head, 'letting go before a second buys nothing');
  await hold('tophat'); g = await st();
  check(g.hp === '💎 319 · 🧪 0' && g.items.tophat === 'on|✅ לבוש' && g.head === 'tophat', `holding it a second buys it: 💎 −40, and the character wears it (letting go does not take it off: ${g.hp}, ${g.head})`);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('englishquiz-battle')));
  check(saved.gemPool === 319 && saved.gear.dragon.includes('tophat') && saved.wear.dragon.head === 'tophat', 'saved: the HP, the upgrade, and that it is worn');
  await buy('crown'); g = await st();
  check(g.hp === '💎 169 · 🧪 0' && g.head === 'crown' && g.items.crown === 'on|✅ לבוש' && g.items.tophat === 'have|👕 ללבוש', `one thing per place: the 👑 replaces the 🎩 on the head (${g.hp})`);
  await tap('tophat'); g = await st();
  check(g.hp === '💎 169 · 🧪 0' && g.head === 'tophat', 'a bought one is put on again for free');
  await tap('tophat'); g = await st();
  check(!g.head && g.items.tophat === 'have|👕 ללבוש', 'tapping the worn one takes it off');
  await tap('tophat'); await buy('lei'); g = await st();
  check(g.hp === '💎 129 · 🧪 0' && g.head === 'lei,tophat', `places together, all drawn on the baby: a hat and a flower necklace (${g.hp} ${g.head})`);
  check(await page.$$eval('.gr-item .gi-pic', e => e.every(x => x.querySelector('svg.gi-svg') && !x.textContent.trim())) && !(await page.$('.worn')), 'no emoji: the store squares are drawn too');
  // the dog: the same shared 💎 (now 1) - not enough for a cap (20); its own upgrades
  await page.evaluate(() => setGems(1));
  await page.click('.gr-char[data-id="dog"]'); g = await st();
  check(g.char === 'dog' && g.hp === '💎 1 · 🧪 0' && !g.head && g.items.cap.startsWith('poor'), `another character: the shared 💎, its own upgrades (${g.hp})`);
  await tap('cap'); await tap('cap'); g = await st();
  check(g.hp === '💎 1 · 🧪 0' && !g.head && g.msg.includes('חסרים עוד 💎 19'), `not enough 💎: nothing bought, it says how much more (${g.msg})`);
  // seen in the battles and the worlds
  await page.click('#house-back');
  check(await vis('house-menu') && !(await vis('gear-panel')), 'back from the store: the squares');
  await page.click('#house-go-battle');
  const drawn = sel => page.$eval(sel, e => [...e.querySelectorAll('svg.pet-pic [data-g]')].map(x => x.dataset.g).join(',')).catch(() => '');
  check(await drawn('.bt-pick[data-id="dragon"] .pic') === '', 'a character not seen as a baby wears nothing (no emoji over the picture)');
  await page.evaluate(() => { pets.dragon = { stage: 0, fed: 0, played: 0 }; houseMode('battle'); });
  check(await drawn('.bt-pick[data-id="dragon"] .pic') === 'lei,tophat', 'the baby dragon wears them drawn in the battle squares');
  await page.click('.bt-pick[data-id="dragon"]'); await page.click('#battle-go');
  await page.waitForSelector('.pk-spot.me .pk-pic svg.pet-pic', { timeout: 5000 });
  check(await drawn('.pk-spot.me .pk-pic') === 'lei,tophat', 'in the arena it fights with its upgrades on');
  await page.evaluate(() => houseMode('world'));
  await page.waitForSelector('#house-body .w-char[data-id="dragon"]', { timeout: 5000 });
  const w = await page.$eval('#house-body .w-char[data-id="dragon"]', b => ({ gear: [...b.querySelectorAll('svg.pet-pic [data-g]')].map(x => x.dataset.g).join(','), head: b.classList.contains('has-head') }));
  check(w.gear === 'lei,tophat' && w.head, `in the worlds it wears them too (${w.gear})`);
  // a reload comes back to the store
  await page.evaluate(() => houseMode('gear'));
  await page.reload({ waitUntil: 'load' }); await new Promise(r => setTimeout(r, 800));
  const ghp = await page.$eval('.gr-hp', e => e.textContent).catch(() => 'none');
  check(await vis('gear-panel') && ghp.startsWith('💎 129 · 🧪 '), `after a reload: back in the store, the 💎 kept (${ghp})`);
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// ⚙️ settings: every place that reads aloud by itself can be turned off (the 🔊 buttons always work)
async function testSettings() {
  console.log('\n[settings] ⚙️ settings: turning off the automatic reading, place by place');
  const page = await openPage();
  const vis = id => page.$eval('#' + id, e => getComputedStyle(e).display !== 'none');
  await page.evaluate(() => { window.spoken = []; speechSynthesis.speak = u => { window.spoken.push(u.text); setTimeout(() => u.onend && u.onend(), 50); }; speechSynthesis.cancel = () => {}; });
  const spoken = () => page.evaluate(() => { const s = window.spoken.slice(); window.spoken.length = 0; return s; });
  await page.click('#settings-btn');
  check(await vis('settings-screen') && !(await vis('home-screen')), 'the ⚙️ square opens the settings page');
  const rows = await page.$$eval('#settings-body .set-row', rs => rs.map(r => r.dataset.k));
  check(['reads', 'prizeSfx', 'ding', 'learn', 'games', 'chars', 'battleWord', 'battleWin'].every(k => rows.includes(k)) && rows.includes('share') && rows.length === 9 && await page.$$eval('#settings-body .set-sec', x => x.length) === 7,
    `reading English and prize sounds first, then 4 sections (learning, games, characters, battles), one switch per place, and one for all the games (${rows.join()})`);
  check(await page.$$eval('#settings-body .set-tog:not(.set-sfx .set-tog)', ts => ts.every(t => t.getAttribute('aria-pressed') === 'true')), 'everything is on at first');
  // 🎉 prize sounds: off / normal (the default) / cool
  check(await page.$$eval('.set-sfx .set-tog', ts => ts.map(t => t.dataset.v + ':' + t.getAttribute('aria-pressed')).join()) === 'off:false,normal:true,cool:false', 'prize sounds: quiet / normal / cool, normal at first');
  await page.evaluate(() => { window.cool = 0; window.coolUnlock = () => window.cool++; window.coolCoin = () => window.cool++; });
  await page.click('.set-sfx [data-v="cool"]');
  check(await page.evaluate(() => settings.prizeSfx === 'cool' && JSON.parse(localStorage.getItem(SETTINGS_KEY)).prizeSfx === 'cool' && window.cool === 1), 'choosing "cool" saves it and plays the cool jingle');
  await page.evaluate(() => { coinSound(); playUnlockSound(); });
  check(await page.evaluate(() => window.cool === 3), 'then the prizes use the cool sounds (the coin and the jingle)');
  await page.click('.set-sfx [data-v="off"]');
  const ctx0 = await page.evaluate(() => { window.cool = 0; const a = audioCtx; coinSound(); playUnlockSound(); return a === audioCtx && window.cool === 0; });
  check(ctx0 && await page.evaluate(() => settings.prizeSfx === 'off'), 'quiet: no prize sounds at all');
  await page.click('.set-sfx [data-v="normal"]');
  check(await page.$eval('#set-ding', b => b.getAttribute('aria-pressed')) === 'true', '🔔 the right-answer sound is on at first');
  await page.click('#set-ding');
  check(await page.evaluate(() => settings.answerSfx === 'off' && JSON.parse(localStorage.getItem(SETTINGS_KEY)).answerSfx === 'off') && await page.$eval('#set-ding', b => b.getAttribute('aria-pressed')) === 'false', '🔔 a tap turns it off, and it is saved');
  check(await page.evaluate(() => { const d = window.dings || 0; rightDing(); return (window.dings || 0) === d; }), '🔔 off: no ding');
  check(await page.evaluate(() => { const d = window.wrongTones || 0; wrongTone(); return (window.wrongTones || 0) === d; }), '🔔 off: no wrong-answer tone either');
  await page.click('#set-ding');
  check(await page.evaluate(() => { const d = window.dings || 0; rightDing(); return settings.answerSfx === 'on' && window.dings === d + 1; }), '🔔 on again: it dings');
  check(await page.evaluate(() => { const d = window.wrongTones || 0; wrongTone(); return window.wrongTones === d + 1; }), '🔔 on: a wrong answer plays the low tone');
  check(await page.evaluate(() => settings.prizeSfx === 'normal' && window.cool === 0), 'back to normal');
  // turning off the learning cards' reading: a card is silent; the 🔊 button still reads
  await page.click('.set-row[data-k="learn"] .set-tog');
  check(await page.$eval('.set-row[data-k="learn"] .set-tog', t => t.getAttribute('aria-pressed') === 'false' && t.textContent.includes('כבוי')), 'a tap turns it off');
  await page.evaluate(() => startLearning(1, 0)); await new Promise(r => setTimeout(r, 600)); await spoken();
  await page.click('#learn-next'); await new Promise(r => setTimeout(r, 400));
  check((await spoken()).length === 0, 'learning cards: the word is not read by itself');
  await page.click('#learn-speak'); await new Promise(r => setTimeout(r, 200));
  check((await spoken()).length === 1, 'the 🔊 button still reads it');
  // the other places still read (the memory game here)
  await page.evaluate(() => setMode('category'));   // (the games then use the learning path's words)
  // (the memory game reads a word only when an English card is turned; turn cards until one is)
  const memSaid = () => page.evaluate(async () => { const cards = [...document.querySelectorAll('.mem-card')]; window.spoken.length = 0;
    for (const c of cards) { c.click(); await new Promise(r => setTimeout(r, 120)); if (window.spoken.length) break; if (document.querySelectorAll('.mem-card.open, .mem-card.up').length >= 2) await new Promise(r => setTimeout(r, 1300)); }
    return window.spoken.slice(); });
  await page.evaluate(() => showHome()); await page.click('#games-btn'); await page.click('.game-card[data-game="memory"]'); await page.waitForSelector('.mem-card', { timeout: 5000 }).catch(() => {});
  check((await memSaid()).length > 0, 'the memory game, still on, reads a turned English card');
  // ...and off
  await page.evaluate(() => showHome()); await page.click('#settings-btn'); await page.click('.set-row[data-k="games"] .set-tog');
  await page.evaluate(() => showHome()); await page.click('#games-btn'); await page.click('.game-card[data-game="memory"]'); await page.waitForSelector('.mem-card', { timeout: 5000 }).catch(() => {});
  check((await memSaid()).length === 0, 'the games switch off: the memory game is silent');
  // kept after closing the app
  await page.reload({ waitUntil: 'load' });
  check(await page.evaluate(() => isQuiet('learn') && isQuiet('memory') && isQuiet('bubbles') && isQuiet('games') && !isQuiet('chars') && JSON.parse(localStorage.getItem('englishquiz-settings')).quiet.learn === true), 'the choices are kept after reopening the app');
  // turn off all / turn on all
  await page.evaluate(() => openSettings());
  await page.click('#set-all');
  check(await page.$$eval('#settings-body .set-tog:not(#set-reads):not(#set-ding):not(#set-share):not(.set-sfx .set-tog)', ts => ts.every(t => t.getAttribute('aria-pressed') === 'false')) && (await page.$eval('#set-all', b => b.textContent)).includes('הפעלת'), '"mute all" turns every place off (not the reading choice or the prize sounds)');
  await page.click('#set-all');
  check(await page.$$eval('#settings-body .set-tog:not(.set-sfx .set-tog)', ts => ts.every(t => t.getAttribute('aria-pressed') === 'true')), 'and the same button turns them all on again');
  await page.click('#settings-back');
  check(await vis('home-screen') && !(await vis('settings-screen')), 'back goes to the home screen');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  // 🛒 the shop says, under the 🔥 days, that the widget can be added (only in the Android app)
  const sw = await page.evaluate(() => {
    const old = window.EnglishQuizApp, el = document.getElementById('fire-widget'), r = {}, big = [], small = []; let can = true;
    window.EnglishQuizApp = undefined; openShop(); r.web = el.getClientRects().length;
    window.EnglishQuizApp = { canAddWidget: () => can, addWidget: () => big.push(1), addSmallWidget: () => small.push(1) }; openShop(); r.app = el.getClientRects().length; r.text = el.textContent;
    document.getElementById('shop-widget').click(); document.getElementById('shop-widget-small').click(); r.got = [big.length, small.length];
    can = false; openShop(); r.hand = el.textContent; r.btns = el.querySelectorAll('button').length;
    window.EnglishQuizApp = old; openShop(); leaveToMenu(); openSettings(); return r;
  });
  check(!sw.web && sw.app > 0 && sw.text.includes('אפשר להוסיף ווידג') && sw.got.join() === '1,1' && sw.btns === 0 && sw.hand.includes('ברשימת'), `the shop's 🔥 part offers the widget (big and small) in the Android app, and not on the site (${JSON.stringify(sw)})`);
  // 🐶 the picture of my character for the big widget: sent when it changes
  const me = await page.evaluate(async () => {
    const old = window.EnglishQuizApp, sent = [], was = shop.avatar, go = async id => { shop.avatar = id; applyShop(); await new Promise(r => setTimeout(r, 400)); };
    window.EnglishQuizApp = { setWidgetPic: p => sent.push(p) }; widgetPicKey = null;
    await go('dog'); await go('dog'); await go('capybara'); await go('messi'); await go(null);
    const ink = await new Promise(r => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas').getContext('2d'); c.drawImage(i, 0, 0); r([i.width, c.getImageData(0, 0, 160, 160).data.filter((v, k) => k % 4 === 3 && v > 0).length]); }; i.src = 'data:image/png;base64,' + sent[0]; });
    window.EnglishQuizApp = old; await go(was);
    return { n: sent.length, png: sent.slice(0, 3).every(p => p.startsWith('iVBOR')), dif: new Set(sent).size, none: sent[3] === '', ink };
  });
  check(me.n === 4 && me.png && me.dif === 4 && me.none && me.ink[0] === 160 && me.ink[1] > 3000, `the widget gets the picture of my character (an emoji, a drawing, a picture), once per change, and none without one (${JSON.stringify(me)})`);
  // 🔥 the home screen widget: only in an Android app that can add it
  const wid = await page.evaluate(() => {
    const old = window.EnglishQuizApp, has = () => { openSettings(); return !!document.getElementById('set-widget'); }, r = {}; let added = 0;
    r.web = has(); window.EnglishQuizApp = {}; r.oldApp = has(); window.EnglishQuizApp = { canAddWidget: () => false }; r.cant = has();
    window.EnglishQuizApp = { canAddWidget: () => true, addWidget: () => { added++; } }; r.can = has();
    document.getElementById('set-widget').click(); r.added = added; r.noSmall = !document.getElementById('set-widget-small');
    let small = 0; window.EnglishQuizApp.addSmallWidget = () => { small++; }; openSettings(); document.getElementById('set-widget-small').click(); r.small = small; r.still = added; window.EnglishQuizApp = old; openSettings(); return r;
  });
  check(!wid.web && !wid.oldApp && !wid.cant && wid.can && wid.added === 1 && wid.noSmall && wid.small === 1 && wid.still === 1, `the widget's button (and the small one's) is only in an Android app that can add it, and it asks the phone to add it (${JSON.stringify(wid)})`);
  await page.close();
}

// 📖 reading English: asked the first time (and in the settings); not yet = the English word written in the games and
// Hebrew answers; readers hear the meaning in Hebrew in "picture" and "bubbles". Home: 🏪 in the corner, 💜, all-time points on top
async function testReading() {
  console.log('\n[reading] reading English or not yet: the games change; the home screen has 🏪, 💜 and the all-time points first');
  const page = await openPage();
  await page.evaluate(() => { window.said = []; speechSynthesis.speak = u => { window.said.push([u.lang, u.text]); setTimeout(() => u.onend && u.onend(), 10); }; speechSynthesis.cancel = () => {}; });
  // the home screen
  await page.evaluate(() => { document.getElementById('name-dialog')?.remove(); learnPurple = { 1: [0, 1, 2] }; showGrandTotal(); showHome(); });
  const home = await page.evaluate(() => { const b = document.getElementById('home-shop-btn').getBoundingClientRect(), s = document.getElementById('home-screen').getBoundingClientRect();
    const e = document.getElementById('home-earned'), t = document.getElementById('home-total');
    return { shop: b.width > 0 && b.left - s.left < 20 && b.top - s.top < 20, purple: document.getElementById('menu-purple').textContent, earnedFirst: !!(t.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) }; });
  check(home.shop, 'the home screen has a 🏪 button in its top-left corner');
  check(home.purple === '💜 3', `the home screen shows how many topics are purple (${home.purple})`);
  check(home.earnedFirst, 'the all-time points are a line under the coins to spend');
  await page.click('#home-shop-btn');
  check(await page.evaluate(() => getComputedStyle(document.getElementById('shop-screen')).display !== 'none'), 'the 🏪 button opens the shop');
  // the first time: the name box asks about reading English too
  await page.evaluate(() => { leaveToMenu(); showHome(); askName(false, true); });
  check(!!(await page.$('#name-dialog [data-read="0"]')) && !!(await page.$('#name-dialog [data-read="1"]')), 'the first-time name box asks: can you read English words? (yes / not yet)');
  check(await page.evaluate(() => document.querySelector('#name-dialog [data-read="1"]').getAttribute('aria-pressed') === 'true' && document.querySelector('#name-dialog [data-read="0"]').getAttribute('aria-pressed') === 'false' && readsEnglish()), 'a new player: "yes, I read English" is on to begin with');
  await page.click('#name-dialog [data-read="0"]');
  check(await page.evaluate(() => settings.reads === false && JSON.parse(localStorage.getItem(SETTINGS_KEY)).reads === false), '"not yet" is saved at once');
  await page.click('#name-dialog [data-cancel]');
  // the settings
  await page.evaluate(() => openSettings());
  check((await page.$eval('#set-reads', b => b.textContent)).includes('עוד לא'), 'the settings show it ("not yet")');
  await page.click('#set-reads');
  check(await page.evaluate(() => readsEnglish()) && (await page.$eval('#set-reads', b => b.textContent)).includes('כן'), 'and can change it (yes)');
  await page.click('#set-reads');
  check(await page.evaluate(() => !readsEnglish()), 'and back (not yet)');
  const play = id => page.evaluate(async id => { leaveToMenu(); window.said = []; openGames(); startGame(GAMES.find(g => g.id === id)); await new Promise(r => setTimeout(r, 400)); }, id);
  const isHe = t => /[֐-׿]/.test(t);
  // not reading English yet
  await play('spell');
  check(await page.evaluate(() => document.querySelector('.spell-box .g-model')?.textContent === document.querySelector('.spell-box').dataset.word), 'not yet - spelling: the English word is written too');
  await play('missing');
  check(await page.evaluate(() => document.querySelector('.missing-box .g-model')?.textContent === document.querySelector('.missing-box').dataset.word), 'not yet - missing letter: the whole English word is written too');
  for (const [id, box, ans] of [['listen', '.listen-box', '.listen-answers .btn-answer'], ['picture', '.pic-box', '.listen-answers .btn-answer'], ['bubbles', '.bub-box', '.bubble']]) {
    await play(id);
    const r = await page.evaluate((box, ans) => { const b = document.querySelector(box), w = b.dataset.word;
      return { w, shown: b.textContent.includes(w), answers: [...document.querySelectorAll(ans)].map(x => x.textContent), said: window.said }; }, box, ans);
    check(r.shown && r.answers.length >= 4 && r.answers.every(isHe) && new Set(r.answers).size === r.answers.length && r.said.some(([l, t]) => l === 'en-US' && t === r.w),
      `not yet - ${id}: the English word is written (and said), the answers are meanings in Hebrew (${r.w}: ${r.answers.join(', ')})`);
    if (id !== 'listen') {   // a tap on a Hebrew answer reads its English word
      const t = await page.evaluate(ans => { const b = [...document.querySelectorAll(ans)].find(x => !x.disabled); window.said = []; b.click(); return window.said; }, ans);
      check(t.length === 1 && t[0][0] === 'en-US' && !isHe(t[0][1]), `not yet - ${id}: tapping an answer reads its English word (${JSON.stringify(t)})`);
    }
  }
  // reading English: as before, and "picture" / "bubbles" read nothing aloud (and have no 🔊: it would say the answer)
  await page.evaluate(() => setReads(true));
  await play('spell');
  check(!(await page.$('.spell-box .g-model')), 'reading English - spelling: no written word (as before)');
  for (const [id, ans] of [['picture', '.listen-answers .btn-answer'], ['bubbles', '.bubble']]) {
    await play(id);
    await new Promise(res => setTimeout(res, 300));
    const r = await page.evaluate(ans => ({ answers: [...document.querySelectorAll(ans)].map(x => x.textContent), said: window.said, he: document.querySelector('.spell-he').textContent, speak: !!document.querySelector('#games-body .g-speak') }), ans);
    check(r.answers.every(a => !isHe(a)) && isHe(r.he) && !r.said.length && !r.speak, `reading English - ${id}: the meaning written, English answers, nothing read aloud and no 🔊 (${JSON.stringify(r.said)})`);
    // a tap reads the tapped word in English (games' reading on), and nothing when it is off
    const tapped = await page.evaluate(ans => { const b = [...document.querySelectorAll(ans)].find(x => !x.disabled); window.said = []; b.click(); return b.textContent; }, ans);
    check(JSON.stringify(await page.evaluate(() => window.said)) === JSON.stringify([['en-US', tapped]]), `reading English - ${id}: tapping an answer reads its word in English (${tapped})`);
    await page.evaluate(ans => { settings.quiet.games = true; const b = [...document.querySelectorAll(ans)].find(x => !x.disabled); window.said = []; if (b) b.click(); }, ans);
    check(!(await page.evaluate(() => window.said.length)), `reading English - ${id}: with the games' reading off, a tap reads nothing`);
    await page.evaluate(() => { settings.quiet.games = false; });
  }
  // 🎮 the phone's back button: game → list → game → list, without leaving the app (no entry added after a back)
  await page.evaluate(() => { leaveToMenu(); showHome(); openGames(); });
  await page.click('.game-card[data-game="memory"]');
  const g0 = await page.evaluate(() => ({ eq: history.state && history.state.eq, len: history.length }));
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !curGame && !!document.querySelector('.game-card'), { timeout: 5000 });
  await page.click('.game-card[data-game="spell"]');
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !curGame && !!document.querySelector('.game-card'), { timeout: 5000 });
  const g1 = await page.evaluate(() => ({ eq: history.state && history.state.eq, len: history.length, games: getComputedStyle(document.getElementById('games-screen')).display !== 'none' }));
  check(g0.eq === 2 && g1.eq === 1 && g1.games && g1.len === g0.len, `phone back: game → list → game → list stays in the app, each game's entry added by its tap (${JSON.stringify([g0, g1])})`);
  // ❓ the photo tab: a help page about which photos work, with an example of each of the two kinds
  await page.evaluate(() => { document.querySelectorAll('[data-dialog]').forEach(d => d.remove()); leaveToMenu(); showStart(); setMode('picture'); });
  await page.click('#photo-help-btn');
  await page.waitForFunction(() => [...document.querySelectorAll('#photo-help .ph-img')].every(i => i.complete && i.naturalWidth > 0), { timeout: 5000 }).catch(() => {});
  const help = await page.evaluate(() => ({ open: !!document.getElementById('photo-help'), imgs: [...document.querySelectorAll('#photo-help .ph-img')].map(i => i.getAttribute('src') + ':' + i.naturalWidth) }));
  check(help.open && help.imgs.length === 2 && help.imgs.every(x => !x.endsWith(':0')) && help.imgs[0].includes('pairs') && help.imgs[1].includes('list'),
    `the photo tab's ❓ opens a help page with a real example photo of each kind: words with their Hebrew, an English-only list (${help.imgs.join(', ')})`);
  await page.evaluate(() => history.back());
  await page.waitForFunction(() => !document.getElementById('photo-help'), { timeout: 3000 }).catch(() => {});
  check(!(await page.$('#photo-help')) && await page.evaluate(() => getComputedStyle(document.getElementById('start-screen')).display !== 'none'), "the phone's back button closes it");
  await page.click('#photo-help-btn'); await page.click('#photo-help-ok');
  check(!(await page.$('#photo-help')), '"הבנתי" closes it');
  check(page.pageErrors.length === 0, `no page errors${page.pageErrors.length ? ': ' + page.pageErrors.join('; ') : ''}`);
  await page.close();
}

// ✅ the words read from a photo are checked (dictionary file + translation service, faked here)
async function testPhotoCheck() {
  console.log('\n[photocheck] words read from a photo are checked: real English words, meanings that fit the word');
  const page = await openPage();
  await page.evaluate(() => setMode('picture'));
  // a two-letter scrap read surely ("pe" from a speck on the page) is not a word; "go" is
  const two = await page.evaluate(() => itemsFromSegs([['price', 0], ['pe', 1], ['go', 2], ['part', 3]].map(([t, i]) => ({ t, conf: 96, x0: 10, x1: 10 + 12 * t.length, y0: 40 * i, y1: 40 * i + 20 })), null).map(x => x.en).join());
  check(two === 'price,go,part', `a two-letter scrap like "pe" is left out, real ones like "go" stay (${two})`);
  const res = await page.evaluate(async () => {
    // the service blocks a burst now and then: the first request for each word fails, the check tries again
    const failedOnce = new Set();
    fetchAlternatives = async en => {
      if (!failedOnce.has(en)) { failedOnce.add(en); throw new Error('blocked'); }
      return { cry: [{ terms: ['לבכות', 'בכי'] }], outside: [{ terms: ['בחוץ', 'החוצה'] }], hello: [{ terms: ['שלום'] }] }[en.toLowerCase()] || [];
    };
    // (a misspelled Hebrew word has no dictionary entry, only a guessed translation: "סמתק" -> "a candy bar")
    backTranslations = async he => ({ 'כלב': { main: 'dog', dict: ['dog'] }, 'ערוך': { main: 'edited', dict: ['ready', 'edited'] }, 'בכי': { main: 'crying', dict: ['crying', 'cry'] } }[he] || { main: he === 'בחוצ' ? 'outside' : '', dict: [] });
    return checkPhotoWords([{ en: 'cry', he: 'לבכות' }, { en: 'cny', he: 'לבכות' }, { en: 'outside', he: 'כלב' }, { en: 'hello', he: 'שלום' }, { en: 'Ready', he: 'ערוך' }]);
  });
  const keys = Object.keys(res.flags).sort();
  check(JSON.stringify(keys) === '["cny","outside"]' && res.ok === 3 && !res.offline, `a misread word and a meaning that doesn't fit are marked, the rest pass - a blocked request is tried again (${JSON.stringify(res)})`);
  check(res.flags.cny?.k === 'word' && res.flags.cny.s.includes('cry'), `the misread word gets the nearest real words (${JSON.stringify(res.flags.cny)})`);
  check(res.flags.outside?.k === 'meaning', 'the doubtful meaning is marked as a meaning');
  // a kids' game: a rude word is never offered as a fix ("shif" for "shirt" must not suggest "shit")
  const clean = await page.evaluate(async () => { const d = await loadDictionary(); return { shif: suggestFix('shif', 'shif', d), rude: ['shit', 'porn', 'sex', 'fuck'].filter(w => d.all.has(w)), ok: ['spices', 'button', 'shirt'].every(w => d.all.has(w)) }; });
  check(!clean.shif.some(w => /^(shit|shits)$/.test(w)) && !clean.rude.length && clean.ok, `no rude words in the dictionary or the suggestions, ordinary words stay (${JSON.stringify(clean)})`);
  const misread = await page.evaluate(() => checkPhotoWords([{ en: 'outside', he: 'בחוצ' }]));
  check(misread.flags.outside?.k === 'meaning' && JSON.stringify(misread.flags.outside.s) === '["בחוץ"]',
    `a Hebrew meaning misread by a letter is marked although its guessed translation fits, with the real meaning to pick (${JSON.stringify(misread)})`);
  // the translation service blocks the phone: the offline dictionary still checks most meanings, and the service
  // is left alone after it failed (asking again only makes the block longer)
  const off = await page.evaluate(async () => {
    let asked = 0;
    fetchAlternatives = backTranslations = async () => { asked++; throw new Error('blocked'); };
    const r = await checkPhotoWords([{ en: 'candy', he: 'ממתק' }, { en: 'throw', he: 'לזרוק' }, { en: 'candy', he: 'סמתק' }, { en: 'sweet', he: 'מתוק' }, { en: 'dog', he: 'חתול' }, { en: 'date', he: 'תמר' }, { en: 'cat', he: 'שולחן', auto: true }]);
    return { r, asked };
  });
  check(off.r.ok === 5 && off.r.flags.candy?.k === 'meaning' && JSON.stringify(off.r.flags.candy.s) === '["ממתק"]' && off.r.offline && !off.r.flags.dog,
    `no translation service: real meanings pass from the offline dictionary, a misread one is still marked with the real meaning, a meaning the game translated itself isn't checked again, the rest stay unchecked (${JSON.stringify(off.r)})`);
  const offText = await page.evaluate(r => photoCheckText(6, r, []), off.r);
  check(/לא נבדקו: dog/.test(offText) && /לא ענה/.test(offText), `the message names the words that weren't checked and why (${offText})`);
  check(off.asked <= 4, `a blocked service isn't asked again and again (${off.asked} requests)`);
  await page.evaluate(() => { trBlockedUntil = 0; trFails = 0; });
  // a passing glitch: one word's requests fail for a moment - the other words are still checked, and it gets one more try
  const glitch = await page.evaluate(async () => {
    let n = 0;
    fetchAlternatives = async en => { if (en === 'dog' && n++ < 2) throw new Error('glitch'); return []; };
    backTranslations = async he => ({ main: '', dict: he === 'כלב' ? ['dog'] : he === 'חתול' ? ['cat'] : [] });
    return checkPhotoWords([{ en: 'dog', he: 'כלבלב' }, { en: 'cat', he: 'חתולון' }]);
  });
  check(glitch.ok + Object.keys(glitch.flags).length === 2 && !glitch.offline && !glitch.unchecked.length,
    `a passing glitch doesn't leave words unchecked (${JSON.stringify(glitch)})`);
  await page.evaluate(() => { trBlockedUntil = 0; trFails = 0; });
  // the status line counts the checked words
  const steps = await page.evaluate(async () => { const st = []; await checkPhotoWords([{ en: 'hello', he: 'שלום' }, { en: 'cny', he: 'x' }, { en: 'cat', he: 'חתול', auto: true }], (d, t) => st.push(d + '/' + t)); return st; });
  check(JSON.stringify(steps) === '["1/3","2/3","3/3"]', `the check counts the words as it goes (${JSON.stringify(steps)})`);
  const text = await page.evaluate(r => photoCheckText(5, r, ['teacher']), res);
  check(/נקראו 5 מילים/.test(text) && /✅ 3/.test(text) && /⚠️ 2/.test(text) && /teacher/.test(text), `the message gives the count, the checked and the marked words, and the unclear ones (${text})`);
  const unsure = await page.evaluate(() => unsureWords(['Jal', 'teacher', 'Cry'], ['cry']));
  check(JSON.stringify(unsure) === '["teacher"]', `"not read clearly" names only real words that aren't in the list (${JSON.stringify(unsure)})`);
  // the table: ⚠️ on the marked rows; tapping it fixes the word or keeps the meaning
  await page.evaluate(r => {
    document.getElementById('words-input').value = 'cny\tלבכות\noutside\tכלב\nhello\tשלום';
    photoFlags = r.flags; saveFlags(); renderWords();
  }, res);
  const marked = () => page.$$eval('#words-table tbody tr', trs => trs.filter(tr => getComputedStyle(tr.querySelector('.flag-btn')).display !== 'none').map(tr => tr.querySelector('input').value));
  check(JSON.stringify(await marked()) === '["cny","outside"]', `⚠️ shows on the two marked rows (${JSON.stringify(await marked())})`);
  check((await overflowOf(page)) <= 0, 'no horizontal overflow at 360px');
  await page.click('#words-table tbody tr:nth-child(1) .flag-btn');
  await page.waitForSelector('#flag-dialog');
  await page.evaluate(() => [...document.querySelectorAll('#flag-dialog button')].find(b => b.textContent === 'cry').click());
  await page.waitForFunction(() => document.querySelector('#words-table tbody tr input').value === 'cry', { timeout: 3000 }).catch(() => {});
  check((await page.$eval('#words-input', e => e.value)).startsWith('cry\tלבכות') && JSON.stringify(await marked()) === '["outside"]', 'tapping a suggestion fixes the word (the meaning from the photo stays) and its ⚠️ goes');
  await page.evaluate(() => [...document.querySelectorAll('#words-table tbody tr')].find(tr => tr.querySelector('input').value === 'outside').querySelector('.flag-btn').click());   // (the table is A to Z)
  await page.waitForSelector('#flag-dialog');
  await page.evaluate(() => [...document.querySelectorAll('#flag-dialog button')].find(b => b.textContent.includes('התרגום נכון')).click());
  await page.waitForFunction(() => !document.getElementById('flag-dialog'), { timeout: 3000 }).catch(() => {});
  check(JSON.stringify(await marked()) === '[]' && await page.evaluate(() => chosen.outside === 'כלב'), '✔ keeps the meaning (remembered as confirmed) and the ⚠️ goes');
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => setMode('picture'));
  check(JSON.stringify(await marked()) === '[]', 'after a reload nothing is marked again');
  check(!page.pageErrors.length, `no page errors (${page.pageErrors.join(' | ')})`);
  await page.close();
}


// the word bank follows the school lists: levels 1-3 got words and phrases (their green/purple marks move: a new part is green
// if all the old parts it has words of were), level 3's harder topics went to a new level 4, levels 4-10 start fresh.
async function testBank2() {
  console.log('\n[bank2] school word lists: levels 1-3 marks move, levels 4-10 start fresh');
  const page = await openPage();
  const n = await page.evaluate(async () => ({ s1: learnSteps(await loadLevel(1)).length, s3: learnSteps(await loadLevel(3)).length }));
  await page.evaluate(() => {
    localStorage.removeItem('englishquiz-bank2');
    localStorage.setItem('englishquiz-learn-progress', JSON.stringify({ 1: Array.from({ length: 36 }, (_, i) => i), 3: [0], 5: [0, 1, 2], 9: [4] }));
    localStorage.setItem('englishquiz-learn-purple', JSON.stringify({ 1: [0, 1], 6: [3] }));
    localStorage.removeItem('englishquiz-bank2-prizes');
    localStorage.setItem('englishquiz-level-bonus', JSON.stringify([2, 5]));
    localStorage.setItem('englishquiz-level-bonus-mid', JSON.stringify(['3:0', '6:1']));
    localStorage.setItem('englishquiz-session', JSON.stringify({ screen: 'learn', learn: { level: 2, index: 3, i: 1 } }));
  });
  await page.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 800));
  const a = await page.evaluate(() => ({ p: learnProgress, pu: JSON.parse(localStorage.getItem('englishquiz-learn-purple')), flag: localStorage.getItem('englishquiz-bank2'), bonus: localStorage.getItem('englishquiz-level-bonus'), mid: localStorage.getItem('englishquiz-level-bonus-mid'), session: localStorage.getItem('englishquiz-session') }));
  const g1 = a.p[1] || [];
  check(g1.length > 30 && g1.length < n.s1 && g1.every(i => i < n.s1), `level 1 all green before: its old topics stay green, the new phrase topics are not (${g1.length} of ${n.s1} parts)`);
  check(JSON.stringify(a.p[3]) === '[0]' && !a.p[5] && !a.p[9], `level 3's first topic stays green; levels 4-10 start fresh (${JSON.stringify(a.p)})`);
  check(JSON.stringify(a.pu[1]) === '[0,1]' && !a.pu[6], `purple moves the same way (${JSON.stringify(a.pu)})`);
  check(a.flag === '1' && a.bonus === '[2]' && a.mid === '["3:0"]' && !a.session, `once; prizes taken in levels 1-3 stay taken, levels 4-10 can be won again (${a.bonus}, ${a.mid}); a topic left open starts again from the main screen`);
  await page.evaluate(() => localStorage.setItem('englishquiz-learn-progress', JSON.stringify({ 5: [0] })));
  await page.reload({ waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 500));
  check(await page.evaluate(() => JSON.stringify(learnProgress) === '{"5":[0]}'), 'it happens only once');
  await page.close();
}

async function testVerbs() {
  console.log('\n[verbs] ⏳ the tenses square: 6 stages (present simple, progressive, past, future, all mixed, questions and negatives), each opens after the one before');
  for (const f of ['past', 'present']) {
    const lines = fs.readFileSync(path.join(root, 'wordbank', `verbs-${f}.txt`), 'utf8').split(/\r?\n/).filter(l => l.includes('|'));
    const he = lines.map(l => l.split('|')[1]);
    check(lines.length === 100 && new Set(he).size === he.length && lines.every(l => /^[A-Za-z ]+\|[֐-׿ ]+$/.test(l)), `verbs-${f}.txt: 100 verbs, plain letters, no Hebrew twice`);
  }
  [150, 140, 140, 140, 100, 100].forEach((want, i) => {
    const lines = fs.readFileSync(path.join(root, 'wordbank', `tense-${i + 1}.txt`), 'utf8').split(/\r?\n/).filter(l => l.trim());
    const qs = lines.filter(l => l.includes('|') && !l.startsWith('!')).map(l => l.replace(/^\+/, '').split('|')), topics = [];
    for (const l of lines) { if (l.startsWith('#')) topics.push({ rule: 0, green: 0, purple: 0 }); else if (l.startsWith('!')) topics[topics.length - 1].rule += /^![^|]*[a-z][^|]*\|[^|]*[֐-׿]/.test(l) ? 1 : 9; else if (l.includes('|')) topics[topics.length - 1][l.startsWith('+') ? 'purple' : 'green']++; }
    const bad = qs.filter(q => q.length !== 6 || (q[0].match(/___/g) || []).length !== 1 || new Set(q.slice(2)).size !== 4 || !/[֐-׿]/.test(q[1]) || q.slice(2).some(a => !/^[A-Za-z' ]+$/.test(a)));
    check(qs.length === want * 2 && !bad.length && topics.every(t => t.rule === 1 && t.green === 10 && t.purple === 10) && new Set(qs.map(q => q[0])).size === qs.length, `tense-${i + 1}.txt: ${want} questions and ${want} more for the 💜 round, each topic a rule and 10 + 10, one blank, Hebrew, 4 different answers, no sentence twice (${qs.length}; bad: ${bad.slice(0, 2).map(q => q[0])})`);
  });
  const page = await openPage();
  await page.evaluate(() => { setPlayerName('test'); showHome(); });
  await page.click('#home-verbs');
  await page.waitForFunction(() => document.querySelectorAll('#cat-list .cat-row').length === 15, { timeout: 8000 });
  const r = await page.evaluate(() => ({ tabs: document.getElementById('start-screen').classList.contains('verb-mode') ? 'none' : 'shown', opts: [...document.querySelectorAll('#cat-level-select option')].map(o => (o.disabled ? 'L:' : '') + o.textContent).join(), v: document.getElementById('cat-level-select').value, name: document.querySelector('#cat-list .cat-name').textContent }));
  check(r.tabs === 'none' && r.v === '11' && r.name.includes('he / she / it') && r.opts.split(',').length === 6 && !r.opts.includes('L:') && r.opts.includes('הווה מתמשך') && r.opts.includes('הכל מעורבב') && r.opts.includes('שאלות ושלילה'), `the square opens stage 1 (present simple) with no tabs; every stage can be chosen (${JSON.stringify(r)})`);
  check(await page.$eval('#cat-list .cat-row', r => r.children[1].classList.contains('cat-quiz') && r.children[2].classList.contains('cat-learn')), 'the 📝 quiz button comes before 📖 learn');
  check(await page.evaluate(() => localStorage.getItem('englishquiz-level-v2') !== '11'), 'the stage is saved apart: the learning level is not touched');
  // a sentence question: the blank, its own 4 answers; the learning card shows the whole sentence and its Hebrew
  await page.evaluate(() => quizStep(11, 0));
  await page.waitForFunction(() => document.getElementById('game-screen').style.display !== 'none' && wordsData.length === 10, { timeout: 5000 });
  const sq = await page.evaluate(() => { const q = wordsData[currentIndex], el = document.getElementById('question-word'); return { all: wordsData.every(w => w.word.includes('___') && w.dynamics.length === 3 && !w.dynamics.includes(w.correct) && /s$/.test(w.correct)), shown: el.innerText, small: el.classList.contains('sentence'), say: q.say, ask: document.getElementById('question-ask').textContent, btns: [...document.querySelectorAll('#answers-container .btn-answer')].map(b => b.innerText.trim()).sort().join(), want: [q.correct, ...q.dynamics].sort().join() }; });
  check(sq.all && sq.shown.includes('___') && sq.small && !sq.say.includes('_') && sq.btns === sq.want && sq.ask === 'מה חסר במשפט?', `stage 1's first quiz: 10 sentences with a blank, he / she + s, the file's 4 answers (${JSON.stringify(sq)})`);
  const card = await page.evaluate(async () => { leaveToMenu(); await startLearning(11, 0); const rule = { en: document.getElementById('learn-word').textContent, he: document.getElementById('learn-meaning').textContent, n: document.getElementById('learn-count').textContent, is: !!learnWord().rule }; learnStep(1); const w = learnWord();  return { rule, en: document.getElementById('learn-word').textContent, he: document.getElementById('learn-meaning').textContent, ok: w.en.includes(w.correct) }; });
  check(card.rule.is && card.rule.en.includes('He plays') && /[֐-׿]/.test(card.rule.he) && card.rule.n === '1/11', `the first learning card is the topic's rule (${JSON.stringify(card.rule)})`);
  check(card.ok && !card.en.includes('_') && /[֐-׿]/.test(card.he), `the learning card shows the whole sentence and its Hebrew (${JSON.stringify(card)})`);
  const pur = await page.evaluate(async () => {
    leaveToMenu(); await quizStep(11, 0); await new Promise(r => setTimeout(r, 200)); const green = wordsData.map(w => w.word);
    leaveToMenu(); learnProgress[11] = [0]; await quizStep(11, 0); await new Promise(r => setTimeout(r, 200)); const purple = wordsData.map(w => w.word);
    leaveToMenu(); delete learnProgress[11];
    return { n: purple.length, same: purple.filter(q => green.includes(q)).length, blank: purple.every(q => q.includes('___')) };
  });
  check(pur.n === 10 && pur.same === 0 && pur.blank, `💜 round of a green topic: 10 other sentences (${JSON.stringify(pur)})`);
  check(await page.evaluate(() => levelBonusOf(11) === 500 && lvName(13) === 'שלב 3 – עבר פשוט' && verbS('go') === 'goes' && verbS('fly') === 'flies' && verbS('have') === 'has' && verbS('get up') === 'gets up'), 'a stage\'s prize is like levels 1-2, it is named by its stage; goes, flies, has, gets up');
  // stage 3 (past): its sentences, and the 100 irregular verbs in the middle - meaning first, then (green) "choose the form"
  const past = await page.evaluate(async () => {
    leaveToMenu();
    const steps = learnSteps(await loadLevel(13)), out = { n: steps.length, sent: new Set(steps.filter(s => s.name.includes('במשפט')).flatMap(s => s.words.map(w => w.correct))).size, names: steps.slice(2, 12).map(s => s.name).join(), verbs: steps.filter(s => s.name.includes('פעלים חריגים') && s.words[0].form).length, words: (await loadLevel(13)).length };
    await quizStep(13, 2); await new Promise(r => setTimeout(r, 200));
    out.first = wordsData.map(w => w.word).sort().join(); out.he = wordsData.every(w => /[֐-׿]/.test(w.correct));
    leaveToMenu(); learnProgress[13] = [2];
    await quizStep(13, 2); await new Promise(r => setTimeout(r, 200));
    const q = wordsData.find(w => w.word === 'go');
    out.go = q && { correct: q.correct, ask: q.ask, ok: q.dynamics.length === 3 && !q.dynamics.includes('went') && new Set(q.dynamics).size === 3 };
    leaveToMenu(); delete learnProgress[13];
    return out;
  });
  check(past.n === 24 && past.verbs === 10 && past.words === 380 && past.sent === 100 && past.names === Array.from({ length: 10 }, (_, i) => `פעלים חריגים ${i + 1}`).join() && past.first === ['went','came','ate','drank','saw','ran','swam','sang','slept','sat'].sort().join() && past.he, `stage 3: 24 topics, 10 of them the irregular verbs by their meaning first, and all 100 verbs are asked in a past sentence (${JSON.stringify(past).slice(0, 300)})`);
  check(past.go?.correct === 'went' && past.go.ask === 'עבר' && past.go.ok, `💜 round of a green verbs topic: go -> went among 3 wrong forms (${JSON.stringify(past.go)})`);
  await page.select('#cat-level-select', '14');
  await page.waitForFunction(() => localStorage.getItem('englishquiz-verb-tense') === '14' && document.querySelectorAll('#cat-list .cat-row').length === 14, { timeout: 5000 });
  check(true, 'any stage can be chosen with nothing passed: stage 4 shows its 14 topics');
  // stage 6: questions and negatives in every tense
  await page.select('#cat-level-select', '16');
  await page.waitForFunction(() => localStorage.getItem('englishquiz-verb-tense') === '16' && document.querySelectorAll('#cat-list .cat-row').length === 10, { timeout: 5000 });
  const six = await page.evaluate(async () => {
    await quizStep(16, 0); await new Promise(r => setTimeout(r, 200));
    const out = { n: wordsData.length, kinds: [...new Set(wordsData.map(w => w.correct))].sort().join(), name: lvName(16), last: VERB_LAST, exam: [examSize(16, 1), examPass(16, 1), examSize(16, 2), examPass(16, 2)].join() };
    leaveToMenu(); return out;
  });
  check(six.n === 10 && six.kinds === 'Did,Do,Does,Will' && six.name === 'שלב 6 – שאלות ושלילה' && six.last === 16 && six.exam === '100,90,50,41', `stage 6: 10 topics, its first quiz mixes Did, Do, Does and Will (${JSON.stringify(six)})`);
  // 🎁 the big quizzes: 9 of 10 to win the first; the second 10 rounds, 41 / 42 ... of 50, 50 coins each (a short stage: the same share)
  const ex = await page.evaluate(async () => {
    await loadLevel(15); const fut = learnSteps(await loadLevel(14)).filter(s => s.name.includes('כל הפעלים בעתיד')).flatMap(s => s.words.map(w => w.correct));
    const out = { s1: examSize(11, 1), p1: examPass(11, 1), s2: examSize(11, 2), p2: examPass(11, 2), c2: tierBonusOf(11, 2), short: [examSize(15, 1), examPass(15, 1), examSize(15, 2), examPass(15, 2)].join(), fut: new Set(fut).size, will: fut.every(a => a.startsWith('will ')) };
    await startLevelExam(11, 2); await new Promise(r => setTimeout(r, 200));
    out.n = wordsData.length; out.form = wordsData.every(w => w.word.includes('___'));
    leaveToMenu();
    const g0 = grandTotal; levelBonus(11, 0, 2); document.getElementById('level-bonus')?.remove();
    out.after = { wins: verbWins(11), pass: examPass(11, 2), coins: grandTotal - g0, taken: prizeTaken(11, 2) };
    for (let k = 1; k < 10; k++) levelBonus(11, 0, 2);
    document.getElementById('level-bonus')?.remove();
    out.end = { wins: verbWins(11), taken: prizeTaken(11, 2), saved: JSON.parse(localStorage.getItem('englishquiz-verb-exam2'))[11] };
    return out;
  });
  check(ex.s1 === 100 && ex.p1 === 90 && ex.s2 === 50 && ex.p2 === 41 && ex.c2 === 50 && ex.n === 50 && ex.form && ex.short === '100,90,50,41' && ex.fut === 100 && ex.will, `the big quizzes: 100 questions / 90 to win; then 50, 41 to win, 50 coins; the last stage the same; all 100 verbs are asked in the future (${JSON.stringify(ex)})`);
  check(ex.after.wins === 1 && ex.after.pass === 42 && !ex.after.taken && ex.after.coins >= 50 && ex.end.wins === 10 && ex.end.taken && ex.end.saved === 10, `won once: the next round needs 42; after 10 rounds it is taken (${JSON.stringify(ex.after)} ${JSON.stringify(ex.end)})`);
  // once: marks and prizes of the old 3 tenses start fresh
  await page.evaluate(() => { localStorage.removeItem('englishquiz-verbs-stages1'); localStorage.setItem('englishquiz-learn-progress-probe', '1'); });
  const keys = await page.evaluate(() => ({ learn: LEARN_KEY, purple: PURPLE_KEY, b1: LEVEL_BONUS_KEY }));
  await page.evaluate(k => { localStorage.setItem(k.learn, JSON.stringify({ 3: [0, 1], 12: [0, 1, 2] })); localStorage.setItem(k.b1, JSON.stringify([2, 12])); localStorage.setItem('englishquiz-verb-exam2', '{"12":4}'); localStorage.setItem('englishquiz-verb-tense', '13'); localStorage.removeItem('englishquiz-learn-progress-probe'); }, keys);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => typeof learnProgress !== 'undefined' && localStorage.getItem('englishquiz-verbs-stages1'), { timeout: 8000 });
  const mig = await page.evaluate(() => ({ l3: (learnProgress[3] || []).length, l12: learnProgress[12], b: levelBonusGiven.join(), ex: JSON.stringify(verbExam2), tense: localStorage.getItem('englishquiz-verb-tense') }));
  check(mig.l3 === 2 && !mig.l12 && mig.b === '2' && mig.ex === '{}' && mig.tense === null, `once: the old tenses' marks, prizes and rounds start fresh, the levels' stay (${JSON.stringify(mig)})`);
  await page.evaluate(() => { leaveToMenu(); openMode('category'); });
  const back = await page.evaluate(() => ({ vm: verbMode, tabs: document.getElementById('start-screen').classList.contains('verb-mode') ? 'none' : 'shown', v: document.getElementById('cat-level-select').value }));
  check(!back.vm && back.tabs !== 'none' && +back.v >= 1 && +back.v <= 10, `📚 learning still shows the levels (${JSON.stringify(back)})`);
  await page.close();
}
async function testPenalty() {
  console.log('\n[penalty] games with friends: a wrong answer costs a point (not below 0)');
  const page = await openPage();
  const r = await page.evaluate(() => {
    const sent = []; const had = !!window.cloud; window.cloud = window.cloud || {}; const oldSet = cloud.duelSet, oldG = cloud.groupSet;
    cloud.duelSet = (id, p) => { sent.push(p); return Promise.resolve(); }; cloud.groupSet = (id, p) => { sent.push(p); return Promise.resolve(); };
    const out = {};
    // 1 vs 1: a wrong first answer -> −1 to it, +1 to the other; at 0 it stays 0
    let D = { id: 'd', game: 'truefalse', resolved: 0, hl: 0, data: { sa: 2, sb: 1, pa: { n: 1, ok: false, ms: 300 }, pb: null } }; duel = D;
    duelResolve(D, 1); out.duel = [sent[0].sa, sent[0].sb];
    D = { id: 'd', game: 'truefalse', resolved: 0, hl: 0, data: { sa: 0, sb: 0, pa: { n: 1, ok: false, ms: 300 }, pb: null } }; duel = D;
    duelResolve(D, 1); out.duel0 = [sent[1].sa, sent[1].sb];
    D = { id: 'd', game: 'truefalse', resolved: 0, hl: 0, data: { sa: 1, sb: 1, pa: null, pb: { n: 1, ok: true, ms: 300 } } }; duel = D;
    duelResolve(D, 1); out.right = [sent[2].sa, sent[2].sb];
    // a group: the first right one +1; every wrong one −1; no answer (time ran out) nothing
    D = { id: 'g', act: ['u1', 'u2', 'u3', 'u4'], resolved: 0, data: { sc: { u1: 1, u2: 2, u3: 0, u4: 3 }, ans: {
      u1: { n: 1, ok: true, ms: 900 }, u2: { n: 1, ok: false, ms: 200 }, u3: { n: 1, ok: false, ms: 250 }, u4: { n: 1, ok: false, none: true, ms: 9000 } } } }; duel = D;
    groupResolve(D, 1); out.group = sent[3].sc; out.bad = sent[3].res.bad;
    duel = null; cloud.duelSet = oldSet; cloud.groupSet = oldG; if (!had) delete window.cloud;
    return out;
  });
  check(r.duel.join() === '1,2', `1 vs 1: a wrong answer -> −1 to it and the point to the other (2:1 -> ${r.duel})`);
  check(r.duel0.join() === '0,1', `1 vs 1: not below 0 (${r.duel0})`);
  check(r.right.join() === '1,2', `1 vs 1: a right answer still gives +1 (${r.right})`);
  // 1 vs 1: wrong in the last question -> the next one can't be answered in its first second
  const lk = await page.evaluate(async () => {
    const D = { id: '', me: 'a', game: 'truefalse', noTime: true, round2: 0, timers: [], q: document.createElement('div'), text: document.createElement('div'), wrongLast: true };
    duel = D;
    duelAskWord(D, { n: 1, en: 'dog', he: 'כלב', ans: TF_YES, opts: [TF_YES, TF_NO] });
    const at0 = [...D.ans.children].every(b => b.disabled), t0 = D.text.textContent;
    await new Promise(f => setTimeout(f, 1150));
    const at1 = [...D.ans.children].every(b => !b.disabled);
    D.wrongLast = false; duelAskWord(D, { n: 2, en: 'cat', he: 'חתול', ans: TF_YES, opts: [TF_YES, TF_NO] });
    const free = [...D.ans.children].every(b => !b.disabled);
    D.timers.forEach(clearTimeout); duel = null;
    return { at0, at1, free, t0 };
  });
  check(lk.at0 && lk.t0.includes('מחכים') && lk.at1 && lk.free, `1 vs 1: after a wrong answer the next question is locked for a second, then open; otherwise open at once (${JSON.stringify(lk)})`);
  const gl = await page.evaluate(async () => {
    const D = { id: '', me: 'u2', act: ['u1', 'u2'], left: new Set(), game: 'truefalse', noTime: true, round2: 0, timers: [], q: document.createElement('div'), text: document.createElement('div'), wrongLast: true };
    duel = D;
    groupAskWord(D, { n: 1, en: 'dog', he: 'כלב', ans: TF_YES, opts: [TF_YES, TF_NO] });
    const at0 = [...D.ans.children].every(b => b.disabled), t0 = D.text.textContent;
    await new Promise(f => setTimeout(f, 1150));
    const at1 = [...D.ans.children].every(b => !b.disabled), t1 = D.text.textContent;
    D.timers.forEach(clearTimeout); duel = null;
    return { at0, at1, t0, t1 };
  });
  check(gl.at0 && gl.t0.includes('מחכים') && gl.at1 && !gl.t1.includes('מחכים'), `a group: after a wrong answer the next question is locked for a second too (${JSON.stringify(gl)})`);
  check(JSON.stringify(r.group) === JSON.stringify({ u1: 2, u2: 1, u3: 0, u4: 3 }) && r.bad.join() === 'u2,u3', `a group: right +1, each wrong −1 (not below 0), no answer nothing (${JSON.stringify(r.group)})`);
  await page.close();
}
async function testHeTr() {
  console.log('\n[hetr] the 🔤 square on the home screen: a free Hebrew -> English box');
  const page = await openPage();
  const urls = [];
  page.on('request', r => { if (r.url().includes('translate.googleapis.com')) urls.push(r.url()); });
  const before = await page.evaluate(() => document.getElementById('words-input').value);
  await page.evaluate(() => { grandTotal = 100; localStorage.setItem(TOTAL_KEY, '100'); showHome(); });
  await page.click('#home-translate');
  check(await page.$eval('#he-tr-input', e => e.offsetParent !== null) && await page.$eval('#home-screen', e => getComputedStyle(e).display === 'none'), 'the 🔤 square opens the translate screen');
  check(JSON.parse(await page.evaluate(() => localStorage.getItem('englishquiz-session'))).screen === 'translate', 'the app reopens there');
  await page.type('#he-tr-input', 'כלב');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => !/מתרגם/.test(document.getElementById('he-tr-out').textContent) && document.getElementById('he-tr-out').textContent, { timeout: 10000 });
  const out = await page.$eval('#he-tr-out', e => e.textContent);
  check(urls.some(u => /sl=iw&tl=en/.test(u) && u.includes(encodeURIComponent('כלב'))), 'it asks Google from Hebrew to English');
  check(out === 'תַּרְגּוּם', `it shows Google's answer (got "${out}")`);
  check(await page.evaluate(() => document.getElementById('words-input').value) === before, 'nothing is added to the word list');
  check(await page.evaluate(() => grandTotal === 99 && localStorage.getItem(TOTAL_KEY) === '99'), 'a translation costs 1 🪙 (saved)');
  const cleared = await page.evaluate(() => { const v = document.getElementById('he-tr-input').value, o = document.getElementById('he-tr-out').textContent;
    document.getElementById('he-tr-clear').click(); const r = [v, o, document.getElementById('he-tr-input').value, document.getElementById('he-tr-out').textContent, document.getElementById('he-tr-say').hidden];
    document.getElementById('he-tr-input').value = v; document.getElementById('he-tr-out').textContent = o; document.getElementById('he-tr-say').hidden = false; return r; });
  check(cleared[0] && cleared[1] && cleared[2] === '' && cleared[3] === '' && cleared[4], '🧹 clears the typed text and the answer');
  const broke = await page.evaluate(async () => { const t = grandTotal, o = document.getElementById('he-tr-out').textContent; grandTotal = 0; document.getElementById('he-tr-input').value = 'ים';
    await translateHeBox(); const r = [document.getElementById('he-tr-out').textContent, grandTotal]; grandTotal = t; document.getElementById('he-tr-out').textContent = o; document.getElementById('he-tr-input').value = 'כלב'; document.getElementById('he-tr-say').hidden = false; return r; });
  check(/אין מספיק מטבעות/.test(broke[0]) && broke[1] === 0, `with no coins it doesn't translate (${broke[0]})`);
  const kids = await page.evaluate(async () => { const t = grandTotal, o = document.getElementById('he-tr-out').textContent, r = [];
    for (const w of ['אתה מפגר', 'בן זונה', 'לך לחרא']) { document.getElementById('he-tr-input').value = w; await translateHeBox(); r.push(document.getElementById('he-tr-out').textContent); }
    const ok = [badWords('the dog is stupid'), badWords('כוסות מים'), badWords('אני אוהב את אמא'), badWords('תחתונים'), badWords('stupidly'), badWords('class')];
    const spent = t - grandTotal; document.getElementById('he-tr-out').textContent = o; document.getElementById('he-tr-input').value = 'כלב'; document.getElementById('he-tr-say').hidden = false; return { r, ok, spent }; });
  check(kids.r.every(x => /לא מתאים לילדים/.test(x)) && kids.spent === 0, `words not for children aren't translated, and cost nothing (${kids.r.join(' | ')})`);
  check(JSON.stringify(kids.ok) === JSON.stringify([true, false, false, false, false, false]), `the check is by whole word: a bad English word is caught; כוסות, תחתונים, class are fine (${kids.ok})`);
  check(await page.$eval('#he-tr-say', e => e.offsetParent !== null), 'a 🔊 button appears next to the English');
  const said = await page.evaluate(() => { const got = []; const o = window.speakText; window.speakText = w => got.push(w); document.getElementById('he-tr-say').click(); window.speakText = o; return got; });
  check(said.length === 1 && said[0] === 'תַּרְגּוּם', `🔊 reads the English aloud (${said.join()})`);
  // 🔇 auto-read: off at first (the translation above was not read); turned on, a new translation is read by itself
  check(await page.$eval('#he-tr-auto', e => e.getAttribute('aria-pressed') === 'false' && e.textContent.includes('כבוי')), 'auto-read starts off');
  await page.click('#he-tr-auto');
  check(await page.$eval('#he-tr-auto', e => e.getAttribute('aria-pressed') === 'true' && e.textContent.includes('פועל')) && await page.evaluate(() => localStorage.getItem('englishquiz-tr-autoread')) === '1', 'tapping turns it on (saved)');
  const auto = await page.evaluate(async () => { const got = []; const o = window.speakText; window.speakText = w => got.push(w);
    document.getElementById('he-tr-input').value = 'בית'; await translateHeBox(); window.speakText = o; return got; });
  check(auto.length === 1 && auto[0] === 'תַּרְגּוּם', `with auto-read on the translation is read by itself (${auto.join()})`);
  await page.click('#he-tr-auto');
  check(await page.evaluate(() => localStorage.getItem('englishquiz-tr-autoread')) === '0', 'tapping again turns it off');
  await page.$eval('#he-tr-input', e => { e.value = ''; });
  await page.click('#he-tr-btn');
  check(await page.$eval('#he-tr-out', e => e.textContent) === '' && await page.$eval('#he-tr-say', e => e.offsetParent === null), 'an empty box clears the answer and hides 🔊');
  await page.close();
  // 🎤 in the Android app: the phone's speech window hears Hebrew, it is written in the box and translated
  const app = await openPage();
  await app.evaluate(() => {
    grandTotal = 100; window.EnglishQuizApp = { canListen: () => true, listenHebrew: () => setTimeout(() => window.onHebrewSpeech('חתול'), 50) };
    openTranslate();
  });
  const asked = [];
  app.on('request', r => { if (r.url().includes('sl=iw&tl=en')) asked.push(r.url()); });
  await app.click('#he-tr-mic');
  await app.waitForFunction(() => document.getElementById('he-tr-out').textContent === 'תַּרְגּוּם', { timeout: 10000 }).catch(() => {});
  check(await app.$eval('#he-tr-input', e => e.value) === 'חתול', 'the Hebrew heard is written in the box');
  check(asked.some(u => u.includes(encodeURIComponent('חתול'))) && await app.$eval('#he-tr-out', e => e.textContent) === 'תַּרְגּוּם', 'and sent to Google to translate');
  await app.evaluate(() => window.onHebrewSpeech(''));
  check(await app.$eval('#he-tr-out', e => e.textContent) === 'לא שמעתי, נסו שוב', 'nothing heard: asks to try again');
  // Google doesn't answer (and a pause from the photo words is on): MyMemory translates instead; both fail: the message
  const mm = await openPage((n, service) => service === 'google' ? 'fail' : 'ok');
  await mm.evaluate(() => { grandTotal = 100; trBlockedUntil = Date.now() + 60000; openTranslate(); document.getElementById('he-tr-input').value = 'שלום'; translateHeBox(); });
  await mm.waitForFunction(() => !/מתרגם/.test(document.getElementById('he-tr-out').textContent), { timeout: 15000 }).catch(() => {});
  check(await mm.$eval('#he-tr-out', e => e.textContent) === 'תרגום' && mm.tr.google === 2 && mm.tr.mm === 1, `Google fails twice: MyMemory translates (${await mm.$eval('#he-tr-out', e => e.textContent)}; google ${mm.tr.google}, mm ${mm.tr.mm})`);
  await mm.close();
  const none = await openPage(() => 'fail');
  await none.evaluate(() => { grandTotal = 100; openTranslate(); document.getElementById('he-tr-input').value = 'שלום'; translateHeBox(); });
  await none.waitForFunction(() => !/מתרגם/.test(document.getElementById('he-tr-out').textContent), { timeout: 15000 }).catch(() => {});
  check(await none.$eval('#he-tr-out', e => e.textContent) === 'אין חיבור לתרגום כרגע, נסו שוב עוד מעט', 'no service answers: says so');
  await none.close();
  await app.click('#translate-back');
  check(await app.$eval('#home-screen', e => getComputedStyle(e).display !== 'none'), 'back goes to the home screen');
  await app.close();
}
const TESTS = { edited: testEdited, reading: testReading, fire: testFire, wordbank: testWordbank, random: testRandom, layout: testLayout, back: testBack, tabs: testTabs, streak: testStreak, pairs: () => eachFixture('pairs', testPairs), list: () => eachFixture('list', testList), translation: testTranslationRetry, practice: testPractice, chooser: testChooser, header: testHeader, persist: testPersist, learn: testLearn, purple: testPurple, mid: testMid, shop: testShop, box: testBox, phoneback: testPhoneBack, avatar: testAvatar, celebrate: testCelebrate, boxextra: testBoxExtra, keep: testKeep, wand: testWand, pictures: testPictures, name: testName, top: testTop, history: testHistory, listlearn: testListLearn, games: testGames, shapes: testShapes, split: testSplit, ice: testIce, games2: testGames2, update: testUpdate, friends: testFriends, house: testHouse, battle: testBattle, gear: testGear, pets: testPets, duel: testDuel, group: testGroup, settings: testSettings, photocheck: testPhotoCheck, bank2: testBank2, hetr: testHeTr, penalty: testPenalty, verbs: testVerbs };
try {
  let ran = 0;
  for (const [name, run] of Object.entries(TESTS)) {
    if (!wanted(name)) continue;
    await run(); ran++;
  }
  if (!ran) { console.error(`Nothing ran (known tests: ${Object.keys(TESTS).join(', ')}; or fast / slow / all / core, comma-separated).`); process.exitCode = 2; }
} finally {
  await browser.close();
  server.close();
}

console.log(failures.length ? `\n${failures.length} check(s) FAILED` : '\nAll checks passed');
process.exit(process.exitCode || (failures.length ? 1 : 0));
