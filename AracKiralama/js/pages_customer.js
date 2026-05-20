// ============================================================
// CUSTOMER PAGES
// ============================================================

function renderCustomerDashboard() {
  const myRes = DB.reservations.filter(r => r.customerId === currentUser.id);
  const active = myRes.filter(r => r.status === 'Active').length;
  const done   = myRes.filter(r => r.status === 'Completed').length;
  const spent  = myRes.filter(r => r.paymentStatus === 'Paid').reduce((s,r)=>s+r.totalAmount,0);
  const avail  = DB.vehicles.filter(v => v.status === 'Available').length;

  const recentRows = myRes.slice(-4).reverse().map(r => {
    const v = getVehicleById(r.vehicleId);
    return `<tr>
      <td><span style="font-family:monospace;font-size:12px;color:var(--text2)">#${r.id}</span></td>
      <td><strong>${v ? v.brand+' '+v.model : '—'}</strong></td>
      <td>${formatDate(r.startDate)} → ${formatDate(r.endDate)}</td>
      <td>${statusBadge(r.status)}</td>
      <td style="font-weight:700">${formatMoney(r.totalAmount)}</td>
    </tr>`;
  }).join('') || `<tr><td colspan="5"><div class="empty"><div class="empty-ico">📋</div><h3>Henüz rezervasyon yok</h3></div></td></tr>`;

  const featured = DB.vehicles.filter(v => v.status === 'Available').slice(0, 8);
  const premium = DB.vehicles.filter(v => v.category === 'Premium' && v.status === 'Available');

  const content = customerPageWrap(`
    <section class="site-hero">
      <div class="site-hero-bg"></div>
      <div class="site-hero-inner">
        <h1>Merhaba ${currentUser.firstName}, yolculuğunuza araç seçin</h1>
        <p>Alış ve iade bilgilerinizi girin; müsait filoyu anında listeleyin.</p>
        ${bookingWidgetHtml({ btnLabel: 'Müsait Araçları Göster', onResults: false })}
      </div>
    </section>
    ${promoStripHtml()}
    ${featuredFleetCarouselHtml(featured, 'Öne çıkan araçlar', `${avail} müsait araç — kaydırarak inceleyin`)}
    ${campaignsCarouselHtml()}
    ${featuredFleetCarouselHtml(premium.length ? premium : featured.slice(0, 4), 'Premium & SUV', 'Konforlu segmentte öne çıkan modeller')}
    ${whyUsCarouselHtml()}
    <section class="section-block section-inset">
      <div class="stats stats-inline">
        <div class="stat"><div class="stat-ico si-green">${navIcon('list')}</div><div><div class="stat-val">${active}</div><div class="stat-lbl">Aktif kiralama</div></div></div>
        <div class="stat"><div class="stat-ico si-yellow">${navIcon('chart')}</div><div><div class="stat-val">${done}</div><div class="stat-lbl">Tamamlanan</div></div></div>
        <div class="stat"><div class="stat-ico si-purple">${navIcon('pay')}</div><div><div class="stat-val">${formatMoney(spent)}</div><div class="stat-lbl">Toplam harcama</div></div></div>
      </div>
      <div class="card">
        <div class="card-header">
          <div><div class="card-title">Son rezervasyonlarınız</div><div class="card-sub">Hızlı erişim</div></div>
          <button class="btn btn-ghost btn-sm" onclick="showPage('myReservations')">Tümü</button>
        </div>
        <div class="tbl-wrap"><table><thead><tr><th>ID</th><th>Araç</th><th>Tarih</th><th>Durum</th><th>Tutar</th></tr></thead>
        <tbody>${recentRows}</tbody></table></div>
      </div>
    </section>
  `);
  return layout('Ana Sayfa', 'Araç kiralama ve filo', content, { wide: true });
}

// --- ARAÇ ARAMA ---
let srchResults = [], selVehicle = null, bkStep = 1, bkStart = '', bkEnd = '';

