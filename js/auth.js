// ===== AUTH MODULE — Firebase =====
let currentUser    = null;   // Firebase Auth user
let currentProfile = null;   // Firestore profile doc

// ─── Tab switching ─────────────────────────────────
function showTab(tab) {
  document.querySelectorAll('.auth-form').forEach(f => f.style.display = 'none');
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
  const form = document.getElementById(`${tab}-form`);
  if (form) form.style.display = 'block';
  const tabs = document.querySelectorAll('.auth-tab');
  if (tab === 'login')    tabs[0]?.classList.add('active');
  if (tab === 'register') tabs[1]?.classList.add('active');
}

function togglePass(inputId) {
  const el = document.getElementById(inputId);
  if (el) el.type = el.type === 'password' ? 'text' : 'password';
}

function setButtonLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  const span = btn.querySelector('span');
  if (loading) {
    btn.dataset.orig = span?.textContent;
    if (span) span.innerHTML = '<span class="spinner"></span>';
  } else {
    if (span) span.textContent = btn.dataset.orig || 'Submit';
  }
}

function showFormMsg(id, msg, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.display = 'block';
  el.textContent   = msg;
  el.className     = type === 'error' ? 'form-error' : 'form-success';
}
function hideFormMsg(id) {
  const el = document.getElementById(id);
  if (el) el.style.display = 'none';
}

// ─── LOGIN ──────────────────────────────────────────
async function handleLogin() {
  const email    = document.getElementById('login-email')?.value?.trim();
  const password = document.getElementById('login-password')?.value;
  hideFormMsg('login-error');
  if (!email || !password) { showFormMsg('login-error', 'Please enter your email and password.'); return; }
  setButtonLoading('login-btn', true);
  try {
    const cred = await Auth.signIn(email, password);
    await loadUserProfile(cred.user);
    showMainApp();
  } catch (err) {
    let msg = err.message;
    if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password')
      msg = 'Incorrect email or password. Please try again.';
    if (err.code === 'auth/user-not-found')
      msg = 'No account found with this email. Please register.';
    if (err.code === 'auth/too-many-requests')
      msg = 'Too many attempts. Please wait a few minutes and try again.';
    showFormMsg('login-error', msg);
  } finally {
    setButtonLoading('login-btn', false);
  }
}

// ─── REGISTER ───────────────────────────────────────
async function handleRegister() {
  const firstName  = document.getElementById('reg-firstname')?.value?.trim();
  const lastName   = document.getElementById('reg-lastname')?.value?.trim();
  const email      = document.getElementById('reg-email')?.value?.trim();
  const phone      = document.getElementById('reg-phone')?.value?.trim();
  const password   = document.getElementById('reg-password')?.value;
  const department = document.getElementById('reg-department')?.value;

  hideFormMsg('register-error');
  hideFormMsg('register-success');

  if (!firstName || !lastName) { showFormMsg('register-error', 'Please enter your full name.'); return; }
  if (!email)                  { showFormMsg('register-error', 'Please enter your email.'); return; }
  if (!password || password.length < 8) { showFormMsg('register-error', 'Password must be at least 8 characters.'); return; }

  setButtonLoading('register-btn', true);
  try {
    const fullName = `${firstName} ${lastName}`;

    // Create Firebase Auth user
    const cred = await Auth.signUp(email, password);
    await window.fbUpdateProfile(cred.user, { displayName: fullName });

    // Send verification email
    await Auth.sendVerification(cred.user).catch(() => {});

    // Create Firestore profile doc  (use uid as doc id)
    const memberNum = generateMemberNumber();
    await DB.set('profiles', cred.user.uid, {
      uid:          cred.user.uid,
      fullName,
      email,
      phone:        phone ? `+233${phone.replace(/^0/, '')}` : '',
      department:   department || '',
      memberNumber: memberNum,
      role:         'member',
      status:       'active',
      joinDate:     new Date().toISOString().split('T')[0],
      avatarUrl:    '',
      address:      '',
      notes:        ''
    });

    showFormMsg('register-success',
      '✓ Account created! Please check your email to verify your account, then sign in.',
      'success'
    );

    ['reg-firstname','reg-lastname','reg-email','reg-phone','reg-password']
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });

    setTimeout(() => showTab('login'), 3000);

  } catch (err) {
    let msg = err.message;
    if (err.code === 'auth/email-already-in-use')
      msg = 'This email is already registered. Please sign in.';
    showFormMsg('register-error', msg);
  } finally {
    setButtonLoading('register-btn', false);
  }
}

