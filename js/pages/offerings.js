// ===== OFFERINGS & TITHES — Firebase =====
let offeringsCache = [];

async function renderOfferings() {
  const content = document.getElementById('page-content');
  const now      = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [allTx, monthTx] = await Promise.all([
    DB.getAll('transactions', { where:[['status','==','completed']] }),
    DB.getAll('transactions', { where:[['status','==','completed'],['createdAt','>=',monthStart]] })
  ]);

  const totalAll    = allTx.reduce((s,t)=>s+(parseFloat(t.amount)||0), 0);
  const totalMonth  = monthTx.reduce((s,t)=>s+(parseFloat(t.amount)||0), 0);
  const totalTithe  = allTx.filter(t=>t.type==='tithe').reduce((s,t)=>s+(parseFloat(t.amount)||0), 0);
  const totalOffer  = allTx.filter(t=>t.type==='offering').reduce((s,t)=>s+(parseFloat(t.amount)||0), 0);

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Offerings & Tithes</h1><p class="page-subtitle">Record and track all financial contributions</p></div>
        <button class="btn-primary" onclick="openRecordOffering()">🙏 Record Offering</button>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card" style="--stat-color:var(--gold)">
        <div class="stat-icon">💰</div>
        <div class="stat-value" style="font-size:22px">${formatCurrency(totalMonth)}</div>
        <div class="stat-label">This Month</div>
        <div class="stat-change" style="color:var(--gray-500)">${monthTx.length} contributions</div>
      </div>
      <div class="stat-card" style="--stat-color:var(--maroon)">
        <div class="stat-icon">📊</div>
        <div class="stat-value" style="font-size:22px">${formatCurrency(totalAll)}</div>
        <div class="stat-label">All Time Total</div>
        <div class="stat-change" style="color:var(--gray-500)">${allTx.length} transactions</div>
      </div>
      <div class="stat-card" style="--stat-color:var(--success)">
        <div class="stat-icon">✝️</div>
        <div class="stat-value" style="font-size:22px">${formatCurrency(totalTithe)}</div>
        <div class="stat-label">Total Tithes</div>
      </div>
      <div class="stat-card" style="--stat-color:var(--info)">
        <div class="stat-icon">🙏</div>
        <div class="stat-value" style="font-size:22px">${formatCurrency(totalOffer)}</div>
        <div class="stat-label">Total Offerings</div>
      </div>
    </div>

    <!-- MTN MoMo Banner -->
    <div style="background:linear-gradient(135deg,#FFCC00,#FF9900);border-radius:12px;padding:18px 24px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
      <div style="display:flex;align-items:center;gap:14px">
        <span style="font-size:32px">📱</span>
        <div>
          <div style="font-weight:700;color:#1A1A1A">MTN Mobile Money</div>
          <div style="color:#333;font-size:13px">${CHURCH_CONFIG.momo.name} · <strong>${CHURCH_CONFIG.momo.number}</strong></div>
        </div>
      </div>
      <div style="background:rgba(0,0,0,0.12);border-radius:8px;padding:8px 16px;font-size:13px;color:#111;font-weight:600">MTN Ghana</div>
    </div>

    <!-- Transactions Table -->
    <div class="card" style="padding:0">
      <div style="padding:16px 20px;border-bottom:1px solid var(--gray-100);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px">
        <h3 class="card-title">Transaction History</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <select class="filter-select" id="of-type-filter" onchange="loadOfferingsTable()">
            <option value="">All Types</option>
            <option value="tithe">Tithe</option>
            <option value="offering">Offering</option>
            <option value="donation">Donation</option>
            <option value="pledge">Pledge</option>
            <option value="special">Special</option>
            <option value="building_fund">Building Fund</option>
          </select>
          <select class="filter-select" id="of-method-filter" onchange="loadOfferingsTable()">
            <option value="">All Methods</option>
            <option value="momo">MTN MoMo</option>
            <option value="cash">Cash</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
          <button class="btn-secondary btn-sm" onclick="exportOfferings()">⬇ Export</button>
        </div>
      </div>
      <div id="offerings-table">${renderLoading()}</div>
    </div>`;

  loadOfferingsTable();
}

async function loadOfferingsTable() {
  const typeFilter   = document.getElementById('of-type-filter')?.value;
  const methodFilter = document.getElementById('of-method-filter')?.value;
  const container    = document.getElementById('offerings-table');
  if (!container) return;

  const constraints = [];
  if (typeFilter)   constraints.push(['type','==',typeFilter]);
  if (methodFilter) constraints.push(['paymentMethod','==',methodFilter]);

  const txs = await DB.getAll('transactions', {
    where:   constraints.length ? constraints : undefined,
    orderBy: ['createdAt','desc']
  });
  offeringsCache = txs;

  if (!txs.length) {
    container.innerHTML = `<div style="padding:40px">${renderEmpty('💰','No transactions yet',
      'Record the first offering',
      `<button class="btn-primary" onclick="openRecordOffering()">🙏 Record Offering</button>`
    )}</div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Receipt</th><th>Member</th><th>Type</th><th>Amount</th><th>Method</th><th>Date</th><th>Actions</th></tr></thead>
        <tbody>
          ${txs.map(t=>`
            <tr>
              <td><span class="font-mono" style="font-size:12px;color:var(--maroon)">${t.receiptNumber||'—'}</span></td>
              <td>
                <div style="font-weight:600">${t.memberName||'Anonymous'}</div>
                ${t.momoNumber?`<div style="font-size:11px;color:var(--gray-500)">📱 ${t.momoNumber}</div>`:''}
              </td>
              <td><span class="badge badge-maroon" style="text-transform:capitalize">${t.type}</span></td>
              <td><strong style="color:var(--success);font-size:15px">${formatCurrency(t.amount)}</strong></td>
              <td>
                <span class="badge ${t.paymentMethod==='momo'?'badge-warning':t.paymentMethod==='cash'?'badge-success':'badge-info'}">
                  ${t.paymentMethod==='momo'?'📱 MoMo':t.paymentMethod==='cash'?'💵 Cash':t.paymentMethod==='bank_transfer'?'🏦 Bank':'💳'}
                </span>
              </td>
              <td style="font-size:13px;color:var(--gray-500)">${formatDate(t.serviceDate||t.createdAt)}</td>
              <td>
                <div style="display:flex;gap:4px">
                  <button class="btn-icon" title="Print Receipt" onclick='printReceipt(${JSON.stringify({...t,receipt_number:t.receiptNumber,member_name:t.memberName,payment_method:t.paymentMethod,momo_number:t.momoNumber,bank_name:t.bankName})})'>🖨️</button>
                  ${isAdmin()?`<button class="btn-icon" onclick="deleteTransaction('${t.id}')" title="Delete" style="color:var(--danger)">🗑</button>`:''}
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div style="padding:12px 20px;font-size:13px;color:var(--gray-500)">${txs.length} transaction${txs.length!==1?'s':''}</div>`;
}

function openRecordOffering() {
  openModal(`
    <div class="modal-header">
      <h3 class="modal-title">🙏 Record Offering / Tithe</h3>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div id="of-error" class="form-error" style="display:none"></div>
      <div class="form-group"><label>Member Name</label><input type="text" id="of-member" placeholder="Member name or Anonymous"></div>
      <div class="form-row">
        <div class="form-group">
          <label>Type *</label>
          <select id="of-type">
            <option value="tithe">Tithe</option>
            <option value="offering">Offering</option>
            <option value="donation">Donation</option>
            <option value="pledge">Pledge</option>
            <option value="special">Special</option>
            <option value="building_fund">Building Fund</option>
          </select>
        </div>
        <div class="form-group"><label>Amount (GH₵) *</label><input type="number" id="of-amount" placeholder="0.00" step="0.01" min="0"></div>
      </div>

      <!-- Payment Method Selector -->
      <div class="form-group">
        <label>Payment Method *</label>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
          ${[['cash','💵','Cash'],['momo','📱','MTN MoMo'],['bank_transfer','🏦','Bank Transfer']].map(([val,icon,label],i)=>`
            <label class="method-opt" id="method-${val}" style="border:2px solid ${i===0?'var(--maroon)':'var(--gray-300)'};background:${i===0?'var(--gold-pale)':'white'};border-radius:8px;padding:12px;cursor:pointer;text-align:center;transition:all 0.15s">
              <input type="radio" name="pm" value="${val}" style="display:none" ${i===0?'checked':''} onchange="onMethodChange('${val}')">
              <div style="font-size:20px">${icon}</div>
              <div style="font-size:12px;font-weight:600;color:var(--gray-700);margin-top:4px">${label}</div>
            </label>`).join('')}
        </div>
      </div>

      <div id="momo-fields" style="display:none">
        <div class="form-group">
          <label>MoMo Number</label>
          <div class="phone-wrap">
            <span class="phone-prefix">🇬🇭 +233</span>
            <input type="tel" id="of-momo-num" placeholder="24 123 4567">
          </div>
        </div>
        <div style="background:#FFF3CD;border:1px solid #FFCC00;border-radius:8px;padding:12px;font-size:13px;color:#856404;margin-bottom:12px">
          <strong>📱 Instructions:</strong> Member sends to <strong>${CHURCH_CONFIG.momo.number}</strong> (${CHURCH_CONFIG.momo.name}), then provide the reference.
        </div>
        <div class="form-group"><label>Transaction Reference</label><input type="text" id="of-momo-ref" placeholder="MoMo transaction ID"></div>
      </div>

      <div id="bank-fields" style="display:none">
        <div class="form-row">
          <div class="form-group">
            <label>Bank</label>
            <select id="of-bank">
              <option value="">Select bank</option>
              <option>GCB Bank</option><option>Fidelity Bank</option><option>Absa Ghana</option>
              <option>Ecobank Ghana</option><option>Stanbic Bank</option><option>Zenith Bank</option><option>Calbank</option><option>Other</option>
            </select>
          </div>
          <div class="form-group"><label>Reference</label><input type="text" id="of-bank-ref" placeholder="Bank ref"></div>
        </div>
      </div>

      <div class="form-group"><label>Service Date</label><input type="date" id="of-date" value="${new Date().toISOString().split('T')[0]}"></div>
      <div class="form-group"><label>Notes</label><input type="text" id="of-notes" placeholder="Optional note…"></div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveOffering()">💾 Save & Print Receipt</button>
    </div>`);

  // Click-to-select styling
  document.querySelectorAll('.method-opt').forEach(lbl => {
    lbl.addEventListener('click', () => {
      document.querySelectorAll('.method-opt').forEach(l => {
        l.style.borderColor = 'var(--gray-300)';
        l.style.background  = 'white';
      });
      lbl.style.borderColor = 'var(--maroon)';
      lbl.style.background  = 'var(--gold-pale)';
    });
  });
}

function onMethodChange(method) {
  document.getElementById('momo-fields').style.display = method==='momo'          ? 'block' : 'none';
  document.getElementById('bank-fields').style.display = method==='bank_transfer' ? 'block' : 'none';
}

async function saveOffering() {
  const memberName = document.getElementById('of-member')?.value?.trim() || 'Anonymous';
  const amount     = parseFloat(document.getElementById('of-amount')?.value);
  const type       = document.getElementById('of-type')?.value;
  const method     = document.querySelector('input[name="pm"]:checked')?.value || 'cash';
  const errEl      = document.getElementById('of-error');

  if (!amount || amount <= 0) { errEl.style.display='block'; errEl.textContent='Enter a valid amount.'; return; }

  const receiptNumber = generateReceiptNumber();

  // Try to find member doc id
  let memberId = '';
  if (memberName && memberName !== 'Anonymous') {
    const found = await DB.getAll('profiles', { where:[['fullName','==',memberName]], limit:1 });
    if (found.length) memberId = found[0].id;
  }

  const txData = {
    memberId,
    memberName,
    amount,
    currency:       'GHS',
    type,
    paymentMethod:  method,
    receiptNumber,
    status:         'completed',
    serviceDate:    document.getElementById('of-date')?.value || new Date().toISOString().split('T')[0],
    notes:          document.getElementById('of-notes')?.value?.trim() || '',
    recordedBy:     currentProfile?.id || ''
  };

  if (method === 'momo') {
    const n = document.getElementById('of-momo-num')?.value?.trim();
    txData.momoNumber  = n ? `+233${n.replace(/^0/,'')}` : '';
    txData.momoNetwork = 'MTN';
    txData.reference   = document.getElementById('of-momo-ref')?.value?.trim() || '';
  }
  if (method === 'bank_transfer') {
    txData.bankName  = document.getElementById('of-bank')?.value || '';
    txData.reference = document.getElementById('of-bank-ref')?.value?.trim() || '';
  }

  // Offline fallback
  if (!navigator.onLine) {
    offlineQueue.add(txData);
    showToast('Saved offline — will sync on reconnect.', 'warning');
    closeModal();
    return;
  }

  try {
    const saved = await DB.add('transactions', txData);
    showToast(`${formatCurrency(amount)} recorded! Receipt: ${receiptNumber}`, 'success');
    closeModal();
    // Print receipt
    printReceipt({ ...txData, receipt_number: receiptNumber, member_name: memberName,
                   payment_method: method, momo_number: txData.momoNumber, bank_name: txData.bankName });
    if (document.getElementById('offerings-table')) loadOfferingsTable();
  } catch (err) {
    errEl.style.display = 'block';
    errEl.textContent   = err.message;
  }
}

async function deleteTransaction(id) {
  if (!confirm('Delete this transaction? Cannot be undone.')) return;
  try {
    await DB.delete('transactions', id);
    showToast('Transaction deleted.', 'success');
    loadOfferingsTable();
  } catch (err) { showToast('Failed: '+err.message,'error'); }
}

async function exportOfferings() {
  const all = await DB.getAll('transactions', { orderBy:['createdAt','desc'] });
  const csv = [
    'Receipt,Member,Type,Amount (GHS),Method,MoMo Number,Bank,Reference,Date,Status',
    ...all.map(t => [
      t.receiptNumber, t.memberName, t.type, t.amount,
      t.paymentMethod, t.momoNumber||'', t.bankName||'',
      t.reference||'', formatDate(t.serviceDate||t.createdAt), t.status
    ].map(v=>`"${v||''}"`).join(','))
  ].join('\n');
  const a = Object.assign(document.createElement('a'), {
    href:     URL.createObjectURL(new Blob([csv],{type:'text/csv'})),
    download: `PSAG_Offerings_${new Date().toISOString().split('T')[0]}.csv`
  });
  a.click();
  showToast('Exported!','success');
}
