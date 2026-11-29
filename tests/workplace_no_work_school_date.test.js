const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),a=html.indexOf('const workplaceMutationClaims = new Set();'),b=html.indexOf('function recalcWeeklyWorkplace(',a);
assert.ok(a>=0&&b>a);
function fixture(status,confirmed,attendance=[]) {
  const calls=[],notices=[],draws=[],prompts=[];
  let release;
  const scope={id:'scope'};
  const ctx={students:()=>[{id:'fictional',name:'Fictional'}],activeSection:()=>scope,workplaceDayKey:()=>'mon',dateKey:()=>'2026-11-23',
    navCurrentView:'workplace',navMark:{revision:1},batchBAuthorityActive:()=>true,simulationScenarioAuthorityActive:()=>false,
    simulationActive:()=>null,batchAAuthorityActive:()=>true,batchAAuthorityRuntime:{projectionCache:{get:()=>({snapshot:{attendance}})}},attendanceStatus:()=>status,confirm:text=>{prompts.push(text);return confirmed},alert:x=>notices.push(x),showArcFeedback:()=>{},
    document:{getElementById:()=>null},renderWholeClassWorkplace:()=>draws.push('workplace'),
    p8RouteAuthority:(action,payload)=>{calls.push({action,payload});return new Promise(ok=>release=ok)}};
  vm.runInNewContext(html.slice(a,b),ctx);
  return {submit:()=>ctx.recordNoWorkCompletedForStudent('fictional'),ctx,calls,draws,notices,prompts,resolve:()=>release()};
}
test('explicit No Work Completed uses the exact ISO school date instead of the weekday key',async()=>{
  const f=fixture('present',true),pending=f.submit();
  assert.equal(f.calls.length,1);assert.equal(f.calls[0].action,'workplace-no-work');
  assert.equal(f.calls[0].payload.schoolDate,'2026-11-23');assert.equal(f.calls[0].payload.sectionId,'scope');
  assert.equal(f.calls[0].payload.instructorConfirmed,true);
  f.resolve();await pending;assert.deepEqual(f.draws,['workplace']);
});
test('cancel, excluded attendance, and leaving the workspace cannot create an inappropriate redraw',async()=>{
  for(const [status,confirmed] of [['present',false],['excused',true],['unexcused',true],['activity',true],['noclass',true]]){
    const f=fixture(status,confirmed);await f.submit();assert.deepEqual(f.calls,[]);assert.deepEqual(f.draws,[]);
  }
  const f=fixture('present',true),pending=f.submit();
  f.ctx.navMark.revision++;f.ctx.navCurrentView='main';f.resolve();await pending;
  assert.equal(f.calls.length,1);assert.deepEqual(f.draws,[]);
});

test('a pending No Work Completed suppresses repeat confirmation and write',async()=>{
  const f=fixture('present',true),pending=f.submit();
  await f.submit();
  assert.equal(f.prompts.length,1);
  assert.equal(f.calls.length,1);
  f.resolve();await pending;
  const retry=f.submit();assert.equal(f.prompts.length,2);f.resolve();await retry;
});
test('unrecorded attendance must be made explicit in the same confirmation',async()=>{
  const missing=fixture('present',false);await missing.submit();
  assert.match(missing.prompts[0],/Attendance has not been recorded.*confirm this student was present/);
  assert.deepEqual(missing.calls,[]);
  const recorded=fixture('present',false,[{studentId:'fictional',sectionId:'scope',schoolDate:'2026-11-23',lifecycle:'active'}]);
  await recorded.submit();assert.doesNotMatch(recorded.prompts[0],/Attendance has not been recorded/);
});
