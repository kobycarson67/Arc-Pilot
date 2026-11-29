const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8');
const body=source.slice(source.indexOf('function captureClassAttendancePaint('),source.indexOf('function attendanceSummary('));
const route=source.slice(source.indexOf('async function routeAttendanceAuthority('),source.indexOf('\nfunction ',source.indexOf('async function routeAttendanceAuthority(')));
const redraw=[],writes=[],pending=[];let date='2026-11-16',modal=null,syncSignals=0;
const ctx={navCurrentView:'attendance-class',state:{activeSectionId:'section-a'},navMark:{revision:1},displayedClassAttendanceDate:()=>date,document:{querySelector:()=>modal},dateKey:()=> '2026-11-28',renderAttendanceEntry:d=>redraw.push(d),batchAAuthorityActive:()=>true,batchBAuthorityActive:()=>true,simulationScenarioAuthorityActive:()=>false,activeSection:()=>({id:ctx.state.activeSectionId}),sectionStudents:()=>[{id:'fiction'}],ATTENDANCE_STATUSES:{tardy:'Tardy'},attendanceAuthorityAdapter:{runV8:async(action,p)=>{writes.push([action,p.sectionId,p.schoolDate]);return {attendanceRecordId:'fictional-1'};}},p8RouteAuthority:()=>new Promise(ok=>pending.push(ok)),rerenderAuthoritativeMutation:fn=>{syncSignals++;if(fn)fn();else redraw.push('generic');}};
vm.runInNewContext(body+route,ctx);
async function release(operation){await new Promise(setImmediate);assert(pending.length,'expected authority to reconcile');pending.shift()();await operation;}
(async()=>{
 const first=ctx.setAttendanceStatus('fiction','tardy',date);await release(first);assert.deepEqual(redraw,['2026-11-16']);
 const next=ctx.setAttendanceStatus('fiction','tardy',date);date='2026-11-17';ctx.navMark.revision++;await release(next);
 const all=ctx.markAllAttendancePresent(date);ctx.state.activeSectionId='section-b';await release(all);
 const dialog=ctx.setAttendanceStatus('fiction','tardy',date);modal={};await release(dialog);
 assert.deepEqual(redraw,['2026-11-16']);assert.deepEqual(writes,[['attendance-set','section-a','2026-11-16'],['attendance-set','section-a','2026-11-16'],['attendance-roster-set','section-a','2026-11-17'],['attendance-set','section-b','2026-11-17']]);assert.equal(syncSignals,4);
 console.log('PASS late single and bulk Attendance save cannot overwrite a newer date, class, or dialog');
})().catch(e=>{console.error(e);process.exitCode=1});
