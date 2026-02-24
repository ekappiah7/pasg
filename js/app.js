// ===== APP MODULE =====

// ===== TOAST NOTIFICATIONS =====
function showToast(message, type = 'info', duration = 4000) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || '•'}</span> ${message}`;
  
  container.appendChild(toast);
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = '0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// ===== MODAL =====
function openModal(html, options = {}) {
  const overlay = document.getElementById('modal-overlay');
  const container = document.getElementById('modal-container');
  if (!overlay || !container) return;
  
  container.innerHTML = html;
  overlay.style.display = 'block';
  container.style.display = 'block';
  
  if (options.width) container.style.maxWidth = options.width;
  else container.style.maxWidth = '560px';
  
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  const container = document.getElementById('modal-container');
  if (overlay) overlay.style.display = 'none';
  if (container) container.style.display = 'none';
  document.body.style.overflow = '';
}

// ===== NAVIGATION =====
const PAGE_TITLES = {
  dashboard: 'Dashboard',
  members: 'Members',
  attendance: 'Attendance',
  events: 'Events',
  offerings: 'Offerings & Tithes',
  payments: 'Payments',
  expenses: 'Expenses',
  reports: 'Financial Reports',
  departments: 'Departments',
  gallery: 'Photo Gallery',
  sermons: 'Sermons',
  'admin-users': 'User Management',
  settings: 'Settings',
  profile: 'My Profile'
};

function navigateTo(page) {
  const content = document.getElementById('page-content');
  const breadcrumb = document.getElementById('breadcrumb');
  
  if (!content) return;
  
  // Update breadcrumb
  if (breadcrumb) breadcrumb.textContent = PAGE_TITLES[page] || page;
  
  // Update active nav
  document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
  
  // Render page
  content.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">⏳</div>
      <h3>Loading...</h3>
    </div>
  `;
  
  closeModal();
  
  switch (page) {
    case 'dashboard': renderDashboard(); break;
    case 'members': renderMembers(); break;
    case 'attendance': renderAttendance(); break;
    case 'events': renderEvents(); break;
    case 'offerings': renderOfferings(); break;
    case 'payments': renderPayments(); break;
    case 'expenses': renderExpenses(); break;
    case 'reports': renderReports(); break;
    case 'departments': renderDepartments(); break;
    case 'gallery': renderGallery(); break;
    case 'sermons': renderSermons(); break;
    case 'admin-users': renderAdminUsers(); break;
    case 'settings': renderSettings(); break;
    default: renderDashboard();
  }
}

// ===== SIDEBAR TOGGLE =====
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  if (!sidebar) return;
  
  sidebar.classList.toggle('open');
  if (overlay) overlay.classList.toggle('show');
}

// ===== HELPER: Render loading =====
function renderLoading(msg = 'Loading...') {
  return `
    <div style="text-align:center;padding:60px 24px">
      <div class="spinner spinner-dark" style="width:32px;height:32px;margin:0 auto 16px"></div>
      <p style="color:var(--gray-500)">${msg}</p>
    </div>
  `;
}

// ===== HELPER: Render empty state =====
function renderEmpty(icon, title, desc, btnHtml = '') {
  return `
    <div class="empty-state">
      <div class="empty-icon">${icon}</div>
      <h3>${title}</h3>
      <p>${desc}</p>
      ${btnHtml}
    </div>
  `;
}

// ===== CONFIRM DIALOG =====
function confirmAction(message, onConfirm) {
  openModal(`
    <div class="modal-header">
      <h3 class="modal-title">⚠️ Confirm Action</h3>
      <button class="modal-close" onclick="closeModal()">✕</button>
    </div>
    <div class="modal-body">
      <p style="font-size:16px;color:var(--gray-700)">${message}</p>
    </div>
    <div class="modal-footer">
      <button class="btn-secondary" onclick="closeModal()">Cancel</button>
      <button class="btn-danger" onclick="closeModal();(${onConfirm.toString()})()">Confirm</button>
    </div>
  `);
}

