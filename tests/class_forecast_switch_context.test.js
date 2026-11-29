const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const source=html.slice(html.indexOf('async function navSwitchClass('),html.indexOf('function updateSimulationIndicator('));
const navMark=html.slice(html.indexOf('function navMark('),html.indexOf('function isStandaloneMode('));
(async()=>{
 const renders=[],pending=[];
 let modal=null;
 const box={state:{activeSectionId:'a',course:'wt'},navCurrentView:'forecast',navRenderRevision:0,classSwitchRevision:0,navHistory:[],navSuppressHistory:false,updateNavigationBar:()=>{},persistNavigationContext:()=>{},clearTransientUi:()=>{},document:{querySelector:s=>s==='.modal.show'?modal:null},closeClassMenu:()=>{},save:()=>{},activeSection:()=>({course:'awt'}),batchBAuthorityActive:()=>true,
 refreshBatchBProjection:()=>new Promise(resolve=>pending.push(resolve)),renderClassForecast:()=>renders.push(['forecast',box.state.activeSectionId]),renderRoster:()=>renders.push(['roster',box.state.activeSectionId])};
 vm.runInNewContext(source+navMark,box);
 async function release(i,promise){pending[i]();await promise;}
 const b1=box.navSwitchClass('b'), c=box.navSwitchClass('c'), b2=box.navSwitchClass('b');
 await release(0,b1);await release(1,c);assert.deepEqual(renders,[],'Repeated destination is still a distinct request');
 await release(2,b2);assert.deepEqual(renders,[['forecast','b']]);
 let earlier=box.navSwitchClass('c');box.navMark('main','Dashboard');box.navMark('forecast','Class Forecast');await release(3,earlier);
 assert.deepEqual(renders,[['forecast','b']],'Away and back to same view does not revive an older request');
 let whenOpened=box.navSwitchClass('b');modal={id:'student-profile'};await release(4,whenOpened);
 assert.deepEqual(renders,[['forecast','b']],'Do not close a newly opened profile or other modal');
 modal=null;let history=box.navSwitchClass('c');box.navMark('attendance-class','Past attendance');await release(5,history);
 assert.deepEqual(renders,[['forecast','b']],'Do not override a newer historical view');
 box.navMark('main','Dashboard');let direct=box.navSwitchClass('a');await release(6,direct);
 assert.deepEqual(renders,[['forecast','b'],['roster','a']]);
 console.log('PASS Class Forecast context, repeated destinations, away/back, modal, historical view and Dashboard-to-Roster');
})().catch(e=>{console.error(e);process.exitCode=1});
