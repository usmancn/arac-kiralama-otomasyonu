// ============================================================
// AUTH PAGES
// ============================================================
function renderLoginPage() {
  return `<div class="login-page">
    <div class="login-wrap">
      <div class="login-brand">
        <div class="login-brand-icon">🚘</div>
        <h1>DriveDesk</h1>
        <p>Araç Kiralama Otomasyon Sistemi</p>
      </div>
      <div class="login-card">
        <div class="login-tabs">
          <button class="login-tab active" id="tabCustomer" onclick="switchTab('Customer')">Müşteri Girişi</button>
          <button class="login-tab" id="tabEmployee" onclick="switchTab('Employee')">Personel / Admin</button>
        </div>
        <div class="login-err" id="loginErr"></div>
        <div class="form-group">
          <label class="form-label">E-posta Adresi</label>
          <input class="form-control" type="email" id="loginEmail" placeholder="ornek@mail.com"/>
        </div>
        <div class="form-group">
          <label class="form-label">Şifre</label>
          <input class="form-control" type="password" id="loginPw" placeholder="••••••"
            onkeydown="if(event.key==='Enter')doLogin()"/>
        </div>
        <button class="btn btn-primary" style="width:100%;justify-content:center;padding:10px;"
          onclick="doLogin()">Giriş Yap →</button>
        <div class="login-register">
          Hesabınız yok mu? <a href="#" onclick="openModal('registerModal')">Kayıt Ol</a>
        </div>
        <div class="login-demo">
          <strong>Demo Hesaplar</strong>
          Müşteri: ahmet@mail.com / 123456<br>
          Personel: mehmet@arackiralama.com / emp123<br>
          Admin: admin@arackiralama.com / admin123
        </div>
      </div>
    </div>
    ${registerModal()}
  </div>`;
}

let loginRole = 'Customer';
function switchTab(role) {
  loginRole = role;
  document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab' + role).classList.add('active');
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pw    = document.getElementById('loginPw').value;
  const err   = document.getElementById('loginErr');
  if (!email || !pw) { err.style.display='flex'; err.textContent='E-posta ve şifre gerekli.'; return; }
  if (login(email, pw, loginRole)) {
    const def = currentRole === 'Customer' ? 'customerDashboard'
      : currentRole === 'Employee' ? 'empDashboard' : 'adminDashboard';
    showPage(def);
  } else {
    err.style.display = 'flex';
    err.textContent = 'E-posta veya şifre hatalı.';
  }
}

function registerModal() {
  return `<div class="modal-overlay" id="registerModal">
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">Yeni Hesap Oluştur</div>
        <button class="modal-close" onclick="closeModal('registerModal')">✕</button>
      </div>
      <div class="modal-body">
        <div id="regAlert"></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Ad</label><input class="form-control" id="rFirst" placeholder="Adınız"/></div>
          <div class="form-group"><label class="form-label">Soyad</label><input class="form-control" id="rLast" placeholder="Soyadınız"/></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">TC Kimlik No</label><input class="form-control" id="rNat" placeholder="11 haneli" maxlength="11"/></div>
          <div class="form-group"><label class="form-label">Ehliyet No</label><input class="form-control" id="rLic" placeholder="Ehliyet no"/></div>
        </div>
        <div class="form-group"><label class="form-label">E-posta</label><input class="form-control" type="email" id="rEmail"/></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Telefon</label><input class="form-control" id="rPhone" placeholder="05XXXXXXXXX"/></div>
          <div class="form-group"><label class="form-label">Şifre</label><input class="form-control" type="password" id="rPw" placeholder="Min. 6 karakter"/></div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" onclick="closeModal('registerModal')">İptal</button>
        <button class="btn btn-primary" onclick="doRegister()">Kayıt Ol</button>
      </div>
    </div>
  </div>`;
}

function doRegister() {
  const first=document.getElementById('rFirst').value.trim();
  const last=document.getElementById('rLast').value.trim();
  const nat=document.getElementById('rNat').value.trim();
  const lic=document.getElementById('rLic').value.trim();
  const email=document.getElementById('rEmail').value.trim();
  const phone=document.getElementById('rPhone').value.trim();
  const pw=document.getElementById('rPw').value;
  if(!first||!last||!nat||!lic||!email||!phone||!pw){showAlert('regAlert','Tüm alanlar zorunludur.','danger');return;}
  if(nat.length!==11){showAlert('regAlert','TC No 11 haneli olmalı.','danger');return;}
  if(pw.length<6){showAlert('regAlert','Şifre en az 6 karakter.','danger');return;}
  if(DB.customers.find(c=>c.email===email)){showAlert('regAlert','Bu e-posta zaten kayıtlı.','danger');return;}
  DB.customers.push({id:DB.nextCustomerId++,nationalId:nat,licenseNo:lic,firstName:first,lastName:last,email,phone,passwordHash:pw,createdAt:new Date().toISOString().split('T')[0]});
  saveDB();
  showAlert('regAlert','Hesap oluşturuldu! Giriş yapabilirsiniz.','success');
  setTimeout(()=>closeModal('registerModal'),1500);
}
