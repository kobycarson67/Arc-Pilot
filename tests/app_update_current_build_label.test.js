"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const test=require("node:test");

test("App & Updates shows the current display label, not cumulative release identity",()=>{
    const metadata=fs.readFileSync("app-build.js","utf8"),index=fs.readFileSync("index.html","utf8");
    const runtime={};vm.runInNewContext(metadata,runtime);
    const build=runtime.ARC_BUILD;
    // When changing the release identity, set the explicit display label to the latest suffix too.
    assert.match(build.currentBuildLabel,/^[a-z0-9-]{1,80}$/);
    assert.ok(build.build===build.currentBuildLabel||build.build.endsWith("-"+build.currentBuildLabel));
    const fn=index.match(/^function appBuildLabel\(\)\{[^\r\n]+\}$/m)?.[0];
    assert.ok(fn,"Settings build label function missing");
    assert.match(index,/class="card app-update-card"[^\n]+appBuildLabel\(\)/);
    const render=(ARC_BUILD)=>vm.runInNewContext(fn+";appBuildLabel()",{window:{ARC_BUILD},escapePhotoText:(value)=>value.replace(/</g,"&lt;")});
    assert.equal(render(build),"Current build: "+build.currentBuildLabel);
    assert.equal(render({build:build.build}),"Current build unavailable");
    assert.equal(render(undefined),"Current build unavailable");
    assert.equal(render({currentBuildLabel:"<id>",build:"legacy-history"}),"Current build: &lt;id>");
});
