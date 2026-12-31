importScripts('./app-build.js?arc-worker-rev=verified-pending-startup-recovery-6-codex-review-role-routing-1-activity-write-safety-1-scenario-quarter-boundaries-1-fictional-activity-results-1-scenario-work-cues-1-pacing-partial-replay-1-classroom-menu-cleanup-1-attendance-workspace-continuity-1-classroom-day-recovery-1-attendance-report-corrections-1-prior-shop-visit-review-1-same-day-shop-checkout-atomic-1-verified-update-base-1-keep-recovery-open-1-updater-only-retry-1-january-startup-recovery-1-january-classroom-workflow-1-january-semester-setup-1-january-repeat-worksheet-1-january-project-quick-note-1-january-project-assessment-1-january-material-recovery-1-january-update-truth-1-january-classroom-records-1-january-recovery-scan-1-january-semester-roster-1-january-calendar-quarter-1-booth-global-maintenance-1-class-entry-guidance-1','./src/arc_runtime_provenance.js?arc-worker-rev=verified-pending-startup-recovery-6-codex-review-role-routing-1-activity-write-safety-1-scenario-quarter-boundaries-1-fictional-activity-results-1-scenario-work-cues-1-pacing-partial-replay-1-classroom-menu-cleanup-1-attendance-workspace-continuity-1-classroom-day-recovery-1-attendance-report-corrections-1-prior-shop-visit-review-1-same-day-shop-checkout-atomic-1-verified-update-base-1-keep-recovery-open-1-updater-only-retry-1-january-startup-recovery-1-january-classroom-workflow-1-january-semester-setup-1-january-repeat-worksheet-1-january-project-quick-note-1-january-project-assessment-1-january-material-recovery-1-january-update-truth-1-january-classroom-records-1-january-recovery-scan-1-january-semester-roster-1-january-calendar-quarter-1-booth-global-maintenance-1-class-entry-guidance-1','./src/arc_service_worker_closure.js?arc-worker-rev=verified-pending-startup-recovery-6-codex-review-role-routing-1-activity-write-safety-1-scenario-quarter-boundaries-1-fictional-activity-results-1-scenario-work-cues-1-pacing-partial-replay-1-classroom-menu-cleanup-1-attendance-workspace-continuity-1-classroom-day-recovery-1-attendance-report-corrections-1-prior-shop-visit-review-1-same-day-shop-checkout-atomic-1-verified-update-base-1-keep-recovery-open-1-updater-only-retry-1-january-startup-recovery-1-january-classroom-workflow-1-january-semester-setup-1-january-repeat-worksheet-1-january-project-quick-note-1-january-project-assessment-1-january-material-recovery-1-january-update-truth-1-january-classroom-records-1-january-recovery-scan-1-january-semester-roster-1-january-calendar-quarter-1-booth-global-maintenance-1-class-entry-guidance-1','./src/arc_runtime_release_transport.js?arc-worker-rev=verified-pending-startup-recovery-6-codex-review-role-routing-1-activity-write-safety-1-scenario-quarter-boundaries-1-fictional-activity-results-1-scenario-work-cues-1-pacing-partial-replay-1-classroom-menu-cleanup-1-attendance-workspace-continuity-1-classroom-day-recovery-1-attendance-report-corrections-1-prior-shop-visit-review-1-same-day-shop-checkout-atomic-1-verified-update-base-1-keep-recovery-open-1-updater-only-retry-1-january-startup-recovery-1-january-classroom-workflow-1-january-semester-setup-1-january-repeat-worksheet-1-january-project-quick-note-1-january-project-assessment-1-january-material-recovery-1-january-update-truth-1-january-classroom-records-1-january-recovery-scan-1-january-semester-roster-1-january-calendar-quarter-1-booth-global-maintenance-1-class-entry-guidance-1','./src/arc_update_release_distribution.js?arc-worker-rev=verified-pending-startup-recovery-6-codex-review-role-routing-1-activity-write-safety-1-scenario-quarter-boundaries-1-fictional-activity-results-1-scenario-work-cues-1-pacing-partial-replay-1-classroom-menu-cleanup-1-attendance-workspace-continuity-1-classroom-day-recovery-1-attendance-report-corrections-1-prior-shop-visit-review-1-same-day-shop-checkout-atomic-1-verified-update-base-1-keep-recovery-open-1-updater-only-retry-1-january-startup-recovery-1-january-classroom-workflow-1-january-semester-setup-1-january-repeat-worksheet-1-january-project-quick-note-1-january-project-assessment-1-january-material-recovery-1-january-update-truth-1-january-classroom-records-1-january-recovery-scan-1-january-semester-roster-1-january-calendar-quarter-1-booth-global-maintenance-1-class-entry-guidance-1');
const VERSION=self.ARC_BUILD.shell;
const CACHE='arc-pilot-'+VERSION;
const CORE=['./','./index.html','./app.webmanifest','./app-build.js','./icons/favicon-32.png','./icons/apple-touch-icon-180.png','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-192.png','./icons/icon-maskable-512.png','./assets/brand/runtime/arc-welding-dashboard-hero-1440.webp','./assets/brand/runtime/arc-titanium-industrial-background-1440.webp','./assets/brand/runtime/arc-welding-primary-logo-960.png','./assets/brand/runtime/arc-welding-lettermark-720.png','./src/arc_visual_foundation.css','./src/arc_titanium_visual_system.css','./src/arc_titanium_visual_refinement_1.css','./src/arc_icons.js','./src/arc_titanium_shell.js','./src/app_update_controller.js','./src/arc_v8_storage.js','./src/arc_v8_academic.js','./src/arc_v8_activity.js','./src/arc_v8_project.js','./src/arc_v8_evidence.js','./src/arc_v8_workplace_safety.js','./src/arc_v8_gradebook.js','./src/arc_gradebook_authority_adapter.js','./src/arc_student_history_projection.js','./src/arc_v8_attendance.js','./src/arc_attendance_authority_adapter.js','./src/arc_project_technical_authority_adapter.js','./src/arc_competency_evidence_authority_adapter.js','./src/arc_v8_artifacts.js','./src/arc_v8_booth_operations.js','./src/arc_v8_backup_recovery.js','./src/arc_v8_engineering_verification.js','./engineering/arc_v8_verification.html','./engineering/arc_v8_verification_page.js','./src/project_checkpoints.js','./src/project_checkpoint_controller.js','./src/project_checkpoint_presenter.js','./src/project_tab_adapter.js','./src/project_checkpoint_persistence.js','./src/project_checkpoint_host_bridge.js','./src/project_checkpoint_card.js','./src/project_bank.js','./src/booth_assignment_lifecycle.js','./src/class_forecast.js','./src/simulation_foundation.js','./src/simulation_fixtures.js','./src/teaching_tips.js','./src/inventory.js','./src/material_inventory.js','./src/material_inventory_presenter.js','./src/material_inventory_modal_lifecycle.js','./src/deployment_readiness.js'];
CORE.push('./assets/brand/runtime/arc-welding-compact-lockup-720.png');
CORE.push('./src/current_student_directory.js');
CORE.push('./src/arc_time_lifecycle.js');
CORE.push('./src/arc_sidebar_gesture.js');
CORE.push('./src/arc_v8_production_initialization.js');
CORE.push('./src/arc_v8_academic_cutover.js');
CORE.push('./src/arc_v8_stage2_verification.js');
CORE.push('./engineering/arc_v8_stage2_verification.html');
CORE.push('./engineering/arc_v8_stage2_verification_page.js');
CORE.push('./src/arc_v8_stage2_verification.js?v=stage2-reload-rehydration-repair-2-cleanup-isolation-repair-1');
CORE.push('./src/arc_v8_protected_production_upgrade.js');
CORE.push('./src/arc_v8_protected_production_upgrade_physical.js');
CORE.push('./src/arc_v8_protected_production_upgrade.js?v=p10d-pu2-protected-upgrade-bridge-1');
CORE.push('./src/arc_v8_protected_production_upgrade_physical.js?v=p10d-pu2-protected-upgrade-bridge-1');
CORE.push('./src/arc_v8_instructional_content_packages.js?v=p10d-pi1-production-instructional-import-bridge-1');
CORE.push('./src/arc_v8_curriculum_pacing.js?v=p10d-pi1-production-instructional-import-bridge-1');
CORE.push('./src/arc_v8_evidence.js?v=p10d-pi1-production-instructional-import-bridge-1');
CORE.push('./src/arc_v8_lesson_plans.js?v=p10d-pi1-production-instructional-import-bridge-1');
CORE.push('./src/arc_v8_instructional_import_coordinator.js?v=p10d-pi1-production-instructional-import-bridge-1');
CORE.push('./src/arc_v8_instructional_import_production_physical.js?v=p10d-pi1-production-instructional-import-bridge-1');
CORE.push('./src/arc_v8_instructional_package_availability_physical.js?v=p10d-pa1-production-instructional-package-availability-bridge-1');
CORE.push('./engineering/arc_v8_stage2_verification_page.js?v=p10d-pa1-production-instructional-package-availability-bridge-1');
CORE.push('./src/arc_v8_production_academic_configuration.js');
CORE.push('./src/arc_v7_schedule_configuration_capture.js');
CORE.push('./engineering/arc_v8_production_academic_configuration.html');
CORE.push('./engineering/arc_v8_production_academic_configuration_page.js');
CORE.push('./src/arc_v7_schedule_configuration_capture.js?v=academic-structure-operational-truth-1-repair-1');
CORE.push('./src/arc_v8_production_academic_configuration.js?v=stage2-production-academic-configuration-closure-1');
CORE.push('./engineering/arc_v8_production_academic_configuration_page.js?v=pacr-capture-review-wiring-repair-1');
CORE.push('./src/arc_v8_academic_administration.js');
CORE.push('./src/arc_schedule_authority_adapter.js');
CORE.push('./src/arc_effective_section_context.js');
CORE.push('./src/arc_effective_section_context.js?v=academic-activation-effective-section-dependency-repair-1');
CORE.push('./src/arc_academic_consumer_projection.js');
CORE.push('./src/arc_academic_consumer_projection.js?v=academic-activation-effective-section-dependency-repair-1');
CORE.push('./src/arc_academic_authority_adapter.js');
CORE.push('./src/arc_v8_academic_semester_transition.js');
CORE.push('./src/arc_academic_authority_activation.js');
CORE.push('./src/arc_academic_authority_activation.js?v=academic-activation-bell-compatibility-repair-1');
CORE.push('./src/arc_academic_authority_activation_production.js?v=academic-activation-bell-compatibility-repair-1');
CORE.push('./engineering/arc_academic_authority_activation.html');
CORE.push('./engineering/arc_academic_authority_activation_page.js?v=academic-activation-effective-section-dependency-repair-1');
CORE.push('./engineering/arc_academic_authority_activation_page.js?v=academic-activation-effective-section-dependency-repair-1&release=stage-1d-i2-verified-waiting-release-transport-1');
CORE.push('./engineering/arc_academic_authority_activation_page.js?v=academic-activation-effective-section-dependency-repair-1&release=samsung-waiting-release-timeout-repair-1');
CORE.push('./src/arc_v8_behavior.js');
CORE.push('./src/arc_workplace_safety_behavior_authority_adapter.js');
CORE.push('./src/arc_v8_curriculum_pacing.js');
CORE.push('./src/arc_curriculum_pacing_authority_adapter.js');
CORE.push('./src/arc_curriculum_pacing_ui.js');
CORE.push('./src/arc_v8_lesson_plans.js');
CORE.push('./src/arc_lesson_authority_adapter.js');
CORE.push('./src/arc_lesson_pacing_ui.js');
CORE.push('./src/arc_v8_instructional_content_packages.js');
CORE.push('./src/arc_activity_library_starter_content.js');
CORE.push('./src/arc_instructional_draft_collection.js');
CORE.push('./src/arc_classroom_completion_readiness.js');
CORE.push('./src/arc_classroom_ready_convergence.js');
CORE.push('./src/arc_live_classroom_launch.js');
CORE.push('./src/arc_live_classroom_pilot_activation.js');
CORE.push('./src/arc_onedrive_recovery.js');
CORE.push('./src/arc_batch_a_authority_activation.js');
CORE.push('./src/arc_batch_a_projection.js');
CORE.push('./src/arc_batch_b_authority_activation.js');
CORE.push('./src/arc_unified_classroom_authority_activation.js');
CORE.push('./src/arc_unified_classroom_production_readiness.js');
CORE.push('./src/arc_classroom_delivery_recovery.js');
CORE.push('./src/arc_legacy_photo_custody.js');
CORE.push('./src/arc_batch_b_projection.js');
CORE.push('./src/arc_runtime_provenance.js');
CORE.push('./src/arc_service_worker_closure.js');
CORE.push('./src/arc_runtime_release_transport.js');
CORE.push('./src/arc_update_release_distribution.js');
const REVIEWED_NON_AUTHORITY_STATIC=new Set([
  'assets/brand/runtime/arc-titanium-industrial-background-1440.webp',
  'assets/brand/runtime/arc-welding-compact-lockup-720.png',
  'assets/brand/runtime/arc-welding-dashboard-hero-1440.webp',
  'assets/brand/runtime/arc-welding-lettermark-720.png',
  'assets/brand/runtime/arc-welding-primary-logo-960.png',
  'icons/apple-touch-icon-180.png',
  'icons/favicon-32.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-192.png',
  'icons/icon-maskable-512.png'
]);
const WORKER_ROLE_PATH=new URL('__arc_release_transport__/worker-role.txt',self.registration.scope).href;
const WORKER_UPGRADE_PATH=new URL('__arc_release_transport__/upgrade-predecessor.txt',self.registration.scope).href;
let releaseWorkerLifecycleRole=null,upgradeMarkerPromise=null,roleReadPromise=null;
function wasInstalledOverAnExistingWorker(){if(!upgradeMarkerPromise)upgradeMarkerPromise=caches.open(CACHE).then(cache=>cache.match(WORKER_UPGRADE_PATH,{ignoreSearch:false})).then(response=>response?response.text():null).catch(error=>{upgradeMarkerPromise=null;throw error;});return upgradeMarkerPromise;}
function persistedWorkerLifecycleRole(){
  if(releaseWorkerLifecycleRole)return Promise.resolve(releaseWorkerLifecycleRole);
  if(!roleReadPromise)roleReadPromise=caches.open(CACHE).then(cache=>cache.match(WORKER_ROLE_PATH,{ignoreSearch:false})).then(saved=>saved?saved.text():'active').then(role=>{if(!releaseWorkerLifecycleRole)releaseWorkerLifecycleRole=role;return releaseWorkerLifecycleRole;}).catch(error=>{roleReadPromise=null;throw error;});
  return roleReadPromise;
}
async function persistWorkerLifecycleRole(role){releaseWorkerLifecycleRole=role;const cache=await caches.open(CACHE);await cache.put(WORKER_ROLE_PATH,new Response(role,{status:200,headers:{'Content-Type':'text/plain'}}));}
self.addEventListener('activate',event=>{releaseWorkerLifecycleRole='active';event.waitUntil(persistWorkerLifecycleRole('active').then(()=>self.clients.claim()));});
const releaseTransport=self.ArcRuntimeReleaseTransport.createWorkerCoordinator({
  provenance:self.ArcRuntimeProvenance,
  closureVerifier:self.ArcServiceWorkerClosure,
  caches,
  fetch:(url,options)=>fetch(url,options),
  origin:self.location.origin,
  baseUrl:self.registration.scope,
  expectedBuildIdentity:self.ARC_BUILD.build,
  expectedReviewerAuthority:self.ARC_BUILD.releaseReviewerAuthority,
  expectedPredecessorReleaseId:self.ARC_BUILD.releasePredecessorId,
  recoveryCapability:self.ARC_BUILD.recoveryCapability,
  compatibleBaseReleaseIds:self.ARC_BUILD.releaseCompatibleBaseIds,
  installedUpgradeBaseId:wasInstalledOverAnExistingWorker,
  lifecycleRole:()=>persistedWorkerLifecycleRole(),
  skipWaiting:()=>self.skipWaiting()
});
function releaseEvidenceEndpoint(){const configured=self.ARC_BUILD.releaseEvidenceEndpoint,host=self.location.hostname;if(host!=='127.0.0.1'&&host!=='localhost')return configured;return new URL(self.location.href).searchParams.get('arcTestEvidence')||configured;}
const releaseEvidenceUrl=releaseEvidenceEndpoint();
const RELEASE_EVIDENCE_FETCH_TIMEOUT_MS=5000;
async function boundedReleaseEvidenceFetch(url,options){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),RELEASE_EVIDENCE_FETCH_TIMEOUT_MS);
  try{return await fetch(url,Object.assign({},options,{signal:controller.signal}));}finally{clearTimeout(timer);}
}
const releaseDistribution=self.ArcUpdateReleaseDistribution.create({
  provenance:self.ArcRuntimeProvenance,
  reviewerAuthorityExact:self.ARC_BUILD.releaseReviewerAuthority,
  fetch:boundedReleaseEvidenceFetch,
  channelUrl:releaseEvidenceUrl,
  evidenceOrigin:new URL(releaseEvidenceUrl).origin,
  repositoryPath:self.ARC_BUILD.releaseEvidenceRepositoryPath,
  applicationOrigin:self.location.origin,
  allowLoopback:self.location.hostname==='127.0.0.1'||self.location.hostname==='localhost'
});
async function verifiedInstalledUpgradeBase(active){
  const policy=self.ARC_BUILD.releaseCompatibleBaseIds||[];
  if(!policy.length)return releaseTransport.currentPredecessorVerified(true);
  // Resolve the actual incumbent, not just an older healthy entry left in Cache Storage.
  if((await caches.keys()).includes(releaseTransport.constants.recoveryCache))
    throw new Error('Return to the current ARC release before installing an update.');
  const nonce=crypto.randomUUID(),t=self.ArcRuntimeReleaseTransport;
  const status=await new Promise((resolve,reject)=>{
    const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();reject(new Error('The installed ARC worker did not confirm its release.'));},5000);
    channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();const m=event.data;
      if(m&&m.protocol===t.constants.protocol&&m.protocolVersion===t.constants.protocolVersion&&m.type===t.constants.types.response&&m.nonce===nonce&&m.payload&&m.payload.ok)resolve(m.payload.result);
      else reject(new Error('The installed ARC worker did not return exact release status.'));
    };
    try{active.postMessage(t.envelope(t.constants.types.cacheStatus,nonce),[channel.port2]);}catch(error){clearTimeout(timer);channel.port1.close();reject(error);}
  });
  if(active!==self.registration.active||!status||status.state!=='VERIFIED_RELEASE'||status.role!=='active')return null;
  const base=await releaseTransport.currentPredecessorVerified(true,status.releaseId);
  if(!base||!['cacheName','releaseId','manifestSha256','closureSha256','receiptSha256'].every(key=>base[key]===status[key]))return null;
  if(base.releaseId!==self.ARC_BUILD.releasePredecessorId){
    const evidence=await releaseDistribution.load();
    if(evidence.manifest.buildIdentity!==self.ARC_BUILD.build||!releaseTransport.compatibleWithUpgradeBase(base,evidence.manifest))return null;
  }
  return active===self.registration.active?base:null;
}
async function bootstrapVerifiedWaitingRelease(){
  if(!self.registration.active)return{state:'FIRST_INSTALL_NO_BOOTSTRAP'};
  if(await persistedWorkerLifecycleRole()==='active'&&!(await wasInstalledOverAnExistingWorker()))return{state:'FIRST_INSTALL_NO_BOOTSTRAP'};
  try{
    const evidence=await releaseDistribution.load(),nonce='bootstrap-'+Date.now().toString(36),result=await releaseTransport.provisionFromVerifiedDistribution(self.ArcRuntimeReleaseTransport.envelope(self.ArcRuntimeReleaseTransport.constants.types.provision,nonce,evidence.provision));
    return result;
  }catch(error){return{state:'BOOTSTRAP_BLOCKED',error:{code:error.code||error.name,message:error.message}};}
}
let releaseBootstrapPromise=null;
async function ensureVerifiedWaitingRelease(){
  if(releaseBootstrapPromise)return releaseBootstrapPromise;
  releaseBootstrapPromise=bootstrapVerifiedWaitingRelease();
  try{return await releaseBootstrapPromise;}finally{releaseBootstrapPromise=null;}
}
function exactLegacyApplyMessage(message){return !!message&&typeof message==='object'&&!Array.isArray(message)&&Object.keys(message).length===1&&message.type==='SKIP_WAITING';}
function scopedLegacyApplyClient(event){
  const source=event&&event.source;
  if(!source||source.type!=='window'||typeof source.url!=='string'||!self.registration.active)return false;
  try{const url=new URL(source.url),scope=new URL(self.registration.scope);return url.origin===scope.origin&&url.href.startsWith(scope.href);}catch(error){return false;}
}
async function dispatchReleaseMessage(message,event){
  if(exactLegacyApplyMessage(message)){
    if(!scopedLegacyApplyClient(event))return self.ArcRuntimeReleaseTransport.envelope(self.ArcRuntimeReleaseTransport.constants.types.response,'legacy-explicit-apply',{ok:false,error:{code:'LEGACY_APPLY_SOURCE_REFUSED',message:'Legacy Apply requires an existing ARC window controlled inside this service-worker scope.',details:null}});
    try{self.__arcReleaseBootstrapStatus=await ensureVerifiedWaitingRelease();return self.ArcRuntimeReleaseTransport.envelope(self.ArcRuntimeReleaseTransport.constants.types.response,'legacy-explicit-apply',{ok:true,result:await releaseTransport.applyLegacyVerified()});}
    catch(error){return self.ArcRuntimeReleaseTransport.envelope(self.ArcRuntimeReleaseTransport.constants.types.response,'legacy-explicit-apply',{ok:false,error:{code:error.code||error.name||'TRANSPORT_FAILED',message:error.message||String(error),details:error.details||null}});}
  }
  if(message&&message.type===self.ArcRuntimeReleaseTransport.constants.types.query&&(self.registration.installing||self.registration.waiting||await wasInstalledOverAnExistingWorker())){
    const first=await releaseTransport.dispatch(message),state=first&&first.payload&&first.payload.ok&&first.payload.result&&first.payload.result.state;
    if(state==='VERIFIED_RELEASE'||state==='VERIFIED_RELEASE_PENDING_APPLY'||state==='STAGING_IN_PROGRESS')return first;
    // Older installed pages already issue QUERY from ordinary Settings Check.
    // Only wait for synchronous retry when the exact pending cache failed asset validation.
    const damage=await releaseTransport.exactPendingAssetDamage();
    if(damage){
      if(damage!=='CONFLICT'){
        const retry=await ensureVerifiedWaitingRelease();
        self.__arcReleaseBootstrapStatus=retry;
        const next=await releaseTransport.dispatch(message);
        if(next.payload?.ok&&['VERIFIED_RELEASE','VERIFIED_RELEASE_PENDING_APPLY'].includes(next.payload.result?.state))return next;
      }
      return self.ArcRuntimeReleaseTransport.envelope(self.ArcRuntimeReleaseTransport.constants.types.response,message.nonce,{ok:true,result:{state:damage==='CONFLICT'?'STAGING_CONFLICT':'STAGING_INCOMPLETE',retrySafe:damage!=='CONFLICT',applyAvailable:false}});
    }
    const bootstrap=ensureVerifiedWaitingRelease().then(result=>{self.__arcReleaseBootstrapStatus=result;},error=>{self.__arcReleaseBootstrapStatus={state:'BOOTSTRAP_BLOCKED',error:{code:error.code||error.name,message:error.message}};});
    if(event&&typeof event.waitUntil==='function')event.waitUntil(bootstrap);
    return first;
  }
  return releaseTransport.dispatch(message);
}
self.addEventListener('install',event=>{releaseWorkerLifecycleRole='waiting';const active=self.registration.active;let predecessor=null;event.waitUntil(Promise.resolve().then(async()=>{
  // A waiting worker can become active on browser close without any Apply action.
  // If that worker cannot serve the pinned previous release, leave the incumbent in control.
  if(active&&self.ARC_BUILD.releasePredecessorId){const base=await verifiedInstalledUpgradeBase(active);if(!base)throw Object.assign(new Error('No supported and verified installed ARC release. The current worker was retained.'),{code:'VERIFIED_PREDECESSOR_REQUIRED'});predecessor=base.releaseId;}
  return caches.open(CACHE);
}).then(async cache=>{await cache.addAll(CORE);if(predecessor)await cache.put(WORKER_UPGRADE_PATH,new Response(predecessor,{headers:{'Content-Type':'text/plain'}}));}).then(()=>persistWorkerLifecycleRole('waiting')).then(()=>{self.__arcReleaseBootstrapStatus={state:'INSTALL_COMPLETE_AWAITING_VERIFICATION'};}));});
self.addEventListener('message',event=>{event.waitUntil(dispatchReleaseMessage(event.data,event).then(reply=>{if(event.ports&&event.ports[0])event.ports[0].postMessage(reply);else if(event.source&&event.source.postMessage)event.source.postMessage(reply);}));});
function scopedRequestPath(url){
  const scopePath=new URL(self.registration.scope).pathname;
  if(!url.pathname.startsWith(scopePath))return null;
  const path=url.pathname.slice(scopePath.length).replace(/^\/+/, '');
  if(!path||path.includes('\\')||/%(?:2e|2f|5c|00)/i.test(path)||path.split('/').some(part=>part==='.'||part==='..'))return null;
  return path;
}
async function reviewedStaticResponse(event,url,path){
  const cache=await caches.open(CACHE),key='./'+path;
  const cached=await cache.match(key,{ignoreSearch:true});
  if(cached)return cached;
  try{
    const response=await fetch(event.request,{cache:'reload',credentials:'same-origin',redirect:'error'});
    const responseUrl=new URL(response&&response.url||url.href);
    if(!response||!response.ok||response.redirected||responseUrl.origin!==self.location.origin)return new Response('Reviewed ARC static asset is unavailable.',{status:503});
    await cache.put(key,response.clone());
    return response;
  }catch(error){
    const retry=await cache.match(key,{ignoreSearch:true});
    return retry||new Response('Reviewed ARC static asset is unavailable.',{status:503});
  }
}
function verifiedReleaseUnavailable(error){
  const code=error&&error.code||error&&error.name||'VERIFIED_RELEASE_UNAVAILABLE';
  return new Response('ARC verified release is temporarily unavailable. Classroom data was not changed. Close ARC and follow the approved recovery procedure.\n'+code,{status:503,headers:{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'}});
}
async function fetchRoutingState(){
  try{
    const release=await releaseTransport.currentVerified();
    if(release)return{release};
    const expectedCachePresent=await releaseTransport.expectedReleaseStatePresent();
    const upgrading=await wasInstalledOverAnExistingWorker();
    if(upgrading){const predecessor=await releaseTransport.currentPredecessorVerified(false,upgrading);if(predecessor)return{release:predecessor,predecessor:true,pending:expectedCachePresent};return{error:Object.assign(new Error('ARC cannot verify the exact previous release while the update is awaiting approval.'),{code:'VERIFIED_PREDECESSOR_REQUIRED'})};}
    if(expectedCachePresent)return{error:Object.assign(new Error('The expected verified release cache is incomplete.'),{code:'EXPECTED_RELEASE_CACHE_INVALID'})};
    return{release:null};
  }catch(error){
    try{
      const primary=await releaseTransport.currentPrimaryVerified();
      if(primary)return{release:primary,recoveryBypassed:true,error};
    }catch(primaryError){return{error:primaryError,priorError:error};}
    return{error};
  }
}

function verifiedPendingDocument(release){
  const nonce=crypto.randomUUID();
  const exact=Object.fromEntries(['releaseId','manifestSha256','closureSha256','receiptSha256'].map(key=>[key,release[key]]));
  const expected=JSON.stringify(exact).replace(/</g,'\\u003c');
  const script="const expected="+expected+";("+function(){
    const button=document.getElementById('arcApplyVerified'),status=document.getElementById('arcRecoveryStatus');
    function roundtrip(worker,type,nonce,payload){
      return new Promise((resolve,reject)=>{
        const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();reject(new Error('No update response.'));},45000);
        channel.port1.onmessage=event=>{
          clearTimeout(timer);channel.port1.close();
          const message=event.data;
          if(message?.protocol==='ARC_RUNTIME_RELEASE_TRANSPORT'&&message.protocolVersion===1&&message.type==='ARC_RELEASE_RESPONSE'&&message.nonce===nonce&&message.payload?.ok)resolve(message.payload.result);
          else reject(new Error('The release could not be verified.'));
        };
        worker.postMessage({protocol:'ARC_RUNTIME_RELEASE_TRANSPORT',protocolVersion:1,type,nonce,payload},[channel.port2]);
      });
    }
    button.addEventListener('click',async()=>{
      button.disabled=true;status.textContent='Verifying the pending update…';
      try{
        const worker=navigator.serviceWorker.controller,reg=await navigator.serviceWorker.getRegistration();
        if(!worker||worker!==reg?.active||worker.state!=='activated'||reg.waiting||reg.installing)throw new Error('The update state changed.');
        const nonce=crypto.randomUUID(),pending=await roundtrip(worker,'ARC_RELEASE_QUERY',nonce,{});
        if(pending?.state!=='VERIFIED_RELEASE_PENDING_APPLY'||pending.role!=='active'||pending.applyNonce!==nonce||typeof pending.applyToken!=='string'||!Object.keys(expected).every(k=>expected[k]===pending[k])||worker!==reg.active||reg.waiting||reg.installing)throw new Error('The update identity changed.');
        status.textContent='Applying the verified update…';
        const ack=await roundtrip(worker,'ARC_RELEASE_APPLY',nonce,Object.assign({applyToken:pending.applyToken},expected));
        if(ack?.state!=='ACTIVATION_REQUESTED'||ack.releaseId!==expected.releaseId||ack.role!=='active')throw new Error('The update was not confirmed.');
        location.replace(reg.scope);
      }catch(_){status.textContent='ARC could not confirm the update. Close and reopen ARC to check its status. Do not clear storage.';}
    },{once:true});
  }.toString()+")();";
  const html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ARC update ready</title><main><h1>ARC update ready</h1><p>A verified update is ready to apply. Your classroom data has not been changed.</p><button type="button" id="arcApplyVerified">Apply verified update</button><p id="arcRecoveryStatus" role="status">If you were signing in to Microsoft, start sign-in again from ARC after the update.</p></main><script nonce="'+nonce+'">'+script+'</script></html>';
  return new Response(html,{status:200,headers:{'Cache-Control':'no-store','Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; script-src 'nonce-"+nonce+"'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
}

function routeVerifiedResponse(routing,cached){
  if(!cached)return cached;
  const headers=new Headers(cached.headers);headers.set('Cache-Control','no-store');
  return new Response(cached.body,{status:cached.status,statusText:cached.statusText,headers});
}
async function navigationResponse(event,url,target){
  try{
    const routing=await fetchRoutingState();
    if(routing.error&&!routing.release){
      if(routing.error.code==='EXPECTED_RELEASE_CACHE_INVALID'&&target==='./index.html'&&[new URL('./',self.registration.scope).pathname,new URL('./index.html',self.registration.scope).pathname].includes(url.pathname)){
        const pending=await releaseTransport.currentPendingVerified();
        if(pending)return verifiedPendingDocument(pending);
      }
      return verifiedReleaseUnavailable(routing.error);
    }
    // Keep the verified incumbent usable for Backup & Recovery until an explicit Apply.
    if(routing.release){const verified=await caches.open(routing.release.cacheName),cached=await verified.match(new URL(target,self.registration.scope).href,{ignoreSearch:false});return routeVerifiedResponse(routing,cached)||verifiedReleaseUnavailable(Object.assign(new Error('Verified release navigation is absent.'),{code:'VERIFIED_NAVIGATION_MISSING'}));}
    const legacy=await caches.open(CACHE),cached=await legacy.match(new URL(target,self.registration.scope).href,{ignoreSearch:false});
    return cached||verifiedReleaseUnavailable(Object.assign(new Error('Legacy ARC navigation is absent from the active worker cache.'),{code:'LEGACY_NAVIGATION_MISSING'}));
  }catch(error){return verifiedReleaseUnavailable(error);}
}
async function assetResponse(event,url){
  try{
    const routing=await fetchRoutingState();
    if(routing.error&&!routing.release)return verifiedReleaseUnavailable(routing.error);
    if(routing.release){const path=scopedRequestPath(url);if(path&&REVIEWED_NON_AUTHORITY_STATIC.has(path))return reviewedStaticResponse(event,url,path);if(!path)return verifiedReleaseUnavailable(Object.assign(new Error('ARC release request path is unavailable.'),{code:'VERIFIED_PATH_UNAVAILABLE'}));const verified=await caches.open(routing.release.cacheName),cached=await verified.match(new URL(path,self.registration.scope).href,{ignoreSearch:false});return routeVerifiedResponse(routing,cached)||verifiedReleaseUnavailable(Object.assign(new Error('Verified release asset is absent.'),{code:'VERIFIED_ASSET_MISSING'}));}
    const path=scopedRequestPath(url);
    if(path&&REVIEWED_NON_AUTHORITY_STATIC.has(path))return reviewedStaticResponse(event,url,path);
    if(!path)return verifiedReleaseUnavailable(Object.assign(new Error('Legacy ARC request path is unavailable.'),{code:'LEGACY_PATH_UNAVAILABLE'}));
    const legacy=await caches.open(CACHE),cached=await legacy.match(new URL(path,self.registration.scope).href,{ignoreSearch:false});
    return cached||verifiedReleaseUnavailable(Object.assign(new Error('Legacy ARC asset is absent from the active worker cache.'),{code:'LEGACY_ASSET_MISSING'}));
  }catch(error){return verifiedReleaseUnavailable(error);}
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin)return;
  if(event.request.mode==='navigate'){
    const target=url.pathname.endsWith('/engineering/arc_v8_verification.html')?'./engineering/arc_v8_verification.html':url.pathname.endsWith('/engineering/arc_v8_stage2_verification.html')?'./engineering/arc_v8_stage2_verification.html':url.pathname.endsWith('/engineering/arc_v8_production_academic_configuration.html')?'./engineering/arc_v8_production_academic_configuration.html':url.pathname.endsWith('/engineering/arc_instructional_reference_verification.html')?'./engineering/arc_instructional_reference_verification.html':url.pathname.endsWith('/engineering/arc_academic_authority_activation.html')?'./engineering/arc_academic_authority_activation.html':'./index.html';
    event.respondWith(navigationResponse(event,url,target));
    return;
  }
  event.respondWith(assetResponse(event,url));
});
