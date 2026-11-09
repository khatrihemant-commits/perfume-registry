'use strict';
const fs = require('node:fs');
const path = require('node:path');
const policy = require('./lib/ai-resource-policy.cjs');
function inspect(text) {
  const errors = [];
  for (const key of ['shipping', 'returns', 'packaging']) {
    if (!text.includes(policy[key])) errors.push(`Missing approved ${key} disclosure`);
  }
  if (/free return shipping|money-back guarantee|all products are factory-sealed|every bottle.{0,100}factory-sealed|2[-–]5 business day delivery|outlet autorizado|todos los productos están sellados/i.test(text)) {
    errors.push('Unsupported blanket policy or packaging claim');
  }
  if (/https:\/\/www\.perfumeregistry\.com\/(?:about|shipping-returns)(?=[)\s"<]|$)/.test(text)) errors.push('Noncanonical policy/about link');
  return errors;
}
function audit(root) {
  const errors = [];
  for (const file of ['llms.txt', 'llms-full.txt', 'ai.html']) {
    const packaged = path.join(root, '_private/ai/index.html');
    const full = file === 'ai.html' && fs.existsSync(packaged) ? packaged : path.join(root, file);
    if (!fs.existsSync(full)) { errors.push(`${file}: missing`); continue; }
    // Product names are data, not storewide policy assertions.
    const text = fs.readFileSync(full, 'utf8').split('Total products:')[0];
    errors.push(...inspect(text).map(e => `${file}: ${e}`));
  }
  return {directory: root, errors};
}
module.exports = {inspect, audit};
if (require.main === module) {
  const result = audit(process.argv[2] || 'public');
  console.log(JSON.stringify(result, null, 2));
  if (result.errors.length) process.exitCode = 1;
}