function renderVehicleSearch() {
  const content = customerPageWrap(`
    <section class="search-hero-bar">
      ${bookingWidgetHtml({ useSearchIds: true, showCategory: true, onResults: true, btnLabel: 'Ara' })}
    </section>
    <section class="section-block section-inset">
      <input type="hidden" id="sCat" value="all"/>
      <div class="category-scroll">
        <button type="button" class="cat-pill active" data-cat="all" onclick="filterCatPill(this)">Tümü</button>
        <button type="button" class="cat-pill" data-cat="Economy" onclick="filterCatPill(this)">Ekonomi</button>
        <button type="button" class="cat-pill" data-cat="Comfort" onclick="filterCatPill(this)">Konfor</button>
        <button type="button" class="cat-pill" data-cat="SUV" onclick="filterCatPill(this)">SUV</button>
        <button type="button" class="cat-pill" data-cat="Premium" onclick="filterCatPill(this)">Premium</button>
      </div>
    </section>
    <div id="srchOut"></div>
    <div class="modal-overlay" id="bkModal"><div class="modal modal-lg"><div id="bkContent"></div></div></div>
  `);
  return layout('Araç Kirala', 'Tarih ve lokasyon seçin', content, { wide: true });
}

function filterCatPill(btn) {
  document.querySelectorAll('.cat-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const cat = btn.dataset.cat;
  const sel = document.getElementById('sCat');
  if (sel) sel.value = cat;
  if (document.getElementById('srchOut')?.innerHTML) doSearch();
}

function doSearch() {
  bkStart = document.getElementById('sStart').value;
  bkEnd   = document.getElementById('sEnd').value;
  const br  = document.getElementById('sBranch').value;
  const cat = document.getElementById('sCat').value;
  if (!bkStart||!bkEnd||bkStart>=bkEnd) { alert('Geçerli tarih aralığı seçin.'); return; }
  srchResults = getAvailableVehicles(bkStart, bkEnd, br||null, cat);
  const days = calcDays(bkStart, bkEnd);
  const out = document.getElementById('srchOut');
  if (!srchResults.length) {
    out.innerHTML = `<div class="empty"><div class="empty-ico">🚗</div><h3>Uygun araç bulunamadı</h3><p>Farklı tarih veya şube deneyin</p></div>`;
    return;
  }
  const slides = srchResults.map(v => fleetCarouselCard(v, `openBkFromSearch(${v.id})`)).join('');
  out.innerHTML = `
    <p class="results-count">${srchResults.length} araç bulundu · ${days} gün</p>
    ${carouselSection('searchResultsCarousel', 'Müsait araçlar', 'Kaydırarak karşılaştırın', slides)}
    <section class="section-block section-inset">
      <h3 class="section-title-sm">Liste görünümü</h3>
      <div class="vehicle-grid">${srchResults.map(v => vCard(v, days)).join('')}</div>
    </section>`;
  requestAnimationFrame(() => initCarousels());
}

function openBkFromSearch(vid) {
  bkStart = document.getElementById('sStart')?.value || bkStart;
  bkEnd = document.getElementById('sEnd')?.value || bkEnd;
  openBk(vid);
}

function vCard(v, days) {
  const b = getBranchById(v.branchId);
  enrichVehicleCatalog(v);
  return `<div class="v-card" onclick="openBk(${v.id})">
    ${vehicleThumb(v)}
    ${vehicleTitleHtml(v)}
    <div class="v-plate">${v.plate} · ${v.year} · ${b?.city || '—'}</div>
    ${vehicleSpecsHtml(v, true)}
    ${vehicleFeaturesHtml(v, 2)}
    <div class="v-foot">
      <div><div class="v-price">${formatMoney(v.dailyRate)}</div><div class="v-price-lbl">/ gün</div></div>
      <div style="text-align:right"><div class="v-total">${formatMoney(v.dailyRate*days)}</div><div class="v-price-lbl">${days} gün toplam</div></div>
    </div>
  </div>`;
}

function openBk(vid) {
  selVehicle = getVehicleById(vid);
  bkStep = 1;
  openModal('bkModal');
  renderBk();
}

function renderBk() {
  const v = selVehicle;
  const days = calcDays(bkStart, bkEnd);
  const total = v.dailyRate * days;
  const b = getBranchById(v.branchId);
  const brOpts = DB.branches.map(br=>`<option value="${br.id}"${br.id===v.branchId?' selected':''}>${br.name}</option>`).join('');
  const stepLabels = ['Araç','Rezervasyon','Ödeme','Onay'];
  const stepsHtml = `<div class="steps-bar">${stepLabels.map((s,i)=>`
    <div class="step-item ${bkStep>i+1?'done':bkStep===i+1?'active':''}">
      <div class="step-num">${bkStep>i+1?'✓':i+1}</div>
      <div class="step-lbl">${s}</div>
    </div>${i<3?`<div class="step-line ${bkStep>i+2?'done':''}"></div>`:''}`).join('')}</div>`;

  let body = '';
  if (bkStep === 1) {
    body = `
      <div class="modal-header"><div class="modal-title">Araç Detayı</div><button class="modal-close" onclick="closeModal('bkModal')">✕</button></div>
      ${stepsHtml}
      <div class="modal-body vehicle-detail-modal">
        ${vehicleThumb(v, 'lg')}
        <div class="vehicle-detail-head">
          ${vehicleTitleHtml(v)}
          <div class="vehicle-detail-badges">${statusBadge(v.category)} ${statusBadge(v.status)}</div>
        </div>
        ${vehicleSpecsHtml(v)}
        <div class="vehicle-detail-section">
          <div class="vehicle-detail-section-title">Donanım & güvenlik</div>
          ${vehicleFeaturesHtml(v)}
        </div>
        <div class="d-row"><span class="d-key">Plaka</span><span class="d-val" style="font-family:monospace">${v.plate}</span></div>
        <div class="d-row"><span class="d-key">Şube</span><span class="d-val">${b?.name}</span></div>
        <div class="d-row"><span class="d-key">Günlük ücret</span><span class="d-val" style="color:var(--accent);font-weight:700">${formatMoney(v.dailyRate)}</span></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal('bkModal')">İptal</button><button class="btn btn-primary" onclick="bkStep=2;renderBk()">Devam →</button></div>`;
  } else if (bkStep === 2) {
    body = `
      <div class="modal-header"><div class="modal-title">Rezervasyon Bilgileri</div><button class="modal-close" onclick="closeModal('bkModal')">✕</button></div>
      ${stepsHtml}
      <div class="modal-body">
        <div class="form-row">
          <div class="form-group"><label class="form-label">Alış Tarihi</label><input class="form-control" type="date" id="bS" value="${bkStart}"/></div>
          <div class="form-group"><label class="form-label">İade Tarihi</label><input class="form-control" type="date" id="bE" value="${bkEnd}"/></div>
        </div>
        <div class="form-group"><label class="form-label">Alış Şubesi</label><select class="form-control" id="bPick">${brOpts}</select></div>
        <div class="form-group"><label class="form-label">İade Şubesi</label><select class="form-control" id="bRet">${brOpts}</select></div>
        <div class="sum-box"><div class="sum-lbl">Tahmini Toplam (${days} gün)</div><div class="sum-total">${formatMoney(total)}</div></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" onclick="bkStep=1;renderBk()">← Geri</button><button class="btn btn-primary" onclick="toPayment()">Ödemeye Geç →</button></div>`;
  } else if (bkStep === 3) {
    body = `
      <div class="modal-header"><div class="modal-title">Ödeme</div><button class="modal-close" onclick="closeModal('bkModal')">✕</button></div>
      ${stepsHtml}
      <div class="modal-body">
        <div class="sum-box"><div class="sum-lbl">Ödenecek Tutar</div><div class="sum-total">${formatMoney(total)}</div></div>
        <div class="form-group"><label class="form-label">Kart Üzerindeki İsim</label><input class="form-control" id="cName" placeholder="AD SOYAD"/></div>
        <div class="form-group"><label class="form-label">Kart Numarası</label><input class="form-control" id="cNo" placeholder="**** **** **** ****" maxlength="19" oninput="fmtCard(this)"/></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Son Kullanma</label><input class="form-control" id="cExp" placeholder="AA/YY" maxlength="5"/></div>
          <div class="form-group"><label class="form-label">CVV</label><input class="form-control" type="password" id="cCvv" placeholder="•••" maxlength="3"/></div>
        </div>
        <div id="payErr"></div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" onclick="bkStep=2;renderBk()">← Geri</button><button class="btn btn-primary" onclick="completePay()">Ödemeyi Onayla →</button></div>`;
  } else {
    const resId = DB.nextReservationId - 1;
    body = `
      <div class="modal-header"><div class="modal-title">Rezervasyon Tamamlandı</div><button class="modal-close" onclick="closeModal('bkModal')">✕</button></div>
      ${stepsHtml}
      <div class="modal-body" style="text-align:center;padding:32px 20px">
        <div style="font-size:56px;margin-bottom:16px">✓</div>
        <div style="font-size:18px;font-weight:800;margin-bottom:8px">Rezervasyonunuz Alındı</div>
        <div style="font-size:13px;color:var(--text2);margin-bottom:20px">Onay e-postası gönderildi. Araç tesliminde ehliyetinizi getirin.</div>
        <div class="sum-box" style="display:inline-block;text-align:left;min-width:200px">
          <div class="sum-lbl">Rezervasyon No</div>
          <div style="font-size:20px;font-weight:800;font-family:monospace">#${resId}</div>
        </div>
      </div>
      <div class="modal-footer"><button class="btn btn-primary" onclick="closeModal('bkModal');showPage('myReservations')">Rezervasyonlarıma Git →</button></div>`;
  }
  document.getElementById('bkContent').innerHTML = body;
}

function fmtCard(el) { let v=el.value.replace(/\D/g,'').slice(0,16); el.value=v.replace(/(\d{4})(?=\d)/g,'$1 '); }

function toPayment() {
  bkStart = document.getElementById('bS').value;
  bkEnd   = document.getElementById('bE').value;
  if (!bkStart||!bkEnd||bkStart>=bkEnd) { alert('Geçerli tarih seçin.'); return; }
  bkStep = 3; renderBk();
}

function completePay() {
  const name = document.getElementById('cName').value.trim();
  const no   = document.getElementById('cNo').value.replace(/\s/g,'');
  const exp  = document.getElementById('cExp').value.trim();
  const cvv  = document.getElementById('cCvv').value.trim();
  if (!name||no.length<16||!exp||cvv.length<3) { showAlert('payErr','Kart bilgilerini eksiksiz doldurun.','danger'); return; }
  const days   = calcDays(bkStart, bkEnd);
  const total  = selVehicle.dailyRate * days;
  const pickId = parseInt(document.getElementById('bPick')?.value || selVehicle.branchId);
  const retId  = parseInt(document.getElementById('bRet')?.value  || selVehicle.branchId);
  const res = {id:DB.nextReservationId++,customerId:currentUser.id,vehicleId:selVehicle.id,startDate:bkStart,endDate:bkEnd,totalAmount:total,status:'Active',paymentStatus:'Paid',pickupBranchId:pickId,returnBranchId:retId,returnKm:null,fuelLevel:null,createdAt:new Date().toISOString().split('T')[0]};
  DB.reservations.push(res);
  DB.payments.push({id:DB.nextPaymentId++,reservationId:res.id,transactionId:'TXN'+Date.now(),paymentDate:res.createdAt,amount:total});
  selVehicle.status = 'Rented';
  addNotification(currentUser.id,res.id,'Email','Rezervasyon Onaylandı',`${selVehicle.brand} ${selVehicle.model} — ${formatDate(bkStart)}`);
  saveDB();
  bkStep = 4; renderBk();
}

// --- REZERVASYONLARIM ---
function renderMyReservations() {
  const list = DB.reservations.filter(r=>r.customerId===currentUser.id).reverse();
  const rows = list.map(r => {
    const v=getVehicleById(r.vehicleId), b=getBranchById(r.pickupBranchId);
    return `<tr>
      <td><span style="font-family:monospace;font-size:12px;color:var(--text2)">#${r.id}</span></td>
      <td>${v?`<strong>${v.brand} ${v.model}</strong><br><span class="text-muted">${v.plate}</span>`:'—'}</td>
      <td>${formatDate(r.startDate)} → ${formatDate(r.endDate)}</td>
      <td>${b?.city||'—'}</td>
      <td>${statusBadge(r.status)}</td>
      <td><strong>${formatMoney(r.totalAmount)}</strong></td>
      <td>${r.status==='Active'?`<button class="btn btn-danger btn-sm" onclick="cancelRes(${r.id})">İptal</button>`:''}</td>
    </tr>`;
  }).join('')||`<tr><td colspan="7"><div class="empty"><div class="empty-ico">≡</div><h3>Rezervasyon bulunamadı</h3></div></td></tr>`;
  const content=`<div class="card">
    <div class="card-header"><div class="card-title">Tüm Rezervasyonlar</div><button class="btn btn-primary btn-sm" onclick="showPage('vehicleSearch')">+ Yeni Rezervasyon</button></div>
    <div class="tbl-wrap"><table><thead><tr><th>ID</th><th>Araç</th><th>Tarih</th><th>Şube</th><th>Durum</th><th>Tutar</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
  return layout('Rezervasyonlarım','',content);
}

function cancelRes(id) {
  if(!confirm('Rezervasyonu iptal etmek istediğinize emin misiniz?'))return;
  const r=getReservationById(id);
  if(r){r.status='Cancelled';const v=getVehicleById(r.vehicleId);if(v&&v.status==='Rented')v.status='Available';saveDB();showPage('myReservations');}
}

// --- BİLDİRİMLER ---
function renderMyNotifications() {
  const notifs = DB.notifications.filter(n=>n.customerId===currentUser.id).reverse();
  const rows = notifs.map(n=>`<tr>
    <td>${n.type==='Email'?'📧':'📱'}</td>
    <td><strong>${n.subject}</strong></td>
    <td style="font-size:12px;color:var(--text2);max-width:300px">${n.body}</td>
    <td>${formatDate(n.createdAt)}</td>
    <td><button class="btn btn-ghost btn-sm" onclick="markRead(${n.id})">✓ Okundu</button></td>
  </tr>`).join('')||`<tr><td colspan="5"><div class="empty"><div class="empty-ico">◌</div><h3>Bildirim yok</h3></div></td></tr>`;
  const content=`<div class="card">
    <div class="card-header"><div class="card-title">Bildirimler</div></div>
    <div class="tbl-wrap"><table><thead><tr><th>Tip</th><th>Konu</th><th>İçerik</th><th>Tarih</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
  return layout('Bildirimler','',content);
}
function markRead(id){const n=DB.notifications.find(x=>x.id===id);if(n){n.status='Read';saveDB();showPage('myNotifications');}}

// --- PROFİL ---
function renderMyProfile() {
  const c = currentUser;
  const content = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
    <div class="card">
      <div class="card-title" style="margin-bottom:16px">Kişisel Bilgiler</div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Ad</label><input class="form-control" id="pfFirst" value="${c.firstName}"/></div>
        <div class="form-group"><label class="form-label">Soyad</label><input class="form-control" id="pfLast" value="${c.lastName}"/></div>
      </div>
      <div class="form-group"><label class="form-label">TC Kimlik No</label><input class="form-control" value="${c.nationalId}" readonly style="opacity:.5"/></div>
      <div class="form-group"><label class="form-label">Ehliyet No</label><input class="form-control" id="pfLic" value="${c.licenseNo}"/></div>
      <div class="form-group"><label class="form-label">E-posta</label><input class="form-control" id="pfEmail" value="${c.email}"/></div>
      <div class="form-group"><label class="form-label">Telefon</label><input class="form-control" id="pfPhone" value="${c.phone}"/></div>
      <div id="pfAlert"></div>
      <button class="btn btn-primary" onclick="saveProfile()">Değişiklikleri Kaydet</button>
    </div>
    <div class="card">
      <div class="card-title" style="margin-bottom:16px">Şifre Değiştir</div>
      <div class="form-group"><label class="form-label">Mevcut Şifre</label><input class="form-control" type="password" id="pwOld"/></div>
      <div class="form-group"><label class="form-label">Yeni Şifre</label><input class="form-control" type="password" id="pwNew"/></div>
      <div class="form-group"><label class="form-label">Yeni Şifre (Tekrar)</label><input class="form-control" type="password" id="pwNew2"/></div>
      <div id="pwAlert"></div>
      <button class="btn btn-warning" onclick="changePassword()">Şifreyi Güncelle</button>
    </div>
  </div>`;
  return layout('Profilim','',content);
}

function saveProfile(){
  currentUser.firstName=document.getElementById('pfFirst').value.trim();
  currentUser.lastName=document.getElementById('pfLast').value.trim();
  currentUser.licenseNo=document.getElementById('pfLic').value.trim();
  currentUser.email=document.getElementById('pfEmail').value.trim();
  currentUser.phone=document.getElementById('pfPhone').value.trim();
  const idx=DB.customers.findIndex(c=>c.id===currentUser.id);
  if(idx>=0)DB.customers[idx]=currentUser;
  saveDB();showAlert('pfAlert','Profil güncellendi.','success');
}

function changePassword(){
  const old=document.getElementById('pwOld').value;
  const nw=document.getElementById('pwNew').value;
  const nw2=document.getElementById('pwNew2').value;
  if(currentUser.passwordHash!==old){showAlert('pwAlert','Mevcut şifre hatalı.','danger');return;}
  if(nw.length<6){showAlert('pwAlert','En az 6 karakter.','danger');return;}
  if(nw!==nw2){showAlert('pwAlert','Şifreler uyuşmuyor.','danger');return;}
  currentUser.passwordHash=nw;
  const idx=DB.customers.findIndex(c=>c.id===currentUser.id);
  if(idx>=0)DB.customers[idx]=currentUser;
  saveDB();showAlert('pwAlert','Şifre güncellendi.','success');
}
