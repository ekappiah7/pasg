// ===== MEMBERS — Firebase =====
let membersCache  = [];
let membersSearch = '';
let membersFilter = 'all';
let membersDept   = '';

async function renderMembers() {
  const content = document.getElementById('page-content');
  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Members</h1><p class="page-subtitle">Manage church membership records</p></div>
        ${isAdmin() ? `<button class="btn-primary" onclick="openAddMember()">➕ Add Member</button>` : ''}
      </div>
    </div>
    <div class="filter-bar">
      <div class="search-wrap">
        <span class="search-icon">🔍</span>
        <input type="text" placeholder="Search by name, email, phone…" id="members-search" oninput="applyMembersFilter()" value="${membersSearch}">
      </div>
      <select class="filter-select" id="members-status" onchange="applyMembersFilter()">
        <option value="all">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
        <option value="suspended">Suspended</option>
      </select>
      <select class="filter-select" id="members-dept" onchange="applyMembersFilter()">
        <option value="">All Departments</option>
        ${['Pastoral Care','Youth Ministry',"Children's Ministry","Women's Fellowship","Men's Fellowship",
           'Choir / Music Ministry','Ushering Department','Media / Technical Team','Evangelism Team',
           'Prayer Ministry','Finance Committee','Facility Management']
          .map(d=>`<option ${membersDept===d?'selected':''}>${d}</option>`).join('')}
      </select>
      <button class="btn-secondary btn-sm" onclick="exportMembers()">⬇ Export CSV</button>
    </div>
    <div class="card" style="padding:0">
      <div id="members-table-container">${renderLoading('Loading members…')}</div>
    </div>`;

  await loadMembers();
}

async function loadMembers() {
  try {
    const constraints = [];
    if (membersFilter && membersFilter !== 'all') constraints.push(['status','==',membersFilter]);
    if (membersDept) constraints.push(['department','==',membersDept]);

    const all = await DB.getAll('profiles', {
      where:   constraints.length ? constraints : undefined,
      orderBy: ['fullName','asc']
    });

    // Client-side search (Firestore doesn't do full-text)
    membersCache = membersSearch
      ? all.filter(m => {
          const q = membersSearch.toLowerCase();
          return (m.fullName||'').toLowerCase().includes(q)
              || (m.email||'').toLowerCase().includes(q)
              || (m.phone||'').includes(q)
              || (m.memberNumber||'').toLowerCase().includes(q);
        })
      : all;

    renderMembersTable(membersCache);
  } catch (err) {
    document.getElementById('members-table-container').innerHTML =
      `<div style="padding:40px;text-align:center;color:var(--danger)">Error: ${err.message}</div>`;
  }
}

function applyMembersFilter() {
  membersSearch = document.getElementById('members-search')?.value || '';
  membersFilter = document.getElementById('members-status')?.value || 'all';
  membersDept   = document.getElementById('members-dept')?.value   || '';
  loadMembers();
}

function renderMembersTable(members) {
  const container = document.getElementById('members-table-container');
  if (!container) return;

  if (!members.length) {
    container.innerHTML = `<div style="padding:40px">${renderEmpty('👥','No members found',
      'Add your first member or adjust your filters',
      isAdmin() ? `<button class="btn-primary" onclick="openAddMember()">Add Member</button>` : ''
    )}</div>`;
    return;
  }

  container.innerHTML = `
    <div class="table-wrapper">
      <table>
        <thead><tr><th>Member</th><th>Member No.</th><th>Department</th><th>Phone</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
        <tbody>
          ${members.map(m => `
            <tr>
              <td>
                <div style="display:flex;align-items:center;gap:10px">
                  <div class="user-avatar" style="width:36px;height:36px;font-size:13px;border-color:var(--gray-300)">${getInitials(m.fullName)}</div>
                  <div>
                    <div style="font-weight:600;color:var(--gray-900)">${m.fullName}</div>
                    <div style="font-size:12px;color:var(--gray-500)">${m.email||'—'}</div>
                  </div>
                </div>
              </td>
              <td><span class="font-mono" style="font-size:12px;color:var(--gray-500)">${m.memberNumber||'—'}</span></td>
              <td>${m.department ? `<span class="badge badge-maroon">${m.department}</span>` : '<span style="color:var(--gray-400)">—</span>'}</td>
              <td style="font-family:monospace;font-size:13px">${m.phone||'—'}</td>
              <td><span class="badge badge-${m.status==='active'?'success':m.status==='suspended'?'danger':'gray'}">${m.status||'active'}</span></td>
              <td style="font-size:13px;color:var(--gray-500)">${formatDate(m.joinDate||m.createdAt)}</td>
              <td>
                <div style="display:flex;gap:6px">
                  <button class="btn-icon" onclick="viewMember('${m.id}')" title="View">👁</button>
                  ${isAdmin()?`
                    <button class="btn-icon" onclick="editMember('${m.id}')" title="Edit">✏️</button>
                    <button class="btn-icon" onclick="deleteMember('${m.id}','${(m.fullName||'').replace(/'/g,"\\'")}')" title="Delete" style="color:var(--danger)">🗑</button>
                  `:''}
                </div>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
    <div style="padding:12px 20px;font-size:13px;color:var(--gray-500)">${members.length} member${members.length!==1?'s':''} shown</div>`;
}

function openAddMember() {
  const deptOptions = ['Pastoral Care','Youth Ministry',"Children's Ministry","Women's Fellowship","Men's Fellowship",
    'Choir / Music Ministry','Ushering Department','Media / Technical Team','Evangelism Team',
    'Prayer Ministry','Finance Committee','Facility Management']
    .map(d=>`<option>${d}</option>`).join('');

  openModal(`
    <div class="modal-header">
      <h3 class="modal-title">➕ Add New Member</h3>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div id="mf-error" class="form-error" style="display:none"></div>
      <div class="form-row">
        <div class="form-group"><label>First Name *</label><input type="text" id="mf-fn" placeholder="Kwame"></div>
        <div class="form-group"><label>Last Name *</label><input type="text" id="mf-ln" placeholder="Asante"></div>
      </div>
      <div class="form-group"><label>Email</label><input type="email" id="mf-email" placeholder="kwame@example.com"></div>
      <div class="form-group">
        <label>Phone (Ghana)</label>
        <div class="phone-wrap">
          <span class="phone-prefix">🇬🇭 +233</span>
          <input type="tel" id="mf-phone" placeholder="24 123 4567">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Gender</label>
          <select id="mf-gender"><option value="">Select</option><option value="male">Male</option><option value="female">Female</option></select>
        </div>
        <div class="form-group"><label>Date of Birth</label><input type="date" id="mf-dob"></div>
      </div>
      <div class="form-group"><label>Department</label><select id="mf-dept"><option value="">None</option>${deptOptions}</select></div>
      <div class="form-group">
        <label>Role</label>
        <select id="mf-role">
          <option value="member">Member</option>
          <option value="department_head">Department Head</option>
          <option value="pastor">Pastor</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div class="form-group"><label>Address</label><textarea id="mf-addr" rows="2"></textarea></div>
      <div class="form-group"><label>Notes</label><textarea id="mf-notes" rows="2"></textarea></div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveMember()">Save Member</button>
    </div>`, { width:'600px' });
}

async function saveMember() {
  const fn = document.getElementById('mf-fn')?.value?.trim();
  const ln = document.getElementById('mf-ln')?.value?.trim();
  const errEl = document.getElementById('mf-error');
  if (!fn || !ln) { errEl.style.display='block'; errEl.textContent='Please enter first and last name.'; return; }

  const phone = document.getElementById('mf-phone')?.value?.trim();
  try {
    await DB.add('profiles', {
      fullName:     `${fn} ${ln}`,
      email:        document.getElementById('mf-email')?.value?.trim() || '',
      phone:        phone ? `+233${phone.replace(/^0/,'')}` : '',
      gender:       document.getElementById('mf-gender')?.value || '',
      dateOfBirth:  document.getElementById('mf-dob')?.value   || '',
      department:   document.getElementById('mf-dept')?.value  || '',
      role:         document.getElementById('mf-role')?.value  || 'member',
      address:      document.getElementById('mf-addr')?.value?.trim()  || '',
      notes:        document.getElementById('mf-notes')?.value?.trim() || '',
      memberNumber: generateMemberNumber(),
      status:       'active',
      joinDate:     new Date().toISOString().split('T')[0],
      uid:          ''
    });
    showToast(`${fn} ${ln} added!`, 'success');
    closeModal();
    loadMembers();
  } catch (err) {
    errEl.style.display = 'block';
    errEl.textContent   = err.message;
  }
}

async function viewMember(id) {
  const m = await DB.getDoc('profiles', id);
  if (!m) return;
  const txs   = await DB.getAll('transactions', { where:[['memberId','==',id],['status','==','completed']] });
  const total = txs.reduce((s,t)=>s+(parseFloat(t.amount)||0), 0);

  openModal(`
    <div class="modal-header"><h3 class="modal-title">Member Profile</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div style="text-align:center;padding-bottom:20px;border-bottom:1px solid var(--gray-100);margin-bottom:20px">
        <div class="user-avatar" style="width:72px;height:72px;font-size:28px;margin:0 auto 12px">${getInitials(m.fullName)}</div>
        <h3 style="font-family:'Cormorant Garamond',serif;font-size:24px;color:var(--maroon)">${m.fullName}</h3>
        <p style="color:var(--gray-500);font-size:13px">${m.memberNumber||''}</p>
        <span class="badge badge-${m.status==='active'?'success':'gray'}">${m.status}</span>
        ${m.role!=='member'?`<span class="badge badge-gold" style="margin-left:8px">${m.role.replace('_',' ')}</span>`:''}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        ${[['Email',m.email||'—'],['Phone',m.phone||'—'],['Department',m.department||'—'],['Gender',(m.gender||'—')],
           ['Joined',formatDate(m.joinDate||m.createdAt)],['Total Given',formatCurrency(total)]]
          .map(([l,v])=>`<div><p style="font-size:11px;color:var(--gray-500);text-transform:uppercase;letter-spacing:1px;margin-bottom:2px">${l}</p><p style="font-size:14px;font-weight:500">${v}</p></div>`).join('')}
      </div>
      ${m.address?`<div style="margin-top:16px"><p style="font-size:11px;color:var(--gray-500);text-transform:uppercase;letter-spacing:1px">Address</p><p style="font-size:14px;margin-top:2px">${m.address}</p></div>`:''}
    </div>
    <div class="modal-footer">
      ${isAdmin()?`<button class="btn-secondary" onclick="closeModal();editMember('${id}')">Edit</button>`:''}
      <button class="btn-primary" onclick="closeModal()">Close</button>
    </div>`);
}

async function editMember(id) {
  const m = await DB.getDoc('profiles', id);
  if (!m) return;
  const deptOpts = ['Pastoral Care','Youth Ministry',"Children's Ministry","Women's Fellowship","Men's Fellowship",
    'Choir / Music Ministry','Ushering Department','Media / Technical Team','Evangelism Team',
    'Prayer Ministry','Finance Committee','Facility Management']
    .map(d=>`<option ${m.department===d?'selected':''}>${d}</option>`).join('');

  openModal(`
    <div class="modal-header"><h3 class="modal-title">✏️ Edit Member</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div id="em-error" class="form-error" style="display:none"></div>
      <div class="form-group"><label>Full Name *</label><input type="text" id="em-name" value="${m.fullName||''}"></div>
      <div class="form-group"><label>Email</label><input type="email" id="em-email" value="${m.email||''}"></div>
      <div class="form-group"><label>Phone</label><input type="tel" id="em-phone" value="${m.phone||''}"></div>
      <div class="form-row">
        <div class="form-group"><label>Department</label><select id="em-dept"><option value="">None</option>${deptOpts}</select></div>
        <div class="form-group">
          <label>Status</label>
          <select id="em-status">
            <option value="active" ${m.status==='active'?'selected':''}>Active</option>
            <option value="inactive" ${m.status==='inactive'?'selected':''}>Inactive</option>
            <option value="suspended" ${m.status==='suspended'?'selected':''}>Suspended</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label>Role</label>
        <select id="em-role">
          <option value="member" ${m.role==='member'?'selected':''}>Member</option>
          <option value="department_head" ${m.role==='department_head'?'selected':''}>Department Head</option>
          <option value="pastor" ${m.role==='pastor'?'selected':''}>Pastor</option>
          <option value="admin" ${m.role==='admin'?'selected':''}>Admin</option>
        </select>
      </div>
      <div class="form-group"><label>Notes</label><textarea id="em-notes" rows="2">${m.notes||''}</textarea></div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="updateMember('${id}')">Save Changes</button>
    </div>`);
}

async function updateMember(id) {
  const fullName = document.getElementById('em-name')?.value?.trim();
  const errEl    = document.getElementById('em-error');
  if (!fullName) { errEl.style.display='block'; errEl.textContent='Name is required.'; return; }
  try {
    await DB.update('profiles', id, {
      fullName,
      email:      document.getElementById('em-email')?.value?.trim()  || '',
      phone:      document.getElementById('em-phone')?.value?.trim()  || '',
      department: document.getElementById('em-dept')?.value          || '',
      status:     document.getElementById('em-status')?.value        || 'active',
      role:       document.getElementById('em-role')?.value          || 'member',
      notes:      document.getElementById('em-notes')?.value?.trim() || ''
    });
    showToast('Member updated!', 'success');
    closeModal();
    loadMembers();
  } catch (err) {
    errEl.style.display = 'block';
    errEl.textContent   = err.message;
  }
}

async function deleteMember(id, name) {
  if (!confirm(`Remove ${name} from the system? This cannot be undone.`)) return;
  try {
    await DB.delete('profiles', id);
    showToast(`${name} removed.`, 'success');
    loadMembers();
  } catch (err) {
    showToast('Failed: ' + err.message, 'error');
  }
}

function exportMembers() {
  const csv = [
    'Full Name,Email,Phone,Member Number,Department,Role,Status,Join Date',
    ...membersCache.map(m => [
      m.fullName, m.email, m.phone, m.memberNumber,
      m.department, m.role, m.status, formatDate(m.joinDate||m.createdAt)
    ].map(v=>`"${v||''}"`).join(','))
  ].join('\n');
  const blob = new Blob([csv],{type:'text/csv'});
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `PSAG_Members_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  showToast('Members exported!','success');
}
