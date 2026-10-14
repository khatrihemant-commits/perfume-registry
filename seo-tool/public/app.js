// ============================================================
// SEO COMMAND CENTER — Complete Frontend Application
// ============================================================

// --- TAB NAVIGATION ---
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

function switchTab(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelector(`[data-tab="${name}"]`).classList.add('active');
  document.getElementById(`panel-${name}`).classList.add('active');
  if (name === 'outreach') loadOutreach();
}

// --- UTILITY ---
function showLoader(id) { document.getElementById(id).classList.add('active'); }
function hideLoader(id) { document.getElementById(id).classList.remove('active'); }

async function api(endpoint, options = {}) {
  const res = await fetch(`https://seo-tool.khatrihemant.workers.dev/api/${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) throw new Error(`API Error: ${res.status}`);
  return res.json();
}

function extractDomain(input) {
  try {
    if (!input.includes('://')) input = 'https://' + input;
    return new URL(input).hostname.replace('www.', '');
  } catch { return input.replace('www.', ''); }
}

// ============================================================
// DASHBOARD
// ============================================================
async function loadDashboard() {
  const domain = extractDomain(document.getElementById('dash-domain').value);
  if (!domain) return;
  showLoader('dash-loader');
  try {
    const [domainData, blData] = await Promise.all([
      api(`domain?domain=${encodeURIComponent(domain)}`),
      api(`backlinks?domain=${encodeURIComponent(domain)}&limit=50`)
    ]);

    const subCount = domainData.subdomains ? domainData.subdomains.length : 0;
    const blCount = blData.backlinks ? blData.backlinks.length : 0;
    const indexedCount = blData.indexedPages || 0;

    let html = `
      <div class="grid">
        <div class="card">
          <h3>🌐 Domain</h3>
          <div style="font-size:1.3rem;font-weight:700">${domain}</div>
          <div style="color:var(--muted);font-size:.8rem;margin-top:5px">
            IP: ${domainData.ip || 'N/A'} | 
            Server: ${domainData.server || 'N/A'}
          </div>
        </div>
        <div class="card">
          <h3>🔗 Backlinks Found</h3>
          <div class="metric">${blCount}</div>
          <div style="color:var(--muted);font-size:.8rem">via Common Crawl Index</div>
        </div>
        <div class="card">
          <h3>📄 Indexed Pages</h3>
          <div class="metric green">${indexedCount}</div>
          <div style="color:var(--muted);font-size:.8rem">pages in Common Crawl</div>
        </div>
        <div class="card">
          <h3>🏠 Subdomains</h3>
          <div class="metric yellow">${subCount}</div>
          <div style="color:var(--muted);font-size:.8rem">via Certificate Transparency</div>
        </div>
      </div>
      <div class="grid">
        <div class="card">
          <h3>🔒 SSL / TLS Certificates</h3>
          <table>
            <tr><th>Issuer</th><th>Valid From</th><th>Valid To</th></tr>
            ${(domainData.certificates || []).slice(0, 5).map(c => `
              <tr>
                <td>${c.issuer || 'N/A'}</td>
                <td>${c.not_before || 'N/A'}</td>
                <td>${c.not_after || 'N/A'}</td>
              </tr>
            `).join('') || '<tr><td colspan="3" style="color:var(--muted)">No certificates found</td></tr>'}
          </table>
        </div>
        <div class="card">
          <h3>🏠 Subdomains Discovered</h3>
          <div style="max-height:200px;overflow-y:auto">
            ${(domainData.subdomains || []).slice(0, 20).map(s => `<span class="tag">${s}</span>`).join('') || '<span style="color:var(--muted)">None found</span>'}
          </div>
        </div>
      </div>
      <div class="card">
        <h3>📊 DNS Records</h3>
        <table>
          <tr><th>Type</th><th>Value</th></tr>
          ${(domainData.dns || []).map(d => `
            <tr><td><span class="tag">${d.type}</span></td><td style="font-family:monospace;font-size:.8rem">${d.value}</td></tr>
          `).join('') || '<tr><td colspan="2" style="color:var(--muted)">No DNS records</td></tr>'}
        </table>
      </div>
    `;
    document.getElementById('dash-results').innerHTML = html;
  } catch (e) {
    document.getElementById('dash-results').innerHTML = `<div class="card"><div class="issue issue-error">Error: ${e.message}</div></div>`;
  }
  hideLoader('dash-loader');
}

// ============================================================
// BACKLINK FINDER
// ============================================================
let currentBacklinks = [];

async function findBacklinks() {
  const domain = extractDomain(document.getElementById('bl-domain').value);
  if (!domain) return;
  showLoader('bl-loader');
  try {
    const data = await api(`backlinks?domain=${encodeURIComponent(domain)}&limit=200`);
    currentBacklinks = data.backlinks || [];
    const indexed = data.indexedPages || 0;

    let html = `
      <div class="grid">
        <div class="card"><h3>Total Backlinks Found</h3><div class="metric">${currentBacklinks.length}</div></div>
        <div class="card"><h3>Indexed Pages</h3><div class="metric green">${indexed}</div></div>
        <div class="card"><h3>Unique Referring Domains</h3><div class="metric yellow">${new Set(currentBacklinks.map(b => extractDomain(b.sourceUrl || b))).size}</div></div>
      </div>
      <div class="card">
        <h3>Backlink Sources</h3>
        <table>
          <tr><th>#</th><th>Source URL</th><th>Referring Domain</th><th>Actions</th></tr>
          ${currentBacklinks.map((b, i) => {
            const url = b.sourceUrl || b;
            const refDomain = extractDomain(url);
            return `<tr>
              <td>${i + 1}</td>
              <td><a href="${url}" target="_blank" class="link">${url.substring(0, 80)}${url.length > 80 ? '...' : ''}</a></td>
              <td>${refDomain}</td>
              <td><button class="btn btn-green btn-sm" onclick="addToOutreach('${refDomain}')">+ Outreach</button></td>
            </tr>`;
          }).join('') || '<tr><td colspan="4" style="color:var(--muted)">No backlinks found. Try a more established domain.</td></tr>'}
        </table>
      </div>
    `;
    document.getElementById('bl-results').innerHTML = html;
  } catch (e) {
    document.getElementById('bl-results').innerHTML = `<div class="card"><div class="issue issue-error">Error: ${e.message}</div></div>`;
  }
  hideLoader('bl-loader');
}

function exportBacklinks() {
  if (!currentBacklinks.length) return alert('No backlinks to export');
  let csv = 'Source URL,Referring Domain\n';
  currentBacklinks.forEach(b => {
    const url = b.sourceUrl || b;
    csv += `"${url}","${extractDomain(url)}"\n`;
  });
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'backlinks.csv';
  a.click();
}

function addToOutreach(domain) {
  document.getElementById('om-url').value = 'https://' + domain;
  openOutreachModal();
}

// ============================================================
// SEO AUDIT
// ============================================================
async function runAudit() {
  const url = document.getElementById('audit-url').value;
  if (!url) return;
  showLoader('audit-loader');
  try {
    const data = await api('audit', { method: 'POST', body: JSON.stringify({ url }) });
    const a = data.audit || data;
    const score = a.score || 0;
    const scoreColor = score >= 80 ? 'green' : score >= 50 ? 'yellow' : 'red';

    let html = `
      <div class="grid">
        <div class="card" style="text-align:center">
          <h3>Overall SEO Score</h3>
          <div class="metric ${scoreColor}" style="font-size:3rem">${score}/100</div>
          <div class="score-bar"><div class="score-fill" style="width:${score}%;background:var(--${scoreColor})"></div></div>
        </div>
        <div class="card">
          <h3>Page Info</h3>
          <div style="font-size:.85rem">
            <div><strong>Title:</strong> ${a.title || 'Missing'}</div>
            <div><strong>Description:</strong> ${a.description || 'Missing'}</div>
            <div><strong>Canonical:</strong> ${a.canonical || 'Not set'}</div>
            <div><strong>Language:</strong> ${a.language || 'Not set'}</div>
            <div><strong>Viewport:</strong> ${a.viewport ? '✅ Set' : '❌ Missing'}</div>
            <div><strong>Charset:</strong> ${a.charset || 'Not set'}</div>
          </div>
        </div>
        <div class="card">
          <h3>Content Metrics</h3>
          <div style="font-size:.85rem">
            <div>Word Count: <strong>${a.wordCount || 0}</strong></div>
            <div>H1 Tags: <strong>${a.h1Count || 0}</strong> ${a.h1Count === 1 ? '✅' : '⚠️'}</div>
            <div>H2 Tags: <strong>${a.h2Count || 0}</strong></div>
            <div>H3 Tags: <strong>${a.h3Count || 0}</strong></div>
            <div>Images: <strong>${a.imageCount || 0}</strong></div>
            <div>Images w/o Alt: <strong>${a.imagesWithoutAlt || 0}</strong> ${a.imagesWithoutAlt > 0 ? '❌' : '✅'}</div>
            <div>Internal Links: <strong>${a.internalLinks || 0}</strong></div>
            <div>External Links: <strong>${a.externalLinks || 0}</strong></div>
          </div>
        </div>
        <div class="card">
          <h3>Technical</h3>
          <div style="font-size:.85rem">
            <div>HTTPS: ${a.https ? '✅' : '❌'}</div>
            <div>Robots Meta: ${a.robotsMeta || 'None'}</div>
            <div>Open Graph: ${a.ogTitle ? '✅' : '❌'}</div>
            <div>Twitter Card: ${a.twitterCard ? '✅' : '❌'}</div>
            <div>Favicon: ${a.favicon ? '✅' : '❌'}</div>
            <div>Page Size: ${a.pageSize ? (a.pageSize / 1024).toFixed(1) + ' KB' : 'N/A'}</div>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>Issues & Recommendations</h3>
        ${(a.issues || []).map(issue => `
          <div class="issue issue-${issue.severity}">${issue.severity === 'error' ? '❌' : issue.severity === 'warn' ? '⚠️' : '✅'} ${issue.message}</div>
        `).join('') || '<div class="issue issue-pass">No issues found!</div>'}
      </div>
    `;
    document.getElementById('audit-results').innerHTML = html;
  } catch (e) {
    document.getElementById('audit-results').innerHTML = `<div class="card"><div class="issue issue-error">Error: ${e.message}</div></div>`;
  }
  hideLoader('audit-loader');
}

// ============================================================
// COMPETITOR INTEL
// ============================================================
async function compareCompetitors() {
  const d1 = extractDomain(document.getElementById('comp-domain1').value);
  const d2 = extractDomain(document.getElementById('comp-domain2').value);
  if (!d1 || !d2) return alert('Enter both domains');
  showLoader('comp-loader');
  try {
    const data = await api(`competitor?domain1=${encodeURIComponent(d1)}&domain2=${encodeURIComponent(d2)}`);
    const c1 = data.domain1 || {};
    const c2 = data.domain2 || {};

    let html = `
      <div class="compare-grid">
        <div class="card" style="border-color:var(--accent)">
          <h3 style="color:var(--accent)">${d1} (You)</h3>
          <div style="font-size:.85rem">
            <div>Backlinks: <strong>${c1.backlinkCount || 0}</strong></div>
            <div>Indexed Pages: <strong>${c1.indexedPages || 0}</strong></div>
            <div>Subdomains: <strong>${c1.subdomainCount || 0}</strong></div>
            <div>IP: ${c1.ip || 'N/A'}</div>
          </div>
        </div>
        <div class="card" style="border-color:var(--red)">
          <h3 style="color:var(--red)">${d2} (Competitor)</h3>
          <div style="font-size:.85rem">
            <div>Backlinks: <strong>${c2.backlinkCount || 0}</strong></div>
            <div>Indexed Pages: <strong>${c2.indexedPages || 0}</strong></div>
            <div>Subdomains: <strong>${c2.subdomainCount || 0}</strong></div>
            <div>IP: ${c2.ip || 'N/A'}</div>
          </div>
        </div>
      </div>
      <div class="card">
        <h3>🔗 Competitor Backlinks (Steal These!)</h3>
        <p style="color:var(--muted);font-size:.8rem;margin-bottom:10px">These sites link to ${d2} but not to ${d1}. Reach out to them!</p>
        <table>
          <tr><th>#</th><th>Source URL</th><th>Domain</th><th>Action</th></tr>
          ${(c2.backlinks || []).slice(0, 30).map((b, i) => {
            const url = b.sourceUrl || b;
            const ref = extractDomain(url);
            return `<tr>
              <td>${i + 1}</td>
              <td><a href="${url}" target="_blank" class="link">${url.substring(0, 70)}...</a></td>
              <td>${ref}</td>
              <td><button class="btn btn-green btn-sm" onclick="addToOutreach('${ref}')">+ Outreach</button></td>
            </tr>`;
          }).join('') || '<tr><td colspan="4" style="color:var(--muted)">No backlinks found for competitor</td></tr>'}
        </table>
      </div>
    `;
    document.getElementById('comp-results').innerHTML = html;
  } catch (e) {
    document.getElementById('comp-results').innerHTML = `<div class="card"><div class="issue issue-error">Error: ${e.message}</div></div>`;
  }
  hideLoader('comp-loader');
}

// ============================================================
// OUTREACH CRM (Cloudflare KV Database)
// ============================================================
let outreachData = [];

function openOutreachModal() { document.getElementById('outreach-modal').classList.add('active'); }
function closeOutreachModal() { document.getElementById('outreach-modal').classList.remove('active'); }

async function loadOutreach() {
  try {
    const data = await api('outreach');
    outreachData = data.prospects || [];
    renderOutreach(outreachData);
  } catch (e) {
    console.error('Failed to load outreach:', e);
  }
}

function renderOutreach(list) {
  if (!list.length) {
    document.getElementById('outreach-results').innerHTML = '<div class="empty"><h2>No prospects yet</h2><p>Add prospects from backlink results or manually</p></div>';
    return;
  }
  let html = `
    <div class="grid" style="margin-bottom:15px">
      <div class="card"><h3>Total Prospects</h3><div class="metric">${list.length}</div></div>
      <div class="card"><h3>Links Acquired</h3><div class="metric green">${list.filter(p => p.status === 'acquired').length}</div></div>
      <div class="card"><h3>Pending</h3><div class="metric yellow">${list.filter(p => p.status === 'pending').length}</div></div>
    </div>
    <div class="card">
      <table>
        <tr><th>Website</th><th>Email</th><th>DA</th><th>Status</th><th>Notes</th><th>Actions</th></tr>
        ${list.map((p, i) => `
          <tr>
            <td><a href="${p.url}" target="_blank" class="link">${p.url}</a></td>
            <td>${p.email || '-'}</td>
            <td>${p.da || 0}</td>
            <td><span class="status status-${p.status}">${p.status.toUpperCase()}</span></td>
            <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis">${p.notes || '-'}</td>
            <td>
              <select onchange="updateOutreachStatus(${i}, this.value)" style="padding:4px;background:var(--bg);color:var(--text);border:1px solid var(--border);border-radius:4px;font-size:.75rem">
                <option value="pending" ${p.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="contacted" ${p.status === 'contacted' ? 'selected' : ''}>Contacted</option>
                <option value="acquired" ${p.status === 'acquired' ? 'selected' : ''}>Acquired</option>
                <option value="rejected" ${p.status === 'rejected' ? 'selected' : ''}>Rejected</option>
              </select>
              <button class="btn btn-red btn-sm" onclick="deleteOutreach(${i})" style="margin-left:4px">🗑</button>
              <button class="btn btn-primary btn-sm" onclick="generateEmail(${i})" style="margin-left:4px">📧</button>
            </td>
          </tr>
        `).join('')}
      </table>
    </div>
  `;
  document.getElementById('outreach-results').innerHTML = html;
}

async function saveOutreach() {
  const prospect = {
    url: document.getElementById('om-url').value,
    email: document.getElementById('om-email').value,
    da: parseInt(document.getElementById('om-da').value) || 0,
    status: document.getElementById('om-status').value,
    notes: document.getElementById('om-notes').value,
    addedAt: new Date().toISOString()
  };
  if (!prospect.url) return alert('URL is required');
  try {
    await api('outreach', { method: 'POST', body: JSON.stringify(prospect) });
    closeOutreachModal();
    loadOutreach();
    document.getElementById('om-url').value = '';
    document.getElementById('om-email').value = '';
    document.getElementById('om-notes').value = '';
  } catch (e) { alert('Error saving: ' + e.message); }
}

async function updateOutreachStatus(index, status) {
  outreachData[index].status = status;
  try {
    await api('outreach', { method: 'PUT', body: JSON.stringify({ prospects: outreachData }) });
  } catch (e) { console.error(e); }
}

async function deleteOutreach(index) {
  if (!confirm('Delete this prospect?')) return;
  outreachData.splice(index, 1);
  try {
    await api('outreach', { method: 'PUT', body: JSON.stringify({ prospects: outreachData }) });
    renderOutreach(outreachData);
  } catch (e) { console.error(e); }
}

function generateEmail(index) {
  const p = outreachData[index];
  const domain = extractDomain(p.url);
  const email = `Subject: Collaboration Opportunity with rangoutlet.com

Hi there,

I hope this email finds you well. I'm reaching out from rangoutlet.com, a growing resource in the [your niche] space.

I noticed your excellent content on ${domain} and believe our audiences would benefit from a collaboration.

We'd love to explore:
- Guest post contribution to your site
- Resource link exchange
- Expert quote inclusion

Our site receives [X] monthly visitors and has a DA of [Y]. We'd be happy to provide high-quality, original content that adds value to your readers.

Would you be open to a quick chat about this?

Best regards,
[Your Name]
rangoutlet.com
[Your Email]`;

  alert('Email template generated! Copy from the console.\n\n' + email);
  console.log(email);
}

function filterOutreach() {
  const q = document.getElementById('outreach-search').value.toLowerCase();
  const filtered = outreachData.filter(p =>
    (p.url || '').toLowerCase().includes(q) ||
    (p.email || '').toLowerCase().includes(q) ||
    (p.notes || '').toLowerCase().includes(q)
  );
  renderOutreach(filtered);
}

// ============================================================
// RANGOUTLET.COM SPECIFIC
// ============================================================
async function roFindCompetitorBL() {
  const comp = extractDomain(document.getElementById('ro-comp').value);
  if (!comp) return;
  document.getElementById('ro-results').innerHTML = '<div class="loader active">Finding competitor backlinks...</div>';
  try {
    const data = await api(`backlinks?domain=${encodeURIComponent(comp)}&limit=100`);
    const bls = data.backlinks || [];
    let html = `
      <div class="card" style="margin-top:15px">
        <h3>Backlinks to ${comp} (${bls.length} found)</h3>
        <p style="color:var(--muted);font-size:.8rem;margin-bottom:10px">These are potential link building targets for rangoutlet.com</p>
        <table>
          <tr><th>#</th><th>Source</th><th>Action</th></tr>
          ${bls.slice(0, 30).map((b, i) => {
            const url = b.sourceUrl || b;
            const ref = extractDomain(url);
            return `<tr>
              <td>${i + 1}</td>
              <td><a href="${url}" target="_blank" class="link">${url.substring(0, 70)}...</a></td>
              <td><button class="btn btn-green btn-sm" onclick="addToOutreach('${ref}')">+ Add to Outreach</button></td>
            </tr>`;
          }).join('')}
        </table>
      </div>
    `;
    document.getElementById('ro-results').innerHTML = html;
  } catch (e) {
    document.getElementById('ro-results').innerHTML = `<div class="card"><div class="issue issue-error">${e.message}</div></div>`;
  }
}

async function roAuditPage() {
  const url = document.getElementById('ro-page').value;
  document.getElementById('audit-url').value = url;
  switchTab('audit');
  runAudit();
}

// --- INIT ---
loadOutreach();
