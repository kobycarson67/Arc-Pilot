const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('index.html','utf8');

test('Open Shop displays recorded states without invalid rubric descriptions', () => {
  const start = source.indexOf('function ratingDisplay(');
  const end = source.indexOf('function avg(',start);
  assert.ok(start >= 0 && end > start);
  const ctx = {ratingNames:{2:'Developing'},escapePhotoText:s=>s.replace('<','&lt;')};
  vm.runInNewContext(source.slice(start,end),ctx);
  const competency = {levels:{2:'Uses < marked limit.',NE:'not a numeric rubric level'}};
  assert.match(ctx.ratingDisplay('NE'),/^NE . No Evidence$/);
  assert.equal(ctx.ratingDisplay(2),'2 Developing');
  assert.equal(ctx.ratingDisplay('ABS'),'Absent / Excused');
  assert.equal(ctx.ratingDisplay(undefined),'Not Assessed');
  assert.equal(ctx.openShopRatingDescription(competency,2),'<br><span class="small">Uses &lt; marked limit.</span>');
  for (const value of ['NE','ABS',undefined,1]) assert.equal(ctx.openShopRatingDescription(competency,value),'');
  assert.equal((source.match(/\x24\{ratingDisplay\([xg]\.r\)\}/g)||[]).length,5);
  assert.equal((source.match(/\x24\{openShopRatingDescription\(x\.c,x\.r\)\}/g)||[]).length,2);
  assert.doesNotMatch(source,/ratingNames\[[xg]\.r\]/);
});
