// uso: node shot.js in.svg out.png size [transparent]
const { chromium } = require('playwright');
(async () => {
  const [,, inp, out, size, transp] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +size, height: +size }, deviceScaleFactor: 1 });
  const svg = require('fs').readFileSync(inp, 'utf8');
  await p.setContent(`<html><body style="margin:0;background:${transp ? 'transparent' : '#fff'}">${svg}</body></html>`);
  await p.screenshot({ path: out, omitBackground: !!transp });
  await b.close();
})();
