'use strict';
const cp = require('node:child_process');
const path = require('node:path');
// Exact build and closure as accepted before verified-pending startup recovery.
// Files that also exercise behavior still read the working implementation.
const release = 'ef0d7e18319ba54dd2ff65e60b778e7095c6c430';
function acceptedReleaseFile(file) {
  return cp.execFileSync('git', ['show', release + ':' + file], {
    cwd: path.resolve(__dirname, '..'), encoding: 'utf8'
  });
}
module.exports = { acceptedReleaseFile, release };
