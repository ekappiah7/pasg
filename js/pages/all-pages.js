// ===== ALL REMAINING PAGES — Firebase =====
// Departments, Events, Attendance, Gallery, Reports, Expenses, Sermons, Settings, Admin Users

// ══════════════════════════════════════════
// DEPARTMENTS
// ══════════════════════════════════════════
async function renderDepartments() {
  const content = document.getElementById('page-content');
  const [depts, members] = await Promise.all([
    DB.getAll('departments', { where:[['active','==',true]], orderBy:['name','asc'] }),
    DB.getAll('profiles',    { where:[['status','==','active']] })
  ]);
  const memberMap = {};
  members.forEach(m => { if (m.department) memberMap[m.department] = (memberMap[m.department]||0)+1; });

  content.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Departments</h1>
      <p class="page-subtitle">All 12 church ministry departments</p>
    </div>
    <div class="grid-auto">
      ${depts.map(d=>`
        <div class="card" style="cursor:pointer;border-top:4px solid ${d.color||'#6B1A1A'};transition:all 0.2s" onclick="viewDepartment('${d.id}')">
          <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px">
            <div style="width:52px;height:52px;border-radius:12px;background:${d.color||'#6B1A1A'}22;display:flex;align-items:center;justify-content:center;font-size:26px">${d.icon}</div>
            <div>
              <h3 style="font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:700;color:var(--navy)">${d.name}</h3>
              <p style="font-size:12px;color:var(--gray-500)">${d.description||''}</p>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
            <div style="text-align:center;padding:10px;background:var(--gray-100);border-radius:8px">
              <div style="font-family:'Cormorant Garamond',serif;font-size:26px;font-weight:700;color:${d.color||'#6B1A1A'}">${memberMap[d.name]||0}</div>
              <div style="font-size:11px;color:var(--gray-500)">Members</div>
            </div>
            <div style="text-align:center;padding:10px;background:var(--gray-100);border-radius:8px">
              <div style="font-size:13px;font-weight:600;color:var(--gray-700)">${d.meetingDay||'—'}</div>
              <div style="font-size:11px;color:var(--gray-500)">Meeting Day</div>
            </div>
          </div>
          <button class="btn-secondary w-full" style="justify-content:center">View Dashboard →</button>
        </div>`).join('')}
    </div>`;
}

async function viewDepartment(id) {
  const d = await DB.getDoc('departments', id);
  if (!d) return;
  const [dMembers, dEvents] = await Promise.all([
    DB.getAll('profiles', { where:[['department','==',d.name],['status','==','active']] }),
    DB.getAll('events',   { where:[['departmentName','==',d.name]], orderBy:['startsAt','asc'], limit:5 })
  ]);

  openModal(`
    <div class="modal-header"><h3 class="modal-title">${d.icon} ${d.name}</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <p style="color:var(--gray-500);margin-bottom:20px">${d.description||''}</p>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px">
        <div style="background:var(--gray-100);border-radius:8px;padding:12px">
          <div style="font-size:11px;color:var(--gray-500);margin-bottom:4px">MEETING</div>
          <div style="font-weight:600">${d.meetingDay||'—'} ${d.meetingTime||''}</div>
          <div style="font-size:13px;color:var(--gray-500)">${d.meetingLocation||'Main Hall'}</div>
        </div>
        <div style="background:var(--gray-100);border-radius:8px;padding:12px">
          <div style="font-size:11px;color:var(--gray-500);margin-bottom:4px">MEMBERS</div>
          <div style="font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:700;color:var(--maroon)">${dMembers.length}</div>
        </div>
      </div>
      ${dMembers.length ? `
        <h4 style="font-family:'Cormorant Garamond',serif;margin-bottom:12px;color:var(--maroon)">Members</h4>
        <div style="max-height:200px;overflow-y:auto;border:1px solid var(--gray-100);border-radius:8px">
          ${dMembers.map(m=>`
            <div style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid var(--gray-100)">
              <div class="user-avatar" style="width:32px;height:32px;font-size:12px;border-color:var(--gray-300)">${getInitials(m.fullName)}</div>
              <div>
                <div style="font-size:14px;font-weight:600">${m.fullName}</div>
                <div style="font-size:12px;color:var(--gray-500)">${m.phone||'—'}</div>
              </div>
            </div>`).join('')}
        </div>` : ''}
      ${dEvents.length ? `
        <h4 style="font-family:'Cormorant Garamond',serif;margin:16px 0 12px;color:var(--maroon)">Upcoming Events</h4>
        ${dEvents.map(e=>`<div style="padding:10px;border:1px solid var(--gray-100);border-radius:8px;margin-bottom:8px"><strong>${e.title}</strong> <span style="color:var(--gray-500);font-size:13px">· ${formatDate(e.startsAt)}</span></div>`).join('')}` : ''}
    </div>
    <div class="modal-footer"><button class="btn-primary" onclick="closeModal()">Close</button></div>`, { width:'620px' });
}


// ══════════════════════════════════════════
// EVENTS
// ══════════════════════════════════════════
async function renderEvents() {
  const content  = document.getElementById('page-content');
  const now      = new Date().toISOString();
  const [upcoming, past] = await Promise.all([
    DB.getAll('events', { where:[['startsAt','>=',now]], orderBy:['startsAt','asc'] }),
    DB.getAll('events', { where:[['startsAt','<', now]], orderBy:['startsAt','desc'], limit:10 })
  ]);

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Events</h1><p class="page-subtitle">Church events and activities</p></div>
        ${isDeptHead()?`<button class="btn-primary" onclick="openAddEvent()">📅 Add Event</button>`:''}
      </div>
    </div>
    <div class="card mb-3">
      <div class="card-header"><h3 class="card-title">Upcoming Events (${upcoming.length})</h3></div>
      ${upcoming.length===0 ? renderEmpty('📅','No upcoming events','Schedule your next event') :
        `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px">${upcoming.map(renderEventCard).join('')}</div>`}
    </div>
    ${past.length ? `<div class="card">
      <div class="card-header"><h3 class="card-title" style="color:var(--gray-500)">Past Events</h3></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px;opacity:0.7">${past.slice(0,6).map(renderEventCard).join('')}</div>
    </div>` : ''}`;
}

function renderEventCard(e) {
  const d = new Date(e.startsAt);
  const colors = { service:'var(--maroon)',meeting:'var(--info)',conference:'var(--gold)',outreach:'var(--success)',special:'var(--warning)',training:'var(--gray-500)' };
  return `
    <div style="border:1px solid var(--gray-100);border-radius:10px;overflow:hidden">
      <div style="background:${colors[e.type]||'var(--maroon)'};padding:14px;display:flex;justify-content:space-between;align-items:center">
        <span class="badge" style="background:rgba(255,255,255,0.2);color:white;text-transform:capitalize">${e.type}</span>
        <div style="color:rgba(255,255,255,0.9);font-size:13px">${d.toLocaleDateString('en-GH',{month:'short',day:'numeric'})}</div>
      </div>
      <div style="padding:14px">
        <h4 style="font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:700;color:var(--navy);margin-bottom:6px">${e.title}</h4>
        <p style="font-size:13px;color:var(--gray-500)">📍 ${e.location} · ${d.toLocaleTimeString('en-GH',{hour:'2-digit',minute:'2-digit'})}</p>
        ${e.departmentName?`<span class="badge badge-maroon" style="margin-top:8px">${e.departmentName}</span>`:''}
      </div>
    </div>`;
}

function openAddEvent() {
  openModal(`
    <div class="modal-header"><h3 class="modal-title">📅 New Event</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div id="ev-error" class="form-error" style="display:none"></div>
      <div class="form-group"><label>Title *</label><input type="text" id="ev-title" placeholder="Sunday Service"></div>
      <div class="form-row">
        <div class="form-group">
          <label>Type</label>
          <select id="ev-type"><option value="service">Service</option><option value="meeting">Meeting</option><option value="conference">Conference</option><option value="outreach">Outreach</option><option value="special">Special</option><option value="training">Training</option></select>
        </div>
        <div class="form-group">
          <label>Department</label>
          <select id="ev-dept">
            <option value="">Church-Wide</option>
            <option>Youth Ministry</option><option>Children's Ministry</option><option>Women's Fellowship</option><option>Men's Fellowship</option><option>Choir / Music Ministry</option><option>Evangelism Team</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Start *</label><input type="datetime-local" id="ev-start"></div>
        <div class="form-group"><label>End</label><input type="datetime-local" id="ev-end"></div>
      </div>
      <div class="form-group"><label>Location</label><input type="text" id="ev-location" value="Main Sanctuary"></div>
      <div class="form-group"><label>Description</label><textarea id="ev-desc" rows="3"></textarea></div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveEvent()">Save Event</button>
    </div>`);
}

async function saveEvent() {
  const title   = document.getElementById('ev-title')?.value?.trim();
  const starts  = document.getElementById('ev-start')?.value;
  const errEl   = document.getElementById('ev-error');
  if (!title || !starts) { errEl.style.display='block'; errEl.textContent='Title and start date required.'; return; }
  try {
    await DB.add('events', {
      title,
      type:           document.getElementById('ev-type')?.value || 'service',
      departmentName: document.getElementById('ev-dept')?.value || '',
      startsAt:       new Date(starts).toISOString(),
      endsAt:         document.getElementById('ev-end')?.value ? new Date(document.getElementById('ev-end').value).toISOString() : '',
      location:       document.getElementById('ev-location')?.value?.trim() || 'Main Sanctuary',
      description:    document.getElementById('ev-desc')?.value?.trim() || '',
      createdBy:      currentProfile?.id || '',
      isPublic:       true
    });
    showToast('Event created!','success');
    closeModal();
    renderEvents();
  } catch (err) { errEl.style.display='block'; errEl.textContent=err.message; }
}


// ══════════════════════════════════════════
// ATTENDANCE
// ══════════════════════════════════════════
async function renderAttendance() {
  const content = document.getElementById('page-content');
  const events  = await DB.getAll('events', { orderBy:['startsAt','desc'], limit:15 });

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Attendance</h1><p class="page-subtitle">Track service and event attendance</p></div>
        ${isDeptHead()?`<button class="btn-primary btn-sm" onclick="openAddEvent()">+ New Event</button>`:''}
      </div>
    </div>
    <div class="card">
      <div class="card-header"><h3 class="card-title">Select Event to Record Attendance</h3></div>
      <div style="display:flex;flex-direction:column;gap:10px">
        ${events.length===0 ? renderEmpty('✅','No events yet','Create an event first') :
          events.map(e=>`
            <div style="display:flex;align-items:center;justify-content:space-between;padding:14px;border:1px solid var(--gray-100);border-radius:8px;flex-wrap:wrap;gap:10px">
              <div>
                <div style="font-weight:600">${e.title}</div>
                <div style="font-size:13px;color:var(--gray-500)">${formatDate(e.startsAt)} · ${e.location||''}</div>
              </div>
              <button class="btn-secondary btn-sm" onclick="openAttendanceModal('${e.id}','${(e.title||'').replace(/'/g,"\\'")}')">Take Attendance →</button>
            </div>`).join('')}
      </div>
    </div>`;
}

