'use strict';
function matchesDeployment(status, text, sha) {
  return status === 200 && /^[a-f0-9]{40}$/.test(sha || '') && String(text).trim() === sha;
}
module.exports = {matchesDeployment};
