const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
function extract(name,next){const i=src.indexOf('function '+name+'('),j=src.indexOf(next,i);assert(i>=0&&j>i);return src.slice(i,j)}
const ctx={simulationActive:()=>false,academicAuthorityMode:'V8_AUTHORITATIVE',academicAuthorityRuntime:{transitionalRecovery:{format:'paired'}},lastBackupExportResult:null,backupMeta:()=>({exportedAt:'2027-01-01T00:00Z'})};vm.createContext(ctx);vm.runInContext(extract('protectedBackupView','function refreshLocalRecoveryExportStatus'),ctx);
assert.equal(ctx.localRecoveryExportStatus().ok,false);assert(ctx.localRecoveryExportStatus().label.includes('this session'));
ctx.lastBackupExportResult={format:'legacy',at:'2027-01-01T00:00Z'};assert.equal(ctx.localRecoveryExportStatus().ok,false);
ctx.lastBackupExportResult={format:'paired',at:'2027-01-04T16:00Z'};assert(ctx.localRecoveryExportStatus().ok&&ctx.localRecoveryExportStatus().label.includes('Last combined export this session'));
ctx.academicAuthorityMode='V7_ONLY';assert(ctx.localRecoveryExportStatus().ok&&ctx.localRecoveryExportStatus().label.startsWith('Last exported'));
vm.runInContext(extract('nativeBackupSummaryText','async function fillNativeBackupSummary'),ctx);assert.equal(ctx.nativeBackupSummaryText([{},{}],[{type:'Project'},{type:'Technical Assignment'},{type:'Test'},{type:'Practice'}]),'2 student records (all) | 1 Project definitions (all) | 2 Technical Assignment / Test definitions (all)');
const cloud=extract('cloudArchitectureNote','function backupMeta');for(const token of ['native V8 records','V7 compatibility records','material stock and cut history','legacy photo images','Settings > Backup & Restore'])assert(cloud.includes(token),token);
assert(src.includes('classroom and V7 compatibility records')&&src.includes('refreshLocalRecoveryExportStatus(); let target')&&src.includes('V8 (IndexedDB 14) + V7 compatibility'));
console.log('PASS native counts, distinct V8-only/combined scope and session-specific receipt');
