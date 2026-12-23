const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('index.html','utf8');
const extract=(start,end)=>{const a=source.indexOf(start),b=source.indexOf(end,a+1);assert(a>=0&&b>a);return source.slice(a,b)};
(async()=>{
 let date='2026-11-28',redraw=[],mark=0,complete,alerts=[],modal=null;
 const ctx={document:{querySelector:()=>modal},simulationScenarioAuthorityActive:()=>false,batchAAuthorityActive:()=>true,attendanceAuthorityAdapter:{runV8:()=>new Promise(ok=>complete=ok)},navCurrentView:'attendance-class',state:{activeSectionId:'P1'},navMark:{revision:1},displayedClassAttendanceDate:()=>date,dateKey:()=> '2026-11-28',renderAttendanceEntry:d=>redraw.push(d),markAutomaticOneDriveChange:()=>mark++,navRender:v=>redraw.push(v),renderMainMenu:()=>redraw.push('main'),alert:x=>alerts.push(x)};
 const r=source.match(/^function rerenderAuthoritativeMutation.*$/m);assert(r);
 vm.runInNewContext(r[0]+'\n'+extract('async function routeAttendanceAuthority(', '\nfunction '),ctx);
 const start=ctx.routeAttendanceAuthority('pass-start',{});complete({});await start;assert.deepEqual(redraw,['2026-11-28']);
 const newer=ctx.routeAttendanceAuthority('pass-return',{});date='2026-11-16';ctx.navMark.revision++;complete({});await newer;assert.deepEqual(redraw,['2026-11-28'],'must not repaint over a newer date');
 date='2026-11-28';const different=ctx.routeAttendanceAuthority('pass-start',{});ctx.state.activeSectionId='P2';complete({});await different;assert.deepEqual(redraw,['2026-11-28'],'must not repaint a newer class');
 ctx.state.activeSectionId='P1';const dialog=ctx.routeAttendanceAuthority('pass-return',{});modal={};complete({});await dialog;assert.deepEqual(redraw,['2026-11-28'],'must not dismiss a dialog opened during save');modal=null;
 ctx.navCurrentView='roster';const roster=ctx.routeAttendanceAuthority('pass-start',{});complete({});await roster;assert.deepEqual(redraw,['2026-11-28','roster']);assert.equal(mark,5);
 vm.runInNewContext(extract('function classPassControlsAreLive(', '\nfunction closeQuickPassMenu'),ctx);
 date='2026-11-16';ctx.navCurrentView='attendance-class';assert.equal(ctx.classPassControlsAreLive(),false);
 ctx.startStudentPass('s','bathroom');ctx.returnStudentPass('pass');assert.equal(alerts.length,2,'old historical controls must not call pass storage handlers');
 date='2026-11-28';assert.equal(ctx.classPassControlsAreLive(),true);
 // Exact known end is not an unknown bell. The live UI must refuse before either authority writes.
 const RealDate=Date;let now='2027-01-04T17:45:00Z',day='2027-01-04',end=now,plan={dayType:'school',instructionMode:'regular'},writes=[],legacyWrites=0;
 Object.assign(ctx,{Date:class extends RealDate{constructor(...args){super(...(args.length?args:[now]))}static now(){return Date.parse(now)}},dateKey:()=>day,displayedClassAttendanceDate:()=>day,activeSection:()=>({id:'P3',period:'3'}),sectionStudents:()=>[{id:'s',name:'Fictional'}],activePasses:()=>[],dayPlan:()=>plan,parseLocalDate:()=>null,passSectionEndAt:()=>end,PASS_REASONS:{office:'Office'},routeAttendanceAuthority:(action,payload)=>{writes.push({action,payload});return payload}});
 for(const [d,bell] of [['2027-01-04','2027-01-04T17:45:00Z'],['2027-01-08','2027-01-08T17:02:00Z']]){
  day=d;end=bell;now=bell;ctx.startStudentPass('s','office');assert.match(alerts.at(-1),/class has ended/);now=new RealDate(RealDate.parse(bell)+1000).toISOString();ctx.startStudentPass('s','office');assert.match(alerts.at(-1),/class has ended/);now=new RealDate(RealDate.parse(bell)-1000).toISOString();ctx.startStudentPass('s','office');assert.equal(writes.at(-1).payload.leftAt,now);assert.equal(writes.at(-1).payload.schoolDate,day);
 }
 assert.equal(writes.length,2);plan={dayType:'holiday',instructionMode:'none'};end=null;ctx.startStudentPass('s','office');assert.match(alerts.at(-1),/No instruction/);assert.equal(writes.length,2);
 plan={dayType:'school',instructionMode:'regular'};ctx.startStudentPass('s','office');assert.equal(writes.length,3,'unresolved bell remains existing policy');
 console.log('PASS live pass routing, preserved date/section, direct historical guard and stale repaint');
})().catch(e=>{console.error(e);process.exitCode=1});
