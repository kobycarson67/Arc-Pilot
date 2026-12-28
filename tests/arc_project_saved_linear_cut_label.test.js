const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const code=html.slice(html.indexOf('function projectPhysicalLinearDefinitions('),html.indexOf('function projectInventoryPlanningHtml('));
const render=html.slice(html.indexOf('function assignedProjectMaterialDetailsHtml('),html.indexOf('function showAssignedProjectInfo('));
const escapePhotoText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const definitions=[{id:'A',name:'Current <angle>',profile:'New size',kind:'linear',archived:false},{id:'B',name:'Current <angle>',profile:'Other size',kind:'linear',archived:false}];
const state={materialInventory:{definitions,pieces:[{id:'p',definitionId:'B',kind:'linear',status:'available',lengthInches:96}]}};
let rows=[];const document={querySelector:()=>({querySelectorAll:()=>rows})};
const {projectLinearCutValid:valid,collectProjectLinearCutRequirements:collect,projectLinearCutRowHtml:rowHtml,projectLinearCutAdvisory:advice,assignedProjectMaterialDetailsHtml:info}=Function('escapePhotoText','state','document',code+render+';return {projectLinearCutValid,collectProjectLinearCutRequirements,projectLinearCutRowHtml,projectLinearCutAdvisory,assignedProjectMaterialDetailsHtml}')(escapePhotoText,state,document);
const old={materialDefinitionId:'A',lengthInches:6.25,cutsPerProject:2},pinned={...old,format:'arc-linear-cut-v1',materialName:'Previous <angle>',materialProfile:'Previous size'};
const currentB={materialDefinitionId:'B',lengthInches:6.25,cutsPerProject:2,format:'arc-linear-cut-v1',materialName:'Current <angle>',materialProfile:'Other size'};
assert(valid(old)&&valid(pinned));for(const bad of [{...pinned,format:'later'},{...pinned,materialName:''},{...pinned,materialProfile:1},{...pinned,extra:'no'},{...old,materialName:'not versioned'}])assert(!valid(bad));
function ui(prior,id,length=6.25,qty=2,shown=['Current <angle>',id==='A'?'New size':'Other size'],locked=false){const select={value:id,selectedOptions:[{dataset:{cutLabel:JSON.stringify(shown)}}]}; return{hasAttribute:()=>prior!==undefined,dataset:{priorCut:JSON.stringify(prior),cutLocked:String(locked)},querySelector:k=>k==='[data-cut-material]'?select:{value:String(k==='[data-cut-length]'?length:qty)}}}
function saved(...r){rows=r;let links={};collect(links);return links.physicalLinearCutRequirements;}
assert.deepEqual(saved(ui(undefined,'B')),[currentB]);assert.deepEqual(saved(ui(pinned,'A')),[pinned]);assert.deepEqual(saved(ui(pinned,'A',7,3)),[{...pinned,lengthInches:7,cutsPerProject:3}]);assert.deepEqual(saved(ui(old,'A',7)),[{...old,lengthInches:7}]);assert.deepEqual(saved(ui(pinned,'B')),[currentB]);
assert.throws(()=>saved(ui(undefined,'B',6.25,2,['Stale name','Other size'])),/label changed/);assert.throws(()=>saved(ui(undefined,'unknown')),/exact available/);
const opaque={...old,format:'future',materialName:'Unknown',materialProfile:''};assert.deepEqual(saved(ui(opaque,'A',6.25,2,[],true)),[opaque]);
assert(rowHtml(pinned,definitions).includes('Previous &lt;angle&gt;'));assert(rowHtml(old,definitions).includes('no saved material name'));assert(rowHtml(opaque,definitions).includes('data-cut-locked'));
const h=info({futureLinks:{physicalLinearCutRequirements:[old,pinned,currentB,opaque]}});for(const k of ['Previous &lt;angle&gt;','Previous size','Current &lt;angle&gt;','Other size','Material name was not saved','Saved material reference: A','Saved material reference: B','Some cut details could not be read'])assert(h.includes(k),k);assert(!h.includes('New size')&&!h.includes('Unknown'));
assert.match(advice([currentB],state.materialInventory,1).join('\n'),/no multi-cut layout/);assert.match(advice([opaque],state.materialInventory,1).join('\n'),/unassessed/);
console.log('PASS versioned exact saved cut label, old rows, same-ID edits, new selection, stale and opaque guards, escaping, advisory.');
