// ============================================================
// AUTH & ROUTER & LAYOUT
// ============================================================

let currentUser = null;
let currentRole = null;
const pages = {};
let activePage = null;

// --- AUTH ---
function login(email, password, role) {
  if (role === 'Customer') {
    const c = DB.customers.find(x => x.email === email && x.passwordHash === password);
    if (!c) return false;
    currentUser = c; currentRole = 'Customer';
  } else {
    const e = DB.employees.find(x => x.email === email && x.passwordHash === password);
    if (!e) return false;
    currentUser = e; currentRole = e.role;
  }
  sessionStorage.setItem('aks_user', JSON.stringify({ id: currentUser.id, role: currentRole }));
  return true;
}

function logout() {
  currentUser = null; currentRole = null;
  sessionStorage.removeItem('aks_user');
  document.getElementById('app').innerHTML = renderLoginPage();
}

function restoreSession() {
  const s = sessionStorage.getItem('aks_user');
  if (!s) return false;
  const { id, role } = JSON.parse(s);
  currentRole = role;
  currentUser = role === 'Customer'
    ? DB.customers.find(c => c.id === id)
    : DB.employees.find(e => e.id === id);
  return !!currentUser;
}

// --- ROUTER ---
function registerPage(name, fn) { pages[name] = fn; }

function showPage(name, params = {}) {
  if (!pages[name]) return;
  activePage = name;
  const app = document.getElementById('app');
  const html = pages[name](params);
  app.innerHTML = html;
  app.querySelector('.content')?.classList.add('fade-in');
}

// --- SIDEBAR ---
function navItems() {
  if (currentRole === 'Customer') return [
    { p: 'customerDashboard', i: '⊞', l: 'Dashboard' },
    { p: 'vehicleSearch',     i: '◎', l: 'Araç Ara' },
    { p: 'myReservations',    i: '≡', l: 'Rezervasyonlarım' },
    { p: 'myNotifications',   i: '◌', l: 'Bildirimler' },
    { p: 'myProfile',         i: '◉', l: 'Profilim' },
  ];
  if (currentRole === 'Employee') return [
    { p: 'empDashboard',    i: '⊞', l: 'Dashboard' },
    { p: 'empReservations', i: '≡', l: 'Rezervasyonlar' },
    { p: 'empVehicles',     i: '◻', l: 'Araçlar' },
    { p: 'empCustomers',    i: '◎', l: 'Müşteriler' },
    { p: 'empDamage',       i: '⚠', l: 'Hasar Raporları' },
  ];
  return [
    { p: 'adminDashboard',    i: '⊞', l: 'Dashboard',        s: null },
    { p: 'adminVehicles',     i: '◻', l: 'Araç Yönetimi',    s: 'YÖNET' },
    { p: 'adminBranches',     i: '⊡', l: 'Şubeler',          s: null },
    { p: 'adminEmployees',    i: '◉', l: 'Personel',          s: null },
    { p: 'adminCustomers',    i: '◎', l: 'Müşteriler',        s: null },
    { p: 'adminReservations', i: '≡', l: 'Rezervasyonlar',   s: 'VERİ' },
    { p: 'adminPayments',     i: '◈', l: 'Ödemeler',          s: null },
    { p: 'adminReports',      i: '◫', l: 'Raporlar',          s: null },
    { p: 'adminDatabase',     i: '⊟', l: 'Veritabanı',        s: 'SİSTEM' },
  ];
}

function sidebar() {
  const items = navItems();
  const nm = `${currentUser.firstName} ${currentUser.lastName}`;
  const av = (currentUser.firstName[0] + currentUser.lastName[0]).toUpperCase();
  const roleLabel = { Customer: 'Müşteri', Employee: 'Personel', Admin: 'Yönetici' }[currentRole];
  const unread = currentRole === 'Customer'
    ? DB.notifications.filter(n => n.customerId === currentUser.id && n.status === 'Sent').length : 0;

  let nav = ''; let lastSec = '';
  items.forEach(it => {
    if (it.s && it.s !== lastSec) {
      nav += `<div class="nav-section">${it.s}</div>`;
      lastSec = it.s;
    }
    nav += `<div class="nav-item ${activePage === it.p ? 'active' : ''}" onclick="showPage('${it.p}')">
      <span class="ni">${it.i}</span>${it.l}
      ${it.p === 'myNotifications' && unread > 0 ? `<span class="badge b-red" style="margin-left:auto;font-size:10px">${unread}</span>` : ''}
    </div>`;
  });

  return `<aside class="sidebar" id="sidebar">
    <div class="sidebar-logo">
      <div class="logo-mark">🚘</div>
      <div class="logo-text">DriveDesk<small>Araç Kiralama</small></div>
    </div>
    <nav class="sidebar-nav">${nav}</nav>
    <div class="sidebar-footer">
      <div class="user-card" onclick="currentRole==='Customer'?showPage('myProfile'):null">
        <div class="user-av">${av}</div>
        <div><div class="user-name">${nm}</div><div class="user-role">${roleLabel}</div></div>
      </div>
      <button class="btn-logout" onclick="logout()">Çıkış Yap</button>
    </div>
  </aside>`;
}

function topbar(title, sub = '') {
  const unread = currentRole === 'Customer'
    ? DB.notifications.filter(n => n.customerId === currentUser.id && n.status === 'Sent').length : 0;
  return `<div class="topbar">
    <div><div class="page-title">${title}</div>${sub ? `<div class="page-sub">${sub}</div>` : ''}</div>
    <div class="topbar-right">
      <button class="notif-btn" onclick="showPage('myNotifications')">🔔
        ${unread > 0 ? `<span class="notif-dot">${unread}</span>` : ''}
      </button>
    </div>
  </div>`;
}

function layout(title, sub, contentHtml) {
  return `${sidebar()}<div class="main">${topbar(title, sub)}<div class="content">${contentHtml}</div></div>`;
}

// --- HELPERS ---
function openModal(id)  { document.getElementById(id)?.classList.add('active'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('active'); }

function showAlert(cid, msg, type = 'success') {
  const el = document.getElementById(cid);
  if (el) el.innerHTML = `<div class="alert alert-${type}">${msg}</div>`;
}

function statusBadge(s) {
  const m = {
    Available:   ['b-green',  '● Müsait'],
    Rented:      ['b-blue',   '● Kirada'],
    Maintenance: ['b-yellow', '● Bakımda'],
    Active:      ['b-blue',   '● Aktif'],
    Completed:   ['b-green',  '✓ Tamam'],
    Cancelled:   ['b-red',    '✕ İptal'],
    Paid:        ['b-green',  '✓ Ödendi'],
    Pending:     ['b-yellow', '○ Bekliyor'],
    Economy:     ['b-gray',   'Economy'],
    Comfort:     ['b-blue',   'Comfort'],
    SUV:         ['b-purple', 'SUV'],
    Premium:     ['b-yellow', 'Premium'],
    Employee:    ['b-blue',   'Personel'],
    Admin:       ['b-purple', 'Admin'],
  };
  const [c, t] = m[s] || ['b-gray', s];
  return `<span class="badge ${c}">${t}</span>`;
}

// --- INIT ---
function initApp() {
  const app = document.getElementById('app');
  if (restoreSession()) {
    const def = currentRole === 'Customer' ? 'customerDashboard'
      : currentRole === 'Employee' ? 'empDashboard' : 'adminDashboard';
    showPage(def);
  } else {
    app.innerHTML = renderLoginPage();
  }
}