async function openAttendanceModal(eventId, eventTitle) {
  const [all, existing] = await Promise.all([
    DB.getAll('profiles', { where:[['status','==','active']], orderBy:['fullName','asc'] }),
    DB.getAll('attendance', { where:[['eventId','==',eventId]] })
  ]);
  const presentIds = new Set(existing.map(a=>a.memberId));

  openModal(`
    <div class="modal-header">
      <h3 class="modal-title">✅ Attendance — ${eventTitle}</h3>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <p style="color:var(--gray-500);margin-bottom:16px">Tap to toggle attendance. Green = present.</p>
      <div style="max-height:420px;overflow-y:auto;display:flex;flex-direction:column;gap:6px" id="att-list">
        ${all.map(m=>`
          <div id="att-${m.id}" onclick="toggleAtt('${eventId}','${m.id}','${(m.fullName||'').replace(/'/g,"\\'")}')"
            style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:8px;cursor:pointer;transition:all 0.15s;
                   background:${presentIds.has(m.id)?'var(--success-bg)':'var(--gray-100)'};
                   border:1.5px solid ${presentIds.has(m.id)?'var(--success)':'transparent'}">
            <div class="user-avatar" style="width:32px;height:32px;font-size:12px;border-color:var(--gray-300)">${getInitials(m.fullName)}</div>
            <span style="flex:1;font-weight:500">${m.fullName}</span>
            <span style="font-size:18px">${presentIds.has(m.id)?'✅':'⬜'}</span>
          </div>`).join('')}
      </div>
    </div>
    <div class="modal-footer">
      <div id="att-count" style="flex:1;font-size:14px;color:var(--gray-500)">Present: ${presentIds.size}</div>
      <button class="btn-primary" onclick="closeModal()">Done</button>
    </div>`, { width:'560px' });
}

