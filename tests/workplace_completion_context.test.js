const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs');
const app=fs.readFileSync('index.html','utf8');
const start=app.indexOf('async function runWholeClassWorkplaceUpdate('),lock=app.indexOf('const workplaceMutationClaims = new Set();'),lockEnd=app.indexOf('async function recordNoWorkCompletedForStudent(',lock);
const end=app.indexOf('\nfunction ',app.indexOf('function quickStatus(',start)+1);
assert.ok(start>=0&&end>start);
function fixture() {
  let overlay={label:'original'},section={id:'A'},date='2026-11-23',roster=[{id:'one'}],resolve;
  const writes=[],feedback=[],busy=[];
  const context = {
    simulationActive:()=>null,showArcFeedback:(...args)=>busy.push(args),navCurrentView:'workplace',navMark:{revision:1},activeSection:()=>section,dateKey:()=>date,students:()=>roster,
    document:{getElementById:()=>overlay},
    closeWorkOverlay:()=>feedback.push('close'),openWholeClassDeduction:id=>feedback.push(id),
    addWorkplaceDeduction:(...p)=>{writes.push(p);return new Promise(ok=>resolve=ok)},
    setWorkplaceDayStatus:(...p)=>{writes.push(p);return new Promise(ok=>resolve=ok)}
  };
  vm.runInNewContext(app.slice(lock,lockEnd)+app.slice(start,end),context);
  return {context,writes,feedback,busy,resolve:()=>resolve('saved'),replaceOverlay:()=>{overlay={label:'new'}},closeOverlay:()=>{overlay=null},changeSection:()=>{section={id:'B'}},nextDay:()=>{date='2026-11-24'},replaceClass:()=>{roster=[]}};
}
test('same Workplace dialog still refreshes after real promise completion',async()=>{
  const f=fixture(),pending=f.context.quickDeduction('one','offtask');
  assert.deepEqual(f.writes,[['one','offtask']]);assert.deepEqual(f.feedback,[]);
  f.resolve();assert.equal(await pending,'saved');assert.deepEqual(f.feedback,['close','one']);
});
test('competing status and deductions cannot overtake the first in-flight save',async()=>{
  const f=fixture(),first=f.context.quickStatus('one','excused');
  await f.context.quickStatus('one','present');
  await f.context.quickDeduction('one','offtask');
  assert.deepEqual(f.writes,[['one','excused']]);assert.equal(f.busy.length,2);
  f.resolve();await first;
  const later=f.context.quickStatus('one','present');
  assert.deepEqual(f.writes,[['one','excused'],['one','present']]);f.resolve();await later;
});
test('a pending Workplace update never replaces a different or newer screen',async()=>{
  for(const move of [f=>{f.context.navCurrentView='attendance-class'},f=>{f.context.navMark.revision++},f=>f.replaceOverlay(),f=>f.closeOverlay(),f=>f.changeSection(),f=>f.nextDay(),f=>f.replaceClass()]){
    const f=fixture(),pending=f.context.quickStatus('one','excused');
    move(f);f.resolve();assert.equal(await pending,'saved');assert.deepEqual(f.writes,[['one','excused']]);assert.deepEqual(f.feedback,[]);
  }
});
