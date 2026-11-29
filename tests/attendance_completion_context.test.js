const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
const body=source.slice(source.indexOf('function classAttendanceRoster('),source.indexOf('function attendanceSummary('));
const route=source.slice(source.indexOf('async function routeAttendanceAuthority('),source.indexOf('\nfunction ',source.indexOf('async function routeAttendanceAuthority(')));
const redraw=[],writes=[],pending=[];let date='2026-11-16',modal=null,syncSignals=0;
const ctx={navCurrentView:'attendance-class',state:{activeSectionId:'section-a'},navMark:{revision:1},displayedClassAttendanceDate:()=>date,document:{querySelector:()=>modal},dateKey:()=> '2026-11-28',renderAttendanceEntry:d=>redraw.push(d),batchAAuthorityActive:()=>true,batchBAuthorityActive:()=>true,simulationScenarioAuthorityActive:()=>false,activeSection:()=>({id:ctx.state.activeSectionId}),academicConsumerProjection:()=>({rosterForSection:()=>[{id:'fiction'}]}),projectionStudentRecord:x=>x,ATTENDANCE_STATUSES:{tardy:'Tardy'},attendanceAuthorityAdapter:{runV8:async(action,p)=>{writes.push([action,p.sectionId,p.schoolDate]);return {attendanceRecordId:'fictional-1'};}},p8RouteAuthority:()=>new Promise(ok=>pending.push(ok)),rerenderAuthoritativeMutation:fn=>{syncSignals++;if(fn)fn();else redraw.push('generic');}};
vm.runInNewContext(body+route,ctx);
async function release(operation){await new Promise(setImmediate);assert(pending.length,'expected authority to reconcile');pending.shift()();await operation;}
(async()=>{
 const first=ctx.setAttendanceStatus('fiction','tardy',date);await release(first);assert.deepEqual(redraw,['2026-11-16']);
 const next=ctx.setAttendanceStatus('fiction','tardy',date);date='2026-11-17';ctx.navMark.revision++;await release(next);
 const all=ctx.markAllAttendancePresent(date);ctx.state.activeSectionId='section-b';await release(all);
 const dialog=ctx.setAttendanceStatus('fiction','tardy',date);modal={};await release(dialog);
 assert.deepEqual(redraw,['2026-11-16']);assert.deepEqual(writes,[['attendance-set','section-a','2026-11-16'],['attendance-set','section-a','2026-11-16'],['attendance-roster-set','section-a','2026-11-17'],['attendance-set','section-b','2026-11-17']]);assert.equal(syncSignals,4);
 ctx.academicConsumerProjection=d=>({rosterForSection:section=>section==='section-b'?(d==='2026-11-16'?[{id:'former'},{id:'stable'}]:d==='2026-11-28'?[{id:'incoming'},{id:'stable'}]:[]):[]});
 assert.deepEqual(Array.from(ctx.classAttendanceRoster('section-b','2026-11-16'),x=>x.id),['former','stable']);
 assert.deepEqual(Array.from(ctx.classAttendanceRoster('section-b','2026-11-28'),x=>x.id),['incoming','stable']);
 const n=writes.length;
 await ctx.setAttendanceStatus('incoming','tardy','2026-11-16');
 await ctx.markAllAttendancePresent('2026-08-01');assert.equal(writes.length,n);
 const historical=ctx.setAttendanceStatus('former','tardy','2026-11-16');await release(historical);
 assert.deepEqual(writes.at(-1),['attendance-set','section-b','2026-11-16']);
 console.log('PASS historical Attendance selects original roster, rejects a later arrival and empty bulk, and preserves newer navigation');
})().catch(e=>{console.error(e);process.exitCode=1});
