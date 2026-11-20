'use strict';
// Offline classification of supplied build logs, NOT a token validator or deployment health check.
// Never echo the raw log: provider logs may contain credentials or other private information.
function diagnoseBuildFailure(log) {
  if(typeof log!=='string')throw new TypeError('Build log must be text');
  const text=log.replace(/\x1b\[[0-9;]*m/g,'').replace(/\s+/g,' ').trim();
  const base={deploymentConfirmed:false,credentialsValidated:false};
  if(/build token.{0,140}belongs to a user who has left your organi[sz]ation/i.test(text))return {
    ...base,code:'ORPHANED_BUILD_TOKEN',category:'cloudflare_build_configuration',
    summary:'Cloudflare rejected the build token because its owner left the organization.',
    action:'An authorized current Cloudflare member must open Worker > Settings > Builds > API token, select or create an appropriate build token, save the setting, and retry the build.',
    repositoryChangeFixesThis:false
  };
  if(/(?:authentication error|invalid (?:api |build )?token|(?:api |build )?token.{0,60}(?:expired|revoked)|unauthorized|forbidden)/i.test(text))return {
    ...base,code:'AUTHORIZATION_FAILURE',category:'authorization',
    summary:'The log contains an authorization failure; it does not establish that a token owner left the organization.',
    action:'Check the failing service, token validity and required permissions in Cloudflare. Do not publish or paste credentials. Retry after correcting the relevant setting.',
    repositoryChangeFixesThis:false
  };
  if(/(?:cannot find module|module not found|npm (?:err!|error)|ERR_MODULE_NOT_FOUND)/i.test(text))return {
    ...base,code:'BUILD_DEPENDENCY_FAILURE',category:'repository_build',
    summary:'The log contains a dependency or module failure. This is not evidence of an orphaned Cloudflare build token.',
    action:'Inspect the first failing install or build command and its dependency configuration.',
    repositoryChangeFixesThis:null
  };
  return {
    ...base,code:'INSUFFICIENT_EVIDENCE',category:'unknown',
    summary:'The supplied text does not establish a supported failure cause or a successful deployment.',
    action:'Open the complete Cloudflare build log and identify the first failing stage. A local build, environment initialization or success message alone does not confirm deployment.',
    repositoryChangeFixesThis:null
  };
}
module.exports={diagnoseBuildFailure};