// ===== PRINT RECEIPT =====
function printReceipt(transaction) {
  const w = window.open('', '_blank');
  const date = formatDate(transaction.created_at || transaction.service_date);
  const amount = formatCurrency(transaction.amount);
  
  w.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt - ${transaction.receipt_number}</title>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;700&family=DM+Sans:wght@400;600&display=swap" rel="stylesheet">
      <style>
        * { margin:0;padding:0;box-sizing:border-box; }
        body { font-family:'DM Sans',sans-serif; padding:40px; max-width:500px; margin:0 auto; }
        .header { text-align:center; border-bottom:3px double #6B1A1A; padding-bottom:20px; margin-bottom:24px; }
        .cross { font-size:32px; color:#C9872A; }
        h1 { font-family:'Cormorant Garamond',serif; font-size:22px; color:#6B1A1A; margin:8px 0 4px; }
        .address { font-size:12px; color:#6B7280; line-height:1.6; }
        .receipt-title { text-align:center; font-size:18px; color:#6B1A1A; font-weight:700; margin:16px 0; letter-spacing:1px; text-transform:uppercase; }
        .receipt-num { text-align:center; font-family:monospace; color:#6B7280; font-size:12px; margin-bottom:24px; }
        .row { display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #F3F4F6; font-size:14px; }
        .label { color:#6B7280; }
        .value { font-weight:600; color:#1A1A2E; }
        .amount-row { margin-top:16px; padding:16px; background:#FDF3E3; border-radius:8px; border:2px solid #C9872A; text-align:center; }
        .amount-row .amount { font-family:'Cormorant Garamond',serif; font-size:36px; font-weight:700; color:#6B1A1A; }
        .footer { text-align:center; margin-top:32px; padding-top:20px; border-top:1px solid #E5E7EB; font-size:12px; color:#9CA3AF; line-height:2; }
        .thank-you { font-family:'Cormorant Garamond',serif; font-size:18px; color:#6B1A1A; }
        @media print { body { padding:20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="cross">✦</div>
        <h1>${CHURCH_CONFIG.shortName}</h1>
        <p class="address">${CHURCH_CONFIG.location}</p>
        <p class="address">MTN MoMo: ${CHURCH_CONFIG.momo.number} | ${CHURCH_CONFIG.momo.name}</p>
      </div>
      
      <div class="receipt-title">Official Receipt</div>
      <div class="receipt-num">${transaction.receipt_number || 'N/A'}</div>
      
      <div class="row">
        <span class="label">Received From</span>
        <span class="value">${transaction.member_name || 'Anonymous'}</span>
      </div>
      <div class="row">
        <span class="label">Type</span>
        <span class="value" style="text-transform:capitalize">${transaction.type || '—'}</span>
      </div>
      <div class="row">
        <span class="label">Payment Method</span>
        <span class="value">${transaction.payment_method?.replace('_',' ')?.toUpperCase() || '—'}</span>
      </div>
      ${transaction.momo_number ? `<div class="row"><span class="label">MoMo Number</span><span class="value">${transaction.momo_number}</span></div>` : ''}
      ${transaction.bank_name ? `<div class="row"><span class="label">Bank</span><span class="value">${transaction.bank_name}</span></div>` : ''}
      <div class="row">
        <span class="label">Date</span>
        <span class="value">${date}</span>
      </div>
      ${transaction.reference ? `<div class="row"><span class="label">Reference</span><span class="value font-mono" style="font-family:monospace">${transaction.reference}</span></div>` : ''}
      
      <div class="amount-row">
        <div style="font-size:12px;color:#6B7280;margin-bottom:4px;text-transform:uppercase;letter-spacing:1px">Amount Received</div>
        <div class="amount">${amount}</div>
      </div>
      
      <div class="footer">
        <div class="thank-you">"God loves a cheerful giver" — 2 Corinthians 9:7</div>
        <br>
        This receipt is valid proof of payment<br>
        ${CHURCH_CONFIG.shortName} · ${new Date().getFullYear()}<br>
        Generated: ${new Date().toLocaleString('en-GH')}
      </div>
      
      <script>window.onload = () => window.print();</script>
    </body>
    </html>
  `);
  w.document.close();
}

// ===== EXPORT TO CSV =====
function exportToCSV(data, filename, headers) {
  const rows = [headers, ...data.map(row => headers.map(h => {
    const key = h.toLowerCase().replace(/\s+/g, '_');
    const val = row[key] ?? '';
    return `"${String(val).replace(/"/g, '""')}"`;
  }))];
  
  const csv = rows.map(r => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ===== PERMISSION CHECK =====
function canAccess(requiredRole) {
  const roleHierarchy = { admin: 4, pastor: 3, department_head: 2, member: 1 };
  const userLevel = roleHierarchy[currentProfile?.role] || 1;
  const required = roleHierarchy[requiredRole] || 1;
  return userLevel >= required;
}

function isAdmin() { return ['admin','pastor'].includes(currentProfile?.role); }
function isDeptHead() { return ['admin','pastor','department_head'].includes(currentProfile?.role); }