// ─── RESET PASSWORD ──────────────────────────────────
async function handleReset() {
  const email = document.getElementById('reset-email')?.value?.trim();
  hideFormMsg('reset-error');
  hideFormMsg('reset-success');
  if (!email) { showFormMsg('reset-error', 'Please enter your email.'); return; }
  setButtonLoading('reset-btn', true);
  try {
    await Auth.resetPassword(email);
    showFormMsg('reset-success', '✓ Reset link sent! Check your inbox.', 'success');
    document.getElementById('reset-email').value = '';
  } catch (err) {
    showFormMsg('reset-error', err.code === 'auth/user-not-found'
      ? 'No account found with this email.'
      : err.message);
  } finally {
    setButtonLoading('reset-btn', false);
  }
}

// ─── LOAD PROFILE from Firestore ────────────────────
async function loadUserProfile(user) {
  currentUser = user;
  let profile  = await DB.getDoc('profiles', user.uid);

  if (!profile) {
    // Auto-create if missing (e.g. legacy / admin manually created)
    const fullName  = user.displayName || user.email.split('@')[0];
    const memberNum = generateMemberNumber();
    await DB.set('profiles', user.uid, {
      uid:          user.uid,
      fullName,
      email:        user.email,
      phone:        '',
      department:   '',
      memberNumber: memberNum,
      role:         'member',
      status:       'active',
      joinDate:     new Date().toISOString().split('T')[0],
      avatarUrl:    '',
      address:      '',
      notes:        ''
    });
    profile = await DB.getDoc('profiles', user.uid);
  }

  currentProfile = profile;
  return profile;
}

// ─── SIGN OUT ────────────────────────────────────────
async function handleSignOut() {
  if (!confirm('Are you sure you want to sign out?')) return;
  await Auth.signOut();
  currentUser    = null;
  currentProfile = null;
  location.reload();
}

// ─── SHOW MAIN APP ───────────────────────────────────
function showMainApp() {
  document.getElementById('auth-screen').style.display  = 'none';
  document.getElementById('main-app').style.display     = 'flex';

  const name     = currentProfile?.fullName  || currentUser?.displayName || 'User';
  const initials = getInitials(name);
  const role     = currentProfile?.role || 'member';

  document.getElementById('sidebar-name').textContent       = name;
  document.getElementById('sidebar-role').textContent       = role.replace('_', ' ');
  document.getElementById('user-avatar-sidebar').textContent= initials;
  document.getElementById('header-username').textContent    = name.split(' ')[0];
  document.getElementById('user-avatar-header').textContent = initials;

  // Show admin-only nav
  if (['admin','pastor'].includes(role)) {
    document.querySelectorAll('.admin-only').forEach(el => el.style.display = '');
  }

  // Seed departments on first admin login
  if (['admin','pastor'].includes(role)) seedDepartmentsIfNeeded();

  navigateTo('dashboard');
}

// ─── SESSION CHECK (runs on page load) ───────────────
async function checkSession() {
  Auth.onStateChange(async (user) => {
    document.getElementById('app-loading').style.display = 'none';
    if (user) {
      await loadUserProfile(user);
      showMainApp();
    } else {
      document.getElementById('auth-screen').style.display = 'grid';
    }
  });
}

// ─── KEYBOARD ENTER SUPPORT ──────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const lf = document.getElementById('login-form');
  if (lf && lf.style.display !== 'none') handleLogin();
});

// ─── INIT ────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const dateEl = document.getElementById('header-date');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-GH', {
      weekday:'short', day:'numeric', month:'short', year:'numeric'
    });
  }
  // checkSession() is called from index.html after firebase-init loads
});
