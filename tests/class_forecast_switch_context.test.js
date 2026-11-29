
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const source=html.slice(html.indexOf('async function navSwitchClass('),html.indexOf('function updateSimulationIndicator('));
(async()=>{
 const renders=[],pending=[];
 const box={state:{activeSectionId:'a',course:'wt'},navCurrentView:'forecast',closeClassMenu:()=>{},save:()=>{},activeSection:()=>({course:'awt'}),batchBAuthorityActive:()=>true,
 refreshBatchBProjection:()=>new Promise(resolve=>pending.push(resolve)),renderClassForecast:()=>renders.push(['forecast',box.state.activeSectionId]),renderRoster:()=>renders.push(['roster',box.state.activeSectionId])};
 vm.runInNewContext(source,box);
 const slower=box.navSwitchClass('b'),faster=box.navSwitchClass('c');pending[1]();await faster;pending[0]();await slower;assert.deepEqual(renders,[['forecast','c']]);
 const pendingSwitch=box.navSwitchClass('b');box.navCurrentView='main';pending[2]();await pendingSwitch;assert.deepEqual(renders,[['forecast','c']]);
 const direct=box.navSwitchClass('a');pending[3]();await direct;assert.deepEqual(renders,[['forecast','c'],['roster','a']]);
 console.log('PASS class menu preserves Forecast, ignores stale switches, and keeps Dashboard-to-Roster');
})().catch(e=>{console.error(e);process.exitCode=1});
