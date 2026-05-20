// ============================================================
// AUTH PAGES — LANDING + GİRİŞ
// ============================================================
function renderLoginPage() {
  const previewCars = DB.vehicles.filter(v => v.status === 'Available').slice(0, 6);
  const carouselHtml = previewCars.map(v => {
    enrichVehicleCatalog(v);
    return `<div class="carousel-slide login-fleet-slide">
      <div class="login-fleet-img">${vehicleThumb(v, 'sm')}</div>
      <span>${v.brand} ${v.model}</span>
      <strong>${formatMoney(v.dailyRate)}/gün</strong>
    </div>`;
  }).join('');

  return `<div class="login-page login-page-public">
    <section class="login-hero">
      <div class="login-hero-inner">
        <div class="login-hero-badge">Türkiye geneli araç kiralama</div>
        <h1>DriveFleet</h1>
        <p>Günlük ve kurumsal kiralama. Şeffaf fiyat, anında onay, dört şubede teslim.</p>
        <ul class="login-hero-features">
          <li>Ücretsiz iptal — 24 saat öncesine kadar</li>
          <li>Geniş filo — ekonomiden premium segmente</li>
          <li>Güvenli ödeme ve dijital sözleşme</li>
        </ul>
        <div class="login-hero-contact">0850 222 44 55</div>
      </div>
      <div class="login-hero-carousel-wrap">
        <p class="login-hero-carousel-label">Filo önizleme</p>
        <div class="carousel-viewport login-carousel" id="loginFleetCarousel">
          <div class="carousel-track">${carouselHtml}</div>
        </div>
      </div>
    </section>
    <section class="login-panel">
      <div class="login-wrap">
        <div class="login-panel-head">
          <h2>Müşteri veya personel girişi</h2>
          <p>Rezervasyon ve operasyon paneline erişin</p>
        </div>
        <div class="login-card">
          <div class="login-tabs">
            <button class="login-tab active" id="tabCustomer" onclick="switchTab('Customer')">Müşteri</button>
            <button class="login-tab" id="tabEmployee" onclick="switchTab('Employee')">Personel</button>
            <button class="login-tab" id="tabAdmin" onclick="switchTab('Admin')">Yönetici</button>
          </div>
          <div class="login-err" id="loginErr"></div>
          <div class="form-group">
            <label class="form-label">E-posta</label>
            <input class="form-control" type="email" id="loginEmail" placeholder="ornek@mail.com" autocomplete="username"/>
          </div>
          <div class="form-group">
            <label class="form-label">Şifre</label>
            <input class="form-control" type="password" id="loginPw" placeholder="••••••" autocomplete="current-password"
              onkeydown="if(event.key==='Enter')doLogin()"/>
          </div>
          <button class="btn btn-primary btn-block" onclick="doLogin()">Giriş Yap</button>
          <div class="login-register" id="loginRegisterHint">
            Hesabınız yok mu? <a href="#" onclick="openModal('registerModal');return false">Kayıt olun</a>
          </div>
          <details class="login-demo-details">
            <summary>Demo giriş bilgileri</summary>
            <div class="login-demo-grid">
              <div><span>Müşteri</span>ahmet@mail.com / 123456</div>
              <div><span>Personel</span>mehmet@arackiralama.com / emp123</div>
              <div><span>Yönetici</span>admin@arackiralama.com / admin123</div>
            </div>
          </details>
        </div>
      </div>
    </section>
    ${registerModal()}
  </div>`;
}

let loginRole = 'Customer';
function switchTab(role) {
  loginRole = role;
  document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
  const tabId = role === 'Customer' ? 'tabCustomer' : role === 'Admin' ? 'tabAdmin' : 'tabEmployee';
  document.getElementById(tabId)?.classList.add('active');
  const hint = document.getElementById('loginRegisterHint');
  if (hint) hint.style.display = role === 'Customer' ? 'block' : 'none';
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pw    = document.getElementById('loginPw').value;
  const err   = document.getElementById('loginErr');
  if (!email || !pw) { err.style.display='flex'; err.textContent='E-posta ve şifre gerekli.'; return; }
  if (login(email, pw, loginRole)) {
    showPage(defaultPageForRole());
  } else {
    err.style.display = 'flex';
    err.textContent = loginRole === 'Admin'
      ? 'Yönetici girişi başarısız.'
      : 'E-posta veya şifre hatalı.';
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
