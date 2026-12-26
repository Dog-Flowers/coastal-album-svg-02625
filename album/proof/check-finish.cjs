const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

async function check(browser, width, height) {
  const mobile = width < 600;
  const page = await browser.newPage({
    viewport: { width, height }, offline: true, isMobile: mobile, hasTouch: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference'
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.on('request', req => { if (/^https?:/.test(req.url())) errors.push('HTTP'); });
  page.on('websocket', () => errors.push('WebSocket'));
  const click = id => mobile ? page.locator('#' + id).tap() : page.locator('#' + id).press('Enter');
  const text = id => page.locator('#' + id).innerText();
  const third = page.locator('#photos article').last();
  async function pending() {
    assert.equal(await text('count'), '2 / 3');
    assert.equal(await text('percent'), '—');
    assert.equal(await text('size'), '10.00 MB / 总量未知');
    assert.equal(await third.locator('small').innerText(), '7.00 / ? MB');
    assert.equal(await third.getAttribute('data-stage'), 'loading');
    assert.equal(await third.locator('.cover').getAttribute('y'), '310');
    assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'), null);
    assert.match(await text('current'), /月下群山/);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  // Retain delayed callbacks, even canceled ones, to simulate late and duplicate deliveries.
  await page.addInitScript(() => {
    window.signals = [];
    window.setTimeout = (fn, ms, ...args) => -window.signals.push(() => fn(...args));
  });
  const signal = index => page.evaluate(i => window.signals[i](), index);
  const lastByte = () => page.waitForSelector('#photos article:last-child[data-loaded="7000000"]');
  async function cleared() {
    assert.deepEqual(await page.locator('#photos article').evaluateAll(cards =>
      cards.map(card => Number(card.dataset.loaded))), [0, 0, 0]);
    assert.equal(await text('count'), '0 / 3');
  }
  await page.goto(pathToFileURL(require('node:path').join(__dirname, '..', 'index.html')).href);
  await click('unknown');
  await click('start');
  await lastByte();
  await page.waitForTimeout(5000);
  await pending();
  assert.equal(await text('status'), '等待结束信号');
  await page.screenshot({path:require('node:path').join(__dirname, 'waiting-' + width + '.png'),fullPage:true});
  if (mobile) {
    assert.equal(await page.locator('#bar').evaluate(e => getComputedStyle(e).animationName), 'none');
    assert.equal(await page.locator('.scan').first().evaluate(e => getComputedStyle(e).display), 'none');
  }
  await click('start');
  await signal(0);
  await pending();
  assert.equal(await text('status'), '已暂停');
  await click('start');
  await signal(0);
  await pending();
  await click('cancel');
  await cleared();
  await click('start');
  await lastByte();
  await signal(1);
  await pending();
  await click('normal');
  await cleared();
  await click('unknown');
  await click('start');
  await lastByte();
  await signal(2);
  await pending();
  await signal(3);
  await signal(3);
  assert.equal(await text('count'), '3 / 3');
  assert.equal(await text('percent'), '100%');
  assert.equal(await text('size'), '10.00 MB / 10 MB');
  assert.equal(await third.locator('small').innerText(), '7.00 / 7 MB');
  assert.equal(await third.locator('.cover').getAttribute('y'), '0');
  assert.equal(await page.locator('#meter').getAttribute('aria-valuenow'), '100');
  await page.screenshot({path:require('node:path').join(__dirname, 'done-' + width + '.png'),fullPage:true});
  await click('start');
  await signal(3);
  await page.waitForSelector('#photos article:first-child:not([data-loaded="0"])');
  assert.equal(await third.getAttribute('data-loaded'), '0');
  assert.equal(await text('count'), '0 / 3');
  assert.equal(await text('percent'), '—');
  assert.deepEqual(errors, []);
  console.log(width, '5s pending, pause, cancel, switch, stale, duplicate, finish, replay passed');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    console.log(browser.version());
    await Promise.all([check(browser, 375, 812), check(browser, 1280, 860)]);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
