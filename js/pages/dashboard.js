// ===== DASHBOARD — Firebase =====
async function renderDashboard() {
  const content = document.getElementById('page-content');
  content.innerHTML = renderLoading('Loading dashboard...');

  try {
    const now        = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    // Parallel Firestore reads
    const [members, allTx, upcomingEvents, prayerReqs] = await Promise.all([
      DB.getAll('profiles'),
      DB.getAll('transactions', { where: [['status','==','completed']] }),
      DB.getAll('events', {
        where:   [['startsAt','>=', now.toISOString()]],
        orderBy: ['startsAt','asc'],
        limit:   5
      }),
      DB.getAll('prayerRequests', { where: [['status','==','active']] })
    ]);

    const activeMem   = members.filter(m => m.status === 'active');
    const monthTx     = allTx.filter(t => t.createdAt >= monthStart);
    const totalMonth  = monthTx.reduce((s, t) => s + (parseFloat(t.amount) || 0), 0);
    const totalAll    = allTx.reduce((s, t)  => s + (parseFloat(t.amount) || 0), 0);
    const newMembers  = members.filter(m => m.createdAt >= monthStart).length;

    // Recent 8 transactions
    const recent = [...allTx].sort((a,b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);

    const hour     = now.getHours();
    const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
    const name     = currentProfile?.fullName?.split(' ')[0] || 'Pastor';

    content.innerHTML = `
      <!-- Welcome banner -->
      <div style="background:linear-gradient(135deg,#4A1010,#6B1A1A);border-radius:14px;padding:28px 32px;margin-bottom:28px;color:white;position:relative;overflow:hidden">
        <div style="position:absolute;right:-20px;top:-20px;font-size:160px;opacity:0.05;line-height:1">✦</div>
        <p style="font-size:12px;color:rgba(255,255,255,0.55);margin-bottom:4px;text-transform:uppercase;letter-spacing:2px">Welcome Back</p>
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:700;margin-bottom:4px">${greeting}, ${name}</h2>
        <p style="color:rgba(255,255,255,0.65);font-size:14px">${formatDate(now.toISOString())} · Praise Sanctuary AG, Kwamo</p>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card" style="--stat-color:var(--maroon)">
          <div class="stat-icon">👥</div>
          <div class="stat-value">${members.length}</div>
          <div class="stat-label">Total Members</div>
          <div class="stat-change up">+${newMembers} this month</div>
        </div>
        <div class="stat-card" style="--stat-color:var(--gold)">
          <div class="stat-icon">💰</div>
          <div class="stat-value" style="font-size:22px">${formatCurrency(totalMonth)}</div>
          <div class="stat-label">This Month's Offering</div>
          <div class="stat-change" style="color:var(--gray-500)">${monthTx.length} transactions</div>
        </div>
        <div class="stat-card" style="--stat-color:var(--success)">
          <div class="stat-icon">✅</div>
          <div class="stat-value">${activeMem.length}</div>
          <div class="stat-label">Active Members</div>
          <div class="stat-change" style="color:var(--gray-500)">${members.length - activeMem.length} inactive</div>
        </div>
        <div class="stat-card" style="--stat-color:var(--info)">
          <div class="stat-icon">🙏</div>
          <div class="stat-value">${prayerReqs.length}</div>
          <div class="stat-label">Prayer Requests</div>
          <div class="stat-change" style="color:var(--gray-500)">Active requests</div>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:24px">
        <!-- Recent Offerings -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Recent Offerings</h3>
            <button class="btn-secondary btn-sm" onclick="navigateTo('offerings')">View All →</button>
          </div>
          ${recent.length === 0
            ? renderEmpty('💰','No transactions yet','Record the first offering')
            : `<div class="table-wrapper"><table>
                <thead><tr><th>Member</th><th>Type</th><th>Amount</th><th>Method</th></tr></thead>
                <tbody>
                  ${recent.map(t => `
                    <tr>
                      <td>
                        <div style="font-weight:600">${t.memberName || 'Anonymous'}</div>
                        <div style="font-size:11px;color:var(--gray-500);font-family:monospace">${timeAgo(t.createdAt)}</div>
                      </td>
                      <td><span class="badge badge-maroon" style="text-transform:capitalize">${t.type}</span></td>
                      <td><strong style="color:var(--success)">${formatCurrency(t.amount)}</strong></td>
                      <td><span class="badge badge-gray">${(t.paymentMethod||'').replace('_',' ')}</span></td>
                    </tr>`).join('')}
                </tbody>
              </table></div>`}
        </div>

        <!-- Upcoming Events -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Upcoming Events</h3>
            <button class="btn-secondary btn-sm" onclick="navigateTo('events')">View All →</button>
          </div>
          ${upcomingEvents.length === 0
            ? renderEmpty('📅','No upcoming events','Schedule an event')
            : `<div style="display:flex;flex-direction:column;gap:12px">
                ${upcomingEvents.map(e => {
                  const d = new Date(e.startsAt);
                  return `
                    <div style="display:flex;gap:14px;align-items:flex-start;padding:12px;border-radius:8px;background:var(--gray-100)">
                      <div style="text-align:center;min-width:44px;background:var(--maroon);color:white;border-radius:8px;padding:8px 4px;flex-shrink:0">
                        <div style="font-size:10px;text-transform:uppercase;opacity:0.8">${d.toLocaleDateString('en-GH',{month:'short'})}</div>
                        <div style="font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;line-height:1">${d.getDate()}</div>
                      </div>
                      <div>
                        <div style="font-weight:600;color:var(--navy)">${e.title}</div>
                        <div style="font-size:13px;color:var(--gray-500)">📍 ${e.location} · ${d.toLocaleTimeString('en-GH',{hour:'2-digit',minute:'2-digit'})}</div>
                      </div>
                    </div>`;
                }).join('')}
              </div>`}
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="card">
        <div class="card-header"><h3 class="card-title">Quick Actions</h3></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">
          <button class="btn-primary" onclick="navigateTo('offerings');setTimeout(openRecordOffering,400)">🙏 Record Offering</button>
          <button class="btn-secondary" onclick="navigateTo('members');setTimeout(openAddMember,400)">➕ Add Member</button>
          <button class="btn-secondary" onclick="navigateTo('events');setTimeout(openAddEvent,400)">📅 Add Event</button>
          <button class="btn-secondary" onclick="navigateTo('attendance')">✅ Attendance</button>
          <button class="btn-gold" onclick="navigateTo('reports')">📊 Reports</button>
          <button class="btn-secondary" onclick="navigateTo('gallery')">🖼️ Gallery</button>
        </div>
      </div>
    `;
  } catch (err) {
    content.innerHTML = `<div class="card" style="text-align:center;padding:60px">
      <div style="font-size:48px;margin-bottom:16px">⚠️</div>
      <h3 style="font-family:'Cormorant Garamond',serif;color:var(--maroon);margin-bottom:8px">Connection Issue</h3>
      <p style="color:var(--gray-500)">${err.message}</p>
      <button class="btn-primary" style="margin-top:16px" onclick="renderDashboard()">Try Again</button>
    </div>`;
    console.error(err);
  }
}