async function toggleAtt(eventId, memberId, memberName) {
  const el        = document.getElementById(`att-${memberId}`);
  const isPresent = el.style.background.includes('success');
  if (isPresent) {
    const existing = await DB.getAll('attendance', { where:[['eventId','==',eventId],['memberId','==',memberId]], limit:1 });
    if (existing.length) await DB.delete('attendance', existing[0].id);
    el.style.background = 'var(--gray-100)';
    el.style.border     = '1.5px solid transparent';
    el.querySelector('span:last-child').textContent = '⬜';
  } else {
    await DB.add('attendance', { eventId, memberId, memberName, recordedBy: currentProfile?.id||'', checkInMethod:'manual' });
    el.style.background = 'var(--success-bg)';
    el.style.border     = '1.5px solid var(--success)';
    el.querySelector('span:last-child').textContent = '✅';
  }
  const count = document.querySelectorAll('#att-list [style*="success-bg"]').length;
  const cEl   = document.getElementById('att-count');
  if (cEl) cEl.textContent = `Present: ${count}`;
}


// ══════════════════════════════════════════
// GALLERY
// ══════════════════════════════════════════
async function renderGallery() {
  const content = document.getElementById('page-content');
  const albums  = await DB.getAll('galleryAlbums', { orderBy:['createdAt','desc'] });

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Photo Gallery</h1><p class="page-subtitle">Church memories and events</p></div>
        ${isAdmin()?`<button class="btn-primary" onclick="openCreateAlbum()">📁 New Album</button>`:''}
      </div>
    </div>
    <div class="grid-auto">
      ${albums.length===0 ? `<div class="card" style="grid-column:1/-1">${renderEmpty('🖼️','No albums yet','Create the first photo album')}</div>` :
        albums.map(a=>`
          <div class="card" style="cursor:pointer;padding:0;overflow:hidden" onclick="viewAlbum('${a.id}')">
            <div style="height:180px;background:linear-gradient(135deg,var(--navy),var(--maroon));display:flex;align-items:center;justify-content:center;font-size:60px;position:relative">
              ${a.coverImage?`<img src="${a.coverImage}" style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0">`:' 📷'}
              ${!a.isPublic?`<span class="badge badge-warning" style="position:absolute;top:12px;right:12px">🔒 Private</span>`:''}
            </div>
            <div style="padding:16px">
              <h3 style="font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:700;color:var(--navy);margin-bottom:8px">${a.title}</h3>
              <div style="display:flex;align-items:center;justify-content:space-between">
                <span class="badge badge-maroon">${a.category}</span>
                <span style="font-size:13px;color:var(--gray-500)">${formatDate(a.eventDate||a.createdAt)}</span>
              </div>
            </div>
          </div>`).join('')}
    </div>`;
}

function openCreateAlbum() {
  openModal(`
    <div class="modal-header"><h3 class="modal-title">📁 New Album</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div id="alb-error" class="form-error" style="display:none"></div>
      <div class="form-group"><label>Album Title *</label><input type="text" id="alb-title" placeholder="Sunday Service — Feb 2025"></div>
      <div class="form-row">
        <div class="form-group">
          <label>Category</label>
          <select id="alb-cat"><option>Sunday Service</option><option>Special Events</option><option>Conferences</option><option>Outreach</option><option>Youth</option><option>Children</option><option>Choir</option><option>Department</option></select>
        </div>
        <div class="form-group"><label>Event Date</label><input type="date" id="alb-date"></div>
      </div>
      <div class="form-group"><label>Description</label><textarea id="alb-desc" rows="2"></textarea></div>
      <div class="form-group">
        <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
          <input type="checkbox" id="alb-public" checked style="width:16px;height:16px;accent-color:var(--maroon)">
          Make album public (no login needed)
        </label>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveAlbum()">Create Album</button>
    </div>`);
}

async function saveAlbum() {
  const title = document.getElementById('alb-title')?.value?.trim();
  const errEl = document.getElementById('alb-error');
  if (!title) { errEl.style.display='block'; errEl.textContent='Title required.'; return; }
  try {
    await DB.add('galleryAlbums', {
      title,
      category:    document.getElementById('alb-cat')?.value   || 'Sunday Service',
      eventDate:   document.getElementById('alb-date')?.value  || '',
      description: document.getElementById('alb-desc')?.value?.trim() || '',
      isPublic:    document.getElementById('alb-public')?.checked ?? true,
      coverImage:  '',
      createdBy:   currentProfile?.id || ''
    });
    showToast('Album created!','success');
    closeModal();
    renderGallery();
  } catch (err) { errEl.style.display='block'; errEl.textContent=err.message; }
}

async function viewAlbum(albumId) {
  const [album, photos] = await Promise.all([
    DB.getDoc('galleryAlbums', albumId),
    DB.getAll('galleryPhotos', { where:[['albumId','==',albumId]], orderBy:['createdAt','asc'] })
  ]);
  if (!album) return;

  openModal(`
    <div class="modal-header">
      <h3 class="modal-title">📷 ${album.title}</h3>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
        <span class="badge badge-maroon">${album.category}</span>
        <span class="badge badge-${album.isPublic?'success':'warning'}">${album.isPublic?'🌍 Public':'🔒 Private'}</span>
        <span style="font-size:13px;color:var(--gray-500)">${formatDate(album.eventDate||album.createdAt)}</span>
      </div>
      ${isAdmin()?`
        <div style="margin-bottom:16px">
          <label class="btn-secondary" style="cursor:pointer;display:inline-flex;align-items:center;gap:8px">
            📤 Upload Photos
            <input type="file" multiple accept="image/*" style="display:none" onchange="uploadPhotosToFirebase(event,'${albumId}')">
          </label>
        </div>`:''} 
      <div id="album-photos" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">
        ${photos.length===0
          ? `<p style="grid-column:span 3;text-align:center;padding:40px;color:var(--gray-500)">No photos yet.</p>`
          : photos.map(p=>`
              <div style="aspect-ratio:1;border-radius:6px;overflow:hidden;cursor:pointer" onclick="openLightboxSimple('${p.url}','${(p.caption||'').replace(/'/g,"\\'")}')">
                <img src="${p.url}" style="width:100%;height:100%;object-fit:cover" loading="lazy">
              </div>`).join('')}
      </div>
    </div>
    <div class="modal-footer"><button class="btn-primary" onclick="closeModal()">Close</button></div>`, { width:'660px' });
}

async function uploadPhotosToFirebase(event, albumId) {
  const files = event.target.files;
  if (!files.length) return;
  showToast(`Uploading ${files.length} photo(s)…`, 'info');

  for (const file of files) {
    try {
      const path = `gallery/${albumId}/${Date.now()}_${Math.random().toString(36).substr(2,8)}.${file.name.split('.').pop()}`;
      const url  = await DB.uploadFile(path, file);

      await DB.add('galleryPhotos', {
        albumId,
        url,
        fileName:   file.name,
        fileSize:   file.size,
        caption:    '',
        uploadedBy: currentProfile?.id || ''
      });
    } catch (err) {
      showToast('Upload failed: '+err.message, 'error');
    }
  }
  showToast('Photos uploaded!','success');
  viewAlbum(albumId);
}

function openLightboxSimple(url, caption) {
  openModal(`
    <div style="padding:8px;text-align:center">
      <img src="${url}" style="max-width:100%;max-height:75vh;border-radius:8px;object-fit:contain">
      ${caption?`<p style="color:var(--gray-500);font-style:italic;margin-top:10px">${caption}</p>`:''}
    </div>`, { width:'800px' });
}


// ══════════════════════════════════════════
// REPORTS
// ══════════════════════════════════════════
async function renderReports() {
  const content    = document.getElementById('page-content');
  const now        = new Date();
  const yearStart  = new Date(now.getFullYear(), 0, 1).toISOString();

  const [txs, exps] = await Promise.all([
    DB.getAll('transactions', { where:[['status','==','completed'],['createdAt','>=',yearStart]] }),
    DB.getAll('expenses',     { where:[['createdAt','>=',yearStart]] })
  ]);

  const totalIncome   = txs.reduce((s,t)=>s+(parseFloat(t.amount)||0), 0);
  const totalExpenses = exps.reduce((s,e)=>s+(parseFloat(e.amount)||0), 0);

  const months = Array.from({length:12}, (_,i) => ({
    name:     new Date(now.getFullYear(),i,1).toLocaleString('en-GH',{month:'short'}),
    income:   txs.filter(t=>new Date(t.createdAt).getMonth()===i).reduce((s,t)=>s+(parseFloat(t.amount)||0),0),
    expenses: exps.filter(e=>new Date(e.createdAt).getMonth()===i).reduce((s,e)=>s+(parseFloat(e.amount)||0),0)
  }));

  const byType   = {};
  txs.forEach(t=>{ byType[t.type]=(byType[t.type]||0)+(parseFloat(t.amount)||0); });
  const byMethod = {};
  txs.forEach(t=>{ byMethod[t.paymentMethod]=(byMethod[t.paymentMethod]||0)+(parseFloat(t.amount)||0); });

  const maxBar = Math.max(...months.map(m=>Math.max(m.income,m.expenses)),1);

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Financial Reports</h1><p class="page-subtitle">${now.getFullYear()} · Praise Sanctuary AG</p></div>
        <div style="display:flex;gap:10px">
          <button class="btn-secondary" onclick="exportAnnualReport()">⬇ Export CSV</button>
          <button class="btn-primary" onclick="window.print()">🖨️ Print</button>
        </div>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card" style="--stat-color:var(--success)"><div class="stat-icon">💚</div><div class="stat-value">${formatCurrency(totalIncome)}</div><div class="stat-label">Total Income ${now.getFullYear()}</div><div class="stat-change" style="color:var(--gray-500)">${txs.length} transactions</div></div>
      <div class="stat-card" style="--stat-color:var(--danger)"><div class="stat-icon">❤️</div><div class="stat-value">${formatCurrency(totalExpenses)}</div><div class="stat-label">Total Expenses</div><div class="stat-change" style="color:var(--gray-500)">${exps.length} items</div></div>
      <div class="stat-card" style="--stat-color:${totalIncome-totalExpenses>=0?'var(--success)':'var(--danger)'}"><div class="stat-icon">📊</div><div class="stat-value">${formatCurrency(Math.abs(totalIncome-totalExpenses))}</div><div class="stat-label">Net Balance</div><div class="stat-change ${totalIncome-totalExpenses>=0?'up':'down'}">${totalIncome-totalExpenses>=0?'Surplus':'Deficit'}</div></div>
      <div class="stat-card" style="--stat-color:var(--gold)"><div class="stat-icon">📈</div><div class="stat-value">${formatCurrency(totalIncome/Math.max(now.getMonth()+1,1))}</div><div class="stat-label">Monthly Average</div></div>
    </div>

    <!-- Bar Chart -->
    <div class="card mb-3">
      <div class="card-header">
        <h3 class="card-title">Monthly Income vs Expenses — ${now.getFullYear()}</h3>
        <div style="display:flex;gap:16px;font-size:13px">
          <span style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:12px;border-radius:2px;background:var(--maroon);display:inline-block"></span>Income</span>
          <span style="display:flex;align-items:center;gap:6px"><span style="width:12px;height:12px;border-radius:2px;background:var(--danger);display:inline-block"></span>Expenses</span>
        </div>
      </div>
      <div style="display:flex;align-items:flex-end;gap:6px;height:180px">
        ${months.map(m=>`
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%">
            <div style="flex:1;display:flex;align-items:flex-end;gap:2px;width:100%">
              <div style="flex:1;background:var(--maroon);border-radius:4px 4px 0 0;height:${(m.income/maxBar*100)}%;min-height:${m.income>0?'3px':'0'}" title="${formatCurrency(m.income)}"></div>
              <div style="flex:1;background:var(--danger);border-radius:4px 4px 0 0;height:${(m.expenses/maxBar*100)}%;min-height:${m.expenses>0?'3px':'0'};opacity:0.7" title="${formatCurrency(m.expenses)}"></div>
            </div>
            <div style="font-size:10px;color:var(--gray-500);font-family:monospace">${m.name}</div>
          </div>`).join('')}
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 class="card-title mb-2">By Offering Type</h3>
        ${Object.entries(byType).map(([type,amt])=>`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--gray-100)">
            <span class="badge badge-maroon" style="text-transform:capitalize">${type}</span>
            <div style="text-align:right">
              <div style="font-weight:700;color:var(--success)">${formatCurrency(amt)}</div>
              <div style="font-size:11px;color:var(--gray-500)">${((amt/totalIncome)*100).toFixed(1)}%</div>
            </div>
          </div>`).join('')}
      </div>
      <div class="card">
        <h3 class="card-title mb-2">By Payment Method</h3>
        ${Object.entries(byMethod).map(([method,amt])=>`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--gray-100)">
            <span>${method==='momo'?'📱 MTN MoMo':method==='cash'?'💵 Cash':method==='bank_transfer'?'🏦 Bank':'💳 '+method}</span>
            <div style="text-align:right">
              <div style="font-weight:700;color:var(--success)">${formatCurrency(amt)}</div>
              <div style="font-size:11px;color:var(--gray-500)">${((amt/totalIncome)*100).toFixed(1)}%</div>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

async function exportAnnualReport() {
  const yearStart = new Date(new Date().getFullYear(),0,1).toISOString();
  const txs = await DB.getAll('transactions', { where:[['createdAt','>=',yearStart]], orderBy:['createdAt','desc'] });
  const csv = ['Receipt,Member,Type,Amount (GHS),Method,Date',
    ...txs.map(t=>[t.receiptNumber,t.memberName,t.type,t.amount,t.paymentMethod,formatDate(t.createdAt)].map(v=>`"${v||''}"`).join(','))
  ].join('\n');
  const a = Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([csv],{type:'text/csv'})),download:`PSAG_Annual_${new Date().getFullYear()}.csv`});
  a.click();
  showToast('Exported!','success');
}


// ══════════════════════════════════════════
// EXPENSES
// ══════════════════════════════════════════
async function renderExpenses() {
  const content  = document.getElementById('page-content');
  const expenses = await DB.getAll('expenses', { orderBy:['createdAt','desc'] });
  const total    = expenses.reduce((s,e)=>s+(parseFloat(e.amount)||0),0);

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Expenses</h1><p class="page-subtitle">Track church expenditures</p></div>
        ${isDeptHead()?`<button class="btn-primary" onclick="openAddExpense()">➕ Record Expense</button>`:''}
      </div>
    </div>
    <div class="stats-grid">
      <div class="stat-card" style="--stat-color:var(--danger)"><div class="stat-icon">💸</div><div class="stat-value">${formatCurrency(total)}</div><div class="stat-label">Total Expenses</div><div class="stat-change" style="color:var(--gray-500)">${expenses.length} records</div></div>
    </div>
    <div class="card" style="padding:0">
      <div class="table-wrapper">
        <table>
          <thead><tr><th>Title</th><th>Category</th><th>Amount</th><th>Department</th><th>Vendor</th><th>Date</th><th>Status</th>${isDeptHead()?'<th></th>':''}</tr></thead>
          <tbody>
            ${expenses.length===0?`<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--gray-500)">No expenses yet</td></tr>`:
              expenses.map(e=>`<tr>
                <td><div style="font-weight:600">${e.title}</div>${e.description?`<div style="font-size:12px;color:var(--gray-500)">${e.description}</div>`:''}</td>
                <td><span class="badge badge-maroon" style="text-transform:capitalize">${e.category}</span></td>
                <td><strong style="color:var(--danger)">${formatCurrency(e.amount)}</strong></td>
                <td style="font-size:13px">${e.departmentName||'—'}</td>
                <td style="font-size:13px;color:var(--gray-500)">${e.vendor||'—'}</td>
                <td style="font-size:13px;color:var(--gray-500)">${formatDate(e.expenseDate||e.createdAt)}</td>
                <td><span class="badge badge-${e.status==='approved'?'success':e.status==='pending'?'warning':'danger'}">${e.status||'approved'}</span></td>
                ${isDeptHead()?`<td><button class="btn-icon" onclick="deleteExpense('${e.id}')" style="color:var(--danger)">🗑</button></td>`:''}
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function openAddExpense() {
  openModal(`
    <div class="modal-header"><h3 class="modal-title">💸 Record Expense</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div id="exp-error" class="form-error" style="display:none"></div>
      <div class="form-group"><label>Title *</label><input type="text" id="exp-title" placeholder="Electricity bill"></div>
      <div class="form-row">
        <div class="form-group"><label>Category *</label><select id="exp-cat"><option value="utilities">Utilities</option><option value="maintenance">Maintenance</option><option value="supplies">Supplies</option><option value="salaries">Salaries</option><option value="events">Events</option><option value="outreach">Outreach</option><option value="equipment">Equipment</option><option value="other">Other</option></select></div>
        <div class="form-group"><label>Amount (GH₵) *</label><input type="number" id="exp-amount" placeholder="0.00" step="0.01" min="0"></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Department</label><select id="exp-dept"><option value="">General</option><option>Youth Ministry</option><option>Choir / Music Ministry</option><option>Media / Technical Team</option><option>Facility Management</option></select></div>
        <div class="form-group"><label>Vendor</label><input type="text" id="exp-vendor" placeholder="Company name"></div>
      </div>
      <div class="form-group"><label>Date</label><input type="date" id="exp-date" value="${new Date().toISOString().split('T')[0]}"></div>
      <div class="form-group"><label>Description</label><textarea id="exp-desc" rows="2"></textarea></div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveExpense()">Save Expense</button>
    </div>`);
}

async function saveExpense() {
  const title  = document.getElementById('exp-title')?.value?.trim();
  const amount = parseFloat(document.getElementById('exp-amount')?.value);
  const errEl  = document.getElementById('exp-error');
  if (!title || !amount || amount<=0) { errEl.style.display='block'; errEl.textContent='Title and amount required.'; return; }
  try {
    await DB.add('expenses', {
      title, amount,
      category:       document.getElementById('exp-cat')?.value    || 'other',
      departmentName: document.getElementById('exp-dept')?.value   || '',
      vendor:         document.getElementById('exp-vendor')?.value?.trim() || '',
      expenseDate:    document.getElementById('exp-date')?.value   || '',
      description:    document.getElementById('exp-desc')?.value?.trim()   || '',
      status:         isAdmin()?'approved':'pending',
      submittedBy:    currentProfile?.id || ''
    });
    showToast('Expense recorded!','success');
    closeModal();
    renderExpenses();
  } catch (err) { errEl.style.display='block'; errEl.textContent=err.message; }
}

async function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  await DB.delete('expenses', id);
  showToast('Deleted.','success');
  renderExpenses();
}


// ══════════════════════════════════════════
// SERMONS
// ══════════════════════════════════════════
async function renderSermons() {
  const content = document.getElementById('page-content');
  const sermons = await DB.getAll('sermons', { orderBy:['serviceDate','desc'] });

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">Sermons</h1><p class="page-subtitle">Service messages and resources</p></div>
        ${isDeptHead()?`<button class="btn-primary" onclick="openAddSermon()">📖 Add Sermon</button>`:''}
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:16px">
      ${sermons.length===0?`<div class="card">${renderEmpty('📖','No sermons yet','Add the first sermon record')}</div>`:
        sermons.map(s=>`
          <div class="card" style="display:flex;align-items:flex-start;gap:20px">
            <div style="min-width:60px;text-align:center;background:var(--maroon);color:white;border-radius:10px;padding:10px 6px;flex-shrink:0">
              <div style="font-size:10px;text-transform:uppercase;opacity:0.7">${new Date(s.serviceDate).toLocaleString('en-GH',{month:'short'})}</div>
              <div style="font-family:'Cormorant Garamond',serif;font-size:24px;font-weight:700">${new Date(s.serviceDate).getDate()}</div>
            </div>
            <div style="flex:1">
              <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:8px">
                <div>
                  <h3 style="font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:700;color:var(--navy)">${s.title}</h3>
                  <p style="font-size:14px;color:var(--gray-500)">Speaker: <strong>${s.speaker}</strong> · ${s.serviceType||'Sunday Service'}</p>
                </div>
                ${s.series?`<span class="badge badge-gold">${s.series}</span>`:''}
              </div>
              ${s.scripture?`<p style="margin-top:8px;font-size:14px;color:var(--maroon);font-style:italic">📖 ${s.scripture}</p>`:''}
              ${s.notes?`<p style="margin-top:6px;font-size:14px;color:var(--gray-600)">${s.notes.substring(0,200)}${s.notes.length>200?'...':''}</p>`:''}
              <div style="margin-top:10px;display:flex;gap:8px">
                ${s.audioUrl?`<a href="${s.audioUrl}" target="_blank" class="btn-secondary btn-sm">🎵 Audio</a>`:''}
                ${s.videoUrl?`<a href="${s.videoUrl}" target="_blank" class="btn-secondary btn-sm">🎬 Video</a>`:''}
              </div>
            </div>
          </div>`).join('')}
    </div>`;
}

function openAddSermon() {
  openModal(`
    <div class="modal-header"><h3 class="modal-title">📖 Add Sermon</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div id="serm-error" class="form-error" style="display:none"></div>
      <div class="form-group"><label>Title *</label><input type="text" id="serm-title" placeholder="The Power of Faith"></div>
      <div class="form-row">
        <div class="form-group"><label>Speaker *</label><input type="text" id="serm-speaker" placeholder="Pastor Name"></div>
        <div class="form-group"><label>Service Type</label><select id="serm-type"><option>Sunday Service</option><option>Wednesday Bible Study</option><option>Friday Prayer</option><option>Conference</option><option>Special Service</option></select></div>
      </div>
      <div class="form-row">
        <div class="form-group"><label>Scripture</label><input type="text" id="serm-scripture" placeholder="John 3:16"></div>
        <div class="form-group"><label>Series</label><input type="text" id="serm-series" placeholder="Faith Foundations"></div>
      </div>
      <div class="form-group"><label>Service Date</label><input type="date" id="serm-date" value="${new Date().toISOString().split('T')[0]}"></div>
      <div class="form-group"><label>Notes / Summary</label><textarea id="serm-notes" rows="4"></textarea></div>
      <div class="form-row">
        <div class="form-group"><label>Audio URL</label><input type="url" id="serm-audio" placeholder="https://…"></div>
        <div class="form-group"><label>Video URL</label><input type="url" id="serm-video" placeholder="https://youtube.com/…"></div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="saveSermon()">Save Sermon</button>
    </div>`);
}

async function saveSermon() {
  const title   = document.getElementById('serm-title')?.value?.trim();
  const speaker = document.getElementById('serm-speaker')?.value?.trim();
  const errEl   = document.getElementById('serm-error');
  if (!title || !speaker) { errEl.style.display='block'; errEl.textContent='Title and speaker required.'; return; }
  try {
    await DB.add('sermons', {
      title, speaker,
      serviceType: document.getElementById('serm-type')?.value  || 'Sunday Service',
      scripture:   document.getElementById('serm-scripture')?.value?.trim() || '',
      series:      document.getElementById('serm-series')?.value?.trim()    || '',
      serviceDate: document.getElementById('serm-date')?.value  || '',
      notes:       document.getElementById('serm-notes')?.value?.trim()     || '',
      audioUrl:    document.getElementById('serm-audio')?.value?.trim()     || '',
      videoUrl:    document.getElementById('serm-video')?.value?.trim()     || '',
      createdBy:   currentProfile?.id || ''
    });
    showToast('Sermon saved!','success');
    closeModal();
    renderSermons();
  } catch (err) { errEl.style.display='block'; errEl.textContent=err.message; }
}


// ══════════════════════════════════════════
// ADMIN USERS
// ══════════════════════════════════════════
async function renderAdminUsers() {
  if (!isAdmin()) { document.getElementById('page-content').innerHTML = renderEmpty('🔒','Access Denied','Admins only'); return; }
  const content = document.getElementById('page-content');
  const users   = await DB.getAll('profiles', { orderBy:['createdAt','desc'] });

  content.innerHTML = `
    <div class="page-header">
      <div class="page-header-row">
        <div><h1 class="page-title">User Management</h1><p class="page-subtitle">All system users and roles</p></div>
        <button class="btn-primary" onclick="openAddMember()">➕ Add User</button>
      </div>
    </div>
    <div class="card" style="padding:0">
      <div class="table-wrapper">
        <table>
          <thead><tr><th>User</th><th>Email</th><th>Role</th><th>Department</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            ${users.map(u=>`
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px">
                    <div class="user-avatar" style="width:34px;height:34px;font-size:13px;border-color:var(--gray-300)">${getInitials(u.fullName)}</div>
                    <div style="font-weight:600">${u.fullName}<br><span class="font-mono" style="font-size:11px;color:var(--gray-500);font-weight:400">${u.memberNumber||''}</span></div>
                  </div>
                </td>
                <td style="font-size:13px;color:var(--gray-600)">${u.email||'—'}</td>
                <td><span class="badge ${u.role==='admin'?'badge-danger':u.role==='pastor'?'badge-gold':u.role==='department_head'?'badge-info':'badge-gray'}">${(u.role||'member').replace('_',' ')}</span></td>
                <td style="font-size:13px">${u.department||'—'}</td>
                <td><span class="badge badge-${u.status==='active'?'success':'gray'}">${u.status||'active'}</span></td>
                <td style="font-size:12px;color:var(--gray-500)">${formatDate(u.createdAt)}</td>
                <td>
                  <div style="display:flex;gap:4px">
                    <button class="btn-icon" onclick="editMember('${u.id}')" title="Edit">✏️</button>
                    <button class="btn-icon" onclick="openChangeRole('${u.id}','${(u.fullName||'').replace(/'/g,"\\'")}','${u.role||'member'}')" title="Role">🔑</button>
                  </div>
                </td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function openChangeRole(userId, userName, currentRole) {
  openModal(`
    <div class="modal-header"><h3 class="modal-title">🔑 Change Role — ${userName}</h3><button class="modal-close" onclick="closeModal()">✕</button></div>
    <div class="modal-body">
      <div class="form-group">
        <label>Select Role</label>
        <select id="new-role" style="width:100%;padding:12px;border:1.5px solid var(--gray-300);border-radius:8px;font-size:14px">
          <option value="member" ${currentRole==='member'?'selected':''}>Member — Basic access</option>
          <option value="department_head" ${currentRole==='department_head'?'selected':''}>Department Head</option>
          <option value="pastor" ${currentRole==='pastor'?'selected':''}>Pastor — Full access</option>
          <option value="admin" ${currentRole==='admin'?'selected':''}>Admin — System admin</option>
        </select>
      </div>
      <p style="font-size:13px;color:var(--warning);background:var(--warning-bg);padding:10px;border-radius:6px">⚠️ Role changes take effect on next login.</p>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-primary" onclick="applyRole('${userId}')">Update Role</button>
    </div>`);
}

async function applyRole(userId) {
  const role = document.getElementById('new-role')?.value;
  if (!role) return;
  await DB.update('profiles', userId, { role });
  showToast('Role updated!','success');
  closeModal();
  renderAdminUsers();
}


// ══════════════════════════════════════════
// PAYMENTS (alias to offerings)
// ══════════════════════════════════════════
function renderPayments() { renderOfferings(); }


// ══════════════════════════════════════════
// SETTINGS
// ══════════════════════════════════════════
async function renderSettings() {
  const content = document.getElementById('page-content');
  const p       = currentProfile;

  content.innerHTML = `
    <div class="page-header"><h1 class="page-title">Settings</h1><p class="page-subtitle">Your profile and preferences</p></div>
    <div class="grid-2">
      <div class="card">
        <h3 class="card-title mb-2">My Profile</h3>
        <div style="text-align:center;margin-bottom:20px">
          <div class="user-avatar" style="width:80px;height:80px;font-size:32px;margin:0 auto 12px">${getInitials(p?.fullName)}</div>
          <h3 style="font-family:'Cormorant Garamond',serif;font-size:22px;color:var(--maroon)">${p?.fullName||''}</h3>
          <p style="color:var(--gray-500)">${p?.email||''}</p>
          <span class="badge badge-gold">${(p?.role||'member').replace('_',' ')}</span>
        </div>
        <div class="form-group"><label>Full Name</label><input type="text" id="set-name" value="${p?.fullName||''}"></div>
        <div class="form-group"><label>Phone</label><input type="tel" id="set-phone" value="${p?.phone||''}"></div>
        <div class="form-group"><label>Address</label><textarea id="set-addr" rows="2">${p?.address||''}</textarea></div>
        <button class="btn-primary w-full" style="justify-content:center;margin-top:8px" onclick="saveSettings()">Save Profile</button>
      </div>
      <div>
        <div class="card mb-2">
          <h3 class="card-title mb-2">Church Info</h3>
          ${[['Church',CHURCH_CONFIG.shortName],['Location',CHURCH_CONFIG.location],['MTN MoMo',CHURCH_CONFIG.momo.number]]
            .map(([l,v])=>`<div style="display:flex;justify-content:space-between;padding:10px;background:var(--gray-100);border-radius:8px;margin-bottom:8px"><span style="font-size:13px;color:var(--gray-500)">${l}</span><span style="font-weight:600;font-size:14px;text-align:right;max-width:60%">${v}</span></div>`).join('')}
        </div>
        <div class="card">
          <h3 class="card-title mb-2">Change Password</h3>
          <div class="form-group"><label>New Password</label><input type="password" id="new-pass" placeholder="Min. 8 characters"></div>
          <div class="form-group"><label>Confirm Password</label><input type="password" id="confirm-pass" placeholder="Repeat"></div>
          <button class="btn-secondary w-full" style="justify-content:center" onclick="changePassword()">Update Password</button>
        </div>
      </div>
    </div>`;
}

async function saveSettings() {
  const name = document.getElementById('set-name')?.value?.trim();
  if (!name) { showToast('Name cannot be empty','error'); return; }
  await DB.update('profiles', currentProfile.id, {
    fullName: name,
    phone:    document.getElementById('set-phone')?.value?.trim() || '',
    address:  document.getElementById('set-addr')?.value?.trim()  || ''
  });
  currentProfile.fullName = name;
  document.getElementById('sidebar-name').textContent        = name;
  document.getElementById('header-username').textContent     = name.split(' ')[0];
  document.getElementById('user-avatar-sidebar').textContent = getInitials(name);
  document.getElementById('user-avatar-header').textContent  = getInitials(name);
  showToast('Profile updated!','success');
}

async function changePassword() {
  const np = document.getElementById('new-pass')?.value;
  const cp = document.getElementById('confirm-pass')?.value;
  if (!np || np.length < 8) { showToast('Password must be at least 8 characters','error'); return; }
  if (np !== cp)            { showToast('Passwords do not match','error'); return; }
  try {
    await Auth.updatePassword(np);
    showToast('Password changed!','success');
    document.getElementById('new-pass').value     = '';
    document.getElementById('confirm-pass').value = '';
  } catch (err) { showToast('Failed: '+err.message,'error'); }
}
