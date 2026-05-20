// ========== ADMİN DASHBOARD ==========
function renderAdminDashboard() {
  const totalRev = DB.reservations.reduce((s,r)=>s+(r.paymentStatus==='Paid'?r.totalAmount:0),0);
  const activeRes = DB.reservations.filter(r=>r.status==='Active').length;
  const availVeh = DB.vehicles.filter(v=>v.status==='Available').length;

  // Aylık gelir mini grafik
  const months=['Oca','Şub','Mar','Nis','May','Haz'];
  const vals=[12000,18000,15000,22000,19000,25000];
  const maxVal=Math.max(...vals);
  const bars=months.map((m,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;">
    <div style="width:100%;background:rgba(37,99,235,0.4);border-radius:4px 4px 0 0;height:${Math.round((vals[i]/maxVal)*80)}px;transition:all .3s;" onmouseover="this.style.background='#2563eb'" onmouseout="this.style.background='rgba(37,99,235,0.4)'"></div>
    <div style="font-size:9px;color:var(--text-muted)">${m}</div>
  </div>`).join('');

  const content=`
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon blue">🚗</div><div><div class="stat-value">${DB.vehicles.length}</div><div class="stat-label">Toplam Araç</div></div></div>
      <div class="stat-card"><div class="stat-icon green">✅</div><div><div class="stat-value">${availVeh}</div><div class="stat-label">Müsait Araç</div></div></div>
      <div class="stat-card"><div class="stat-icon amber">📋</div><div><div class="stat-value">${activeRes}</div><div class="stat-label">Aktif Rezervasyon</div></div></div>
      <div class="stat-card"><div class="stat-icon red">👥</div><div><div class="stat-value">${DB.customers.length}</div><div class="stat-label">Müşteri</div></div></div>
      <div class="stat-card"><div class="stat-icon purple">💰</div><div><div class="stat-value">${formatMoney(totalRev)}</div><div class="stat-label">Toplam Gelir</div></div></div>
      <div class="stat-card"><div class="stat-icon blue">🏢</div><div><div class="stat-value">${DB.branches.length}</div><div class="stat-label">Şube</div></div></div>
    </div>
    <div style="display:grid;grid-template-columns:2fr 1fr;gap:20px;">
      <div class="card">
        <div class="card-header"><div class="card-title">📈 Aylık Gelir</div></div>
        <div style="display:flex;align-items:flex-end;gap:6px;height:100px;padding:8px;">${bars}</div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">🚗 Araç Durumları</div></div>
        ${['Available','Rented','Maintenance'].map(s=>{
          const cnt=DB.vehicles.filter(v=>v.status===s).length;
          const pct=Math.round(cnt/DB.vehicles.length*100);
          return `<div style="margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;"><span>${s}</span><span>${cnt}</span></div>
            <div style="background:var(--dark3);border-radius:4px;height:8px;"><div style="background:var(--primary);width:${pct}%;height:100%;border-radius:4px;transition:width .5s;"></div></div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  return appLayout(`<div class="page-title">📊 Yönetici Paneli</div>`,content);
}

// ========== ADMİN ARAÇLAR ==========
function renderAdminVehicles(){
  const rows=DB.vehicles.map(v=>{
    const b=getBranchById(v.branchId);
    return `<tr>
      <td>${v.image} <strong>${v.brand} ${v.model}</strong></td>
      <td>${v.plate}</td>
      <td>${v.year}</td>
      <td>${statusBadge(v.category)}</td>
      <td>${statusBadge(v.status)}</td>
      <td>${formatMoney(v.dailyRate)}</td>
      <td>${b?.name||'-'}</td>
      <td>
        <button class="btn btn-ghost btn-sm" onclick="openEditVehicle(${v.id})">✏️</button>
        <button class="btn btn-danger btn-sm" onclick="deleteVehicle(${v.id})">🗑️</button>
      </td>
    </tr>`;
  }).join('');
  const content=`<div class="card">
    <div class="card-header"><div class="card-title">🚗 Araç Yönetimi</div><button class="btn btn-primary btn-sm" onclick="openAddVehicle()">+ Araç Ekle</button></div>
    <div class="table-wrap"><table><thead><tr><th>Araç</th><th>Plaka</th><th>Yıl</th><th>Kategori</th><th>Durum</th><th>Günlük</th><th>Şube</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>${vehicleFormModal()}`;
  return appLayout(`<div class="page-title">🚗 Araç Yönetimi</div>`,content);
}

function vehicleFormModal(){
  const branchOpts=DB.branches.map(b=>`<option value="${b.id}">${b.name}</option>`).join('');
  return `<div class="modal-overlay" id="vehicleModal">
    <div class="modal">
      <div class="modal-header"><div class="modal-title" id="vehicleModalTitle">Araç Ekle</div><button class="modal-close" onclick="closeModal('vehicleModal')">✕</button></div>
      <div class="modal-body">
        <div id="vehicleFormAlert"></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Marka</label><input class="form-control" id="vBrand"/></div>
          <div class="form-group"><label class="form-label">Model</label><input class="form-control" id="vModel"/></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Plaka</label><input class="form-control" id="vPlate"/></div>
          <div class="form-group"><label class="form-label">Yıl</label><input class="form-control" type="number" id="vYear" value="2024"/></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Kategori</label><select class="form-control" id="vCat"><option>Economy</option><option>Comfort</option><option>SUV</option><option>Premium</option></select></div>
          <div class="form-group"><label class="form-label">Yakıt</label><select class="form-control" id="vFuel"><option>Benzin</option><option>Dizel</option><option>Hibrit</option><option>Elektrik</option></select></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Günlük Ücret (₺)</label><input class="form-control" type="number" id="vRate"/></div>
          <div class="form-group"><label class="form-label">KM</label><input class="form-control" type="number" id="vKm" value="0"/></div>
        </div>
        <div class="form-group"><label class="form-label">Şube</label><select class="form-control" id="vBranch">${branchOpts}</select></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-ghost" onclick="closeModal('vehicleModal')">İptal</button>
        <button class="btn btn-primary" onclick="saveVehicle()">💾 Kaydet</button>
      </div>
    </div>
  </div>`;
}

let editingVehicleId=null;
function openAddVehicle(){editingVehicleId=null;document.getElementById('vehicleModalTitle').textContent='Araç Ekle';['vBrand','vModel','vPlate','vRate'].forEach(id=>document.getElementById(id).value='');openModal('vehicleModal');}

function openEditVehicle(id){
  editingVehicleId=id;
  const v=getVehicleById(id);
  document.getElementById('vehicleModalTitle').textContent='Araç Düzenle';
  document.getElementById('vBrand').value=v.brand;
  document.getElementById('vModel').value=v.model;
  document.getElementById('vPlate').value=v.plate;
  document.getElementById('vYear').value=v.year;
  document.getElementById('vCat').value=v.category;
  document.getElementById('vFuel').value=v.fuelType;
  document.getElementById('vRate').value=v.dailyRate;
  document.getElementById('vKm').value=v.km;
  document.getElementById('vBranch').value=v.branchId;
  openModal('vehicleModal');
}

function saveVehicle(){
  const brand=document.getElementById('vBrand').value.trim();
  const model=document.getElementById('vModel').value.trim();
  const plate=document.getElementById('vPlate').value.trim();
  const year=parseInt(document.getElementById('vYear').value);
  const cat=document.getElementById('vCat').value;
  const fuel=document.getElementById('vFuel').value;
  const rate=parseInt(document.getElementById('vRate').value);
  const km=parseInt(document.getElementById('vKm').value||0);
  const branchId=parseInt(document.getElementById('vBranch').value);
  if(!brand||!model||!plate||!rate){showAlert('vehicleFormAlert','Zorunlu alanları doldurun.','danger');return;}
  if(editingVehicleId){
    const v=getVehicleById(editingVehicleId);
    Object.assign(v,{brand,model,plate,year,category:cat,fuelType:fuel,dailyRate:rate,km,branchId});
  } else {
    const icons={'Economy':'🚗','Comfort':'🚙','SUV':'🚕','Premium':'🏎️'};
    DB.vehicles.push({id:Math.max(...DB.vehicles.map(v=>v.id))+1,plate,brand,model,year,category:cat,dailyRate:rate,status:'Available',branchId,km,fuelType:fuel,seats:5,image:icons[cat]||'🚗'});
  }
  saveDB();closeModal('vehicleModal');showPage('adminVehicles');
}

function deleteVehicle(id){
  if(!confirm('Aracı silmek istediğinize emin misiniz?'))return;
  const idx=DB.vehicles.findIndex(v=>v.id===id);
  if(idx>=0){DB.vehicles.splice(idx,1);saveDB();showPage('adminVehicles');}
}

// ========== ADMİN ŞUBELER ==========
function renderAdminBranches(){
  const cards=DB.branches.map(b=>{
    const vCnt=DB.vehicles.filter(v=>v.branchId===b.id).length;
    const eCnt=DB.employees.filter(e=>e.branchId===b.id).length;
    return `<div class="card">
      <div style="font-size:32px;margin-bottom:8px;">🏢</div>
      <div style="font-size:16px;font-weight:700;margin-bottom:4px;">${b.name}</div>
      <div style="color:var(--text-muted);font-size:13px;margin-bottom:12px;">📍 ${b.address}</div>
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <span class="badge badge-primary">🚗 ${vCnt} Araç</span>
        <span class="badge badge-success">👨‍💼 ${eCnt} Personel</span>
      </div>
      <div style="font-size:13px;color:var(--text-muted);">📞 ${b.phone}</div>
    </div>`;
  }).join('');
  const content=`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:20px;">${cards}</div>`;
  return appLayout(`<div class="page-title">🏢 Şube Yönetimi</div>`,content);
}

// ========== ADMİN PERSONEL ==========
function renderAdminEmployees(){
  const rows=DB.employees.map(e=>{
    const b=getBranchById(e.branchId);
    return `<tr>
      <td><strong>${e.firstName} ${e.lastName}</strong></td>
      <td>${e.email}</td>
      <td>${statusBadge(e.role)}</td>
      <td>${b?.name||'–'}</td>
      <td><button class="btn btn-danger btn-sm" onclick="deleteEmployee(${e.id})">🗑️</button></td>
    </tr>`;
  }).join('');
  const branchOpts=DB.branches.map(b=>`<option value="${b.id}">${b.name}</option>`).join('');
  const content=`<div class="card">
    <div class="card-header"><div class="card-title">👨‍💼 Personel</div><button class="btn btn-primary btn-sm" onclick="openModal('empAddModal')">+ Personel Ekle</button></div>
    <div class="table-wrap"><table><thead><tr><th>Ad Soyad</th><th>E-posta</th><th>Rol</th><th>Şube</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>
  <div class="modal-overlay" id="empAddModal">
    <div class="modal">
      <div class="modal-header"><div class="modal-title">👨‍💼 Personel Ekle</div><button class="modal-close" onclick="closeModal('empAddModal')">✕</button></div>
      <div class="modal-body">
        <div id="empAddAlert"></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Ad</label><input class="form-control" id="empFirst"/></div>
          <div class="form-group"><label class="form-label">Soyad</label><input class="form-control" id="empLast"/></div>
        </div>
        <div class="form-group"><label class="form-label">E-posta</label><input class="form-control" type="email" id="empEmail"/></div>
        <div class="form-group"><label class="form-label">Şifre</label><input class="form-control" type="password" id="empPw"/></div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Rol</label><select class="form-control" id="empRole"><option value="Employee">Personel</option><option value="Admin">Admin</option></select></div>
          <div class="form-group"><label class="form-label">Şube</label><select class="form-control" id="empBranch">${branchOpts}</select></div>
        </div>
      </div>
      <div class="modal-footer"><button class="btn btn-ghost" onclick="closeModal('empAddModal')">İptal</button><button class="btn btn-primary" onclick="addEmployee()">Ekle</button></div>
    </div>
  </div>`;
  return appLayout(`<div class="page-title">👨‍💼 Personel Yönetimi</div>`,content);
}

function addEmployee(){
  const first=document.getElementById('empFirst').value.trim();
  const last=document.getElementById('empLast').value.trim();
  const email=document.getElementById('empEmail').value.trim();
  const pw=document.getElementById('empPw').value;
  const role=document.getElementById('empRole').value;
  const branchId=parseInt(document.getElementById('empBranch').value);
  if(!first||!last||!email||!pw){showAlert('empAddAlert','Tüm alanları doldurun.','danger');return;}
  DB.employees.push({id:Math.max(...DB.employees.map(e=>e.id))+1,firstName:first,lastName:last,email,role,passwordHash:pw,branchId});
  saveDB();closeModal('empAddModal');showPage('adminEmployees');
}

function deleteEmployee(id){
  if(!confirm('Personeli silmek istediğinize emin misiniz?'))return;
  const idx=DB.employees.findIndex(e=>e.id===id);
  if(idx>=0){DB.employees.splice(idx,1);saveDB();showPage('adminEmployees');}
}

// ========== ADMİN MÜŞTERİLER ==========
function renderAdminCustomers(){
  const rows=DB.customers.map(c=>{
    const cnt=DB.reservations.filter(r=>r.customerId===c.id).length;
    const spent=DB.reservations.filter(r=>r.customerId===c.id&&r.paymentStatus==='Paid').reduce((s,r)=>s+r.totalAmount,0);
    return `<tr>
      <td><strong>${c.firstName} ${c.lastName}</strong></td>
      <td>${c.nationalId}</td>
      <td>${c.email}</td>
      <td>${c.phone}</td>
      <td><span class="badge badge-primary">${cnt}</span></td>
      <td>${formatMoney(spent)}</td>
      <td>${formatDate(c.createdAt)}</td>
    </tr>`;
  }).join('');
  const content=`<div class="card">
    <div class="card-header"><div class="card-title">👥 Müşteri Yönetimi</div><div style="color:var(--text-muted);font-size:13px;">${DB.customers.length} kayıtlı müşteri</div></div>
    <div class="table-wrap"><table><thead><tr><th>Ad Soyad</th><th>TC No</th><th>E-posta</th><th>Telefon</th><th>Rezervasyon</th><th>Toplam Harcama</th><th>Kayıt</th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
  return appLayout(`<div class="page-title">👥 Müşteri Yönetimi</div>`,content);
}

// ========== ADMİN REZERVASYONLAR ==========
function renderAdminReservations(){
  const rows=DB.reservations.slice().reverse().map(r=>{
    const c=getCustomerById(r.customerId);
    const v=getVehicleById(r.vehicleId);
    return `<tr>
      <td><strong>#${r.id}</strong></td>
      <td>${c?c.firstName+' '+c.lastName:'-'}</td>
      <td>${v?v.brand+' '+v.model:'-'}</td>
      <td>${formatDate(r.startDate)}</td>
      <td>${formatDate(r.endDate)}</td>
      <td>${statusBadge(r.status)}</td>
      <td>${statusBadge(r.paymentStatus)}</td>
      <td>${formatMoney(r.totalAmount)}</td>
      <td>${r.status==='Active'?`<button class="btn btn-danger btn-sm" onclick="adminCancelRes(${r.id})">İptal</button>`:''}</td>
    </tr>`;
  }).join('');
  const content=`<div class="card">
    <div class="card-header"><div class="card-title">📋 Tüm Rezervasyonlar</div></div>
    <div class="table-wrap"><table><thead><tr><th>ID</th><th>Müşteri</th><th>Araç</th><th>Alış</th><th>İade</th><th>Durum</th><th>Ödeme</th><th>Tutar</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
  </div>`;
  return appLayout(`<div class="page-title">📋 Rezervasyon Yönetimi</div>`,content);
}

function adminCancelRes(id){
  if(!confirm('Rezervasyonu iptal et?'))return;
  const r=getReservationById(id);
  if(r){r.status='Cancelled';const v=getVehicleById(r.vehicleId);if(v)v.status='Available';saveDB();showPage('adminReservations');}
}

// ========== ADMİN ÖDEMELER ==========
function renderAdminPayments(){
  const total=DB.payments.reduce((s,p)=>s+p.amount,0);
  const rows=DB.payments.slice().reverse().map(p=>{
    const r=getReservationById(p.reservationId);
    const c=r?getCustomerById(r.customerId):null;
    return `<tr>
      <td><strong>${p.transactionId}</strong></td>
      <td>${c?c.firstName+' '+c.lastName:'-'}</td>
      <td>#${p.reservationId}</td>
      <td>${formatDate(p.paymentDate)}</td>
      <td><span style="font-weight:700;color:var(--success)">${formatMoney(p.amount)}</span></td>
    </tr>`;
  }).join('');
  const content=`
    <div class="stats-grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:20px;">
      <div class="stat-card"><div class="stat-icon green">💰</div><div><div class="stat-value">${formatMoney(total)}</div><div class="stat-label">Toplam Tahsilat</div></div></div>
      <div class="stat-card"><div class="stat-icon blue">📄</div><div><div class="stat-value">${DB.payments.length}</div><div class="stat-label">İşlem Sayısı</div></div></div>
      <div class="stat-card"><div class="stat-icon amber">📊</div><div><div class="stat-value">${DB.payments.length?formatMoney(total/DB.payments.length):'-'}</div><div class="stat-label">Ortalama İşlem</div></div></div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">💰 Ödeme Kayıtları</div></div>
      <div class="table-wrap"><table><thead><tr><th>İşlem ID</th><th>Müşteri</th><th>Rezervasyon</th><th>Tarih</th><th>Tutar</th></tr></thead><tbody>${rows}</tbody></table></div>
    </div>`;
  return appLayout(`<div class="page-title">💰 Ödeme Yönetimi</div>`,content);
}

// ========== ADMİN RAPORLAR ==========
function renderAdminReports(){
  const byBranch=DB.branches.map(b=>{
    const bRes=DB.reservations.filter(r=>{const v=getVehicleById(r.vehicleId);return v&&v.branchId===b.id;});
    const income=bRes.filter(r=>r.paymentStatus==='Paid').reduce((s,r)=>s+r.totalAmount,0);
    return {name:b.name,city:b.city,res:bRes.length,income};
  });
  const byCat=DB.vehicles.reduce((acc,v)=>{acc[v.category]=(acc[v.category]||0)+1;return acc;},{});

  const branchRows=byBranch.map(b=>`<tr>
    <td><strong>${b.name}</strong></td>
    <td>${b.city}</td>
    <td>${b.res}</td>
    <td>${formatMoney(b.income)}</td>
  </tr>`).join('');

  const catRows=Object.entries(byCat).map(([cat,cnt])=>`<tr>
    <td>${statusBadge(cat)}</td>
    <td>${cnt}</td>
    <td>${Math.round(cnt/DB.vehicles.length*100)}%</td>
  </tr>`).join('');

  const content=`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
      <div class="card">
        <div class="card-header"><div class="card-title">🏢 Şube Bazlı Rapor</div></div>
        <div class="table-wrap"><table><thead><tr><th>Şube</th><th>Şehir</th><th>Rezervasyon</th><th>Gelir</th></tr></thead><tbody>${branchRows}</tbody></table></div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">🚗 Kategori Dağılımı</div></div>
        <div class="table-wrap"><table><thead><tr><th>Kategori</th><th>Araç Sayısı</th><th>Oran</th></tr></thead><tbody>${catRows}</tbody></table></div>
      </div>
    </div>
    <div class="card" style="margin-top:20px;">
      <div class="card-header"><div class="card-title">⚠️ Hasar Özeti</div></div>
      <div style="display:flex;gap:20px;">
        <div class="stat-card" style="flex:1;"><div class="stat-icon red">⚠️</div><div><div class="stat-value">${DB.damageReports.length}</div><div class="stat-label">Toplam Hasar</div></div></div>
        <div class="stat-card" style="flex:1;"><div class="stat-icon amber">💸</div><div><div class="stat-value">${formatMoney(DB.damageReports.reduce((s,d)=>s+d.extraCharge,0))}</div><div class="stat-label">Hasar Tahsilatı</div></div></div>
      </div>
    </div>`;
  return appLayout(`<div class="page-title">📈 Raporlar</div>`,content);
}

// ========== ADMİN VERİTABANI YÖNETİMİ ==========
function renderAdminDatabase() {
  const stats = getDBStats();
  const tables = [
    { key: 'customers',    label: '👥 Müşteriler',      count: DB.customers.length },
    { key: 'employees',    label: '👨‍💼 Personel',        count: DB.employees.length },
    { key: 'branches',     label: '🏢 Şubeler',          count: DB.branches.length },
    { key: 'vehicles',     label: '🚗 Araçlar',          count: DB.vehicles.length },
    { key: 'reservations', label: '📋 Rezervasyonlar',   count: DB.reservations.length },
    { key: 'payments',     label: '💰 Ödemeler',         count: DB.payments.length },
    { key: 'damageReports',label: '⚠️ Hasar Raporları',  count: DB.damageReports.length },
    { key: 'notifications',label: '🔔 Bildirimler',      count: DB.notifications.length }
  ];

  const tableRows = tables.map(t => `<tr>
    <td><strong>${t.label}</strong></td>
    <td><span class="badge badge-primary">${t.count} kayıt</span></td>
    <td><button class="btn btn-ghost btn-sm" onclick="exportCSV('${t.key}')">⬇️ CSV İndir</button></td>
  </tr>`).join('');

  const schemaItems = [
    {name:'customers',    fields:['id','nationalId','licenseNo','firstName','lastName','email','phone','createdAt']},
    {name:'employees',    fields:['id','firstName','lastName','email','role','branchId']},
    {name:'branches',     fields:['id','name','city','address','phone']},
    {name:'vehicles',     fields:['id','plate','brand','model','year','category','dailyRate','status','branchId','km','fuelType']},
    {name:'reservations', fields:['id','customerId','vehicleId','startDate','endDate','totalAmount','status','paymentStatus','pickupBranchId','returnBranchId']},
    {name:'payments',     fields:['id','reservationId','transactionId','paymentDate','amount']},
    {name:'damageReports',fields:['id','reservationId','employeeId','description','extraCharge','createdAt']},
    {name:'notifications',fields:['id','customerId','reservationId','type','subject','body','status','createdAt']}
  ];

  const content = `
    <div class="stats-grid" style="grid-template-columns:repeat(4,1fr);margin-bottom:24px;">
      <div class="stat-card"><div class="stat-icon blue">🗄️</div><div><div class="stat-value">${tables.reduce((a,t)=>a+t.count,0)}</div><div class="stat-label">Toplam Kayıt</div></div></div>
      <div class="stat-card"><div class="stat-icon green">💾</div><div><div class="stat-value">${stats.storageUsed}</div><div class="stat-label">Depolama</div></div></div>
      <div class="stat-card"><div class="stat-icon amber">📊</div><div><div class="stat-value">${tables.length}</div><div class="stat-label">Tablo Sayısı</div></div></div>
      <div class="stat-card"><div class="stat-icon purple">🔑</div><div><div class="stat-value">localStorage</div><div class="stat-label">Depolama Tipi</div></div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:20px;">
      <div class="card">
        <div class="card-header"><div class="card-title">🗄️ Tablolar</div><button class="btn btn-success btn-sm" onclick="exportAllCSV()">⬇️ Tümünü İndir</button></div>
        <div class="table-wrap"><table><thead><tr><th>Tablo</th><th>Kayıt</th><th>CSV</th></tr></thead><tbody>${tableRows}</tbody></table></div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">⚙️ DB İşlemleri</div></div>
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div style="padding:14px;background:var(--glass);border-radius:var(--radius);border:1px solid var(--border);">
            <div style="font-weight:600;margin-bottom:4px;">💾 Kaydet</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">Değişiklikleri tarayıcı belleğine kaydet.</div>
            <button class="btn btn-primary btn-sm" onclick="saveDB();showAlert('dbAlert','Kaydedildi!','success')">💾 Kaydet</button>
          </div>
          <div style="padding:14px;background:var(--glass);border-radius:var(--radius);border:1px solid var(--border);">
            <div style="font-weight:600;margin-bottom:4px;">📤 JSON Export</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">Tüm DB'yi JSON olarak indir.</div>
            <button class="btn btn-ghost btn-sm" onclick="exportJSON()">📤 JSON İndir</button>
          </div>
          <div style="padding:14px;background:rgba(239,68,68,0.08);border-radius:var(--radius);border:1px solid rgba(239,68,68,0.2);">
            <div style="font-weight:600;margin-bottom:4px;color:#fca5a5;">🔄 Sıfırla</div>
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">Başlangıç verilerine dön!</div>
            <button class="btn btn-danger btn-sm" onclick="resetDB()">⚠️ Sıfırla</button>
          </div>
          <div id="dbAlert"></div>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card-header"><div class="card-title">📋 Veritabanı Şeması</div></div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;font-size:12px;">
        ${schemaItems.map(t=>`<div style="background:var(--glass);border:1px solid var(--border);border-radius:var(--radius);padding:10px;">
          <div style="font-weight:700;color:var(--primary);margin-bottom:8px;font-size:11px;">📁 ${t.name}</div>
          ${t.fields.map(f=>`<div style="color:var(--text-muted);padding:2px 0;border-bottom:1px solid rgba(255,255,255,0.04);">${f}</div>`).join('')}
        </div>`).join('')}
      </div>
    </div>`;
  return appLayout(`<div class="page-title">🗄️ Veritabanı Yönetimi</div><div class="page-subtitle">localStorage tabanlı kalıcı veri depolama</div>`, content);
}

function exportAllCSV() {
  ['customers','employees','branches','vehicles','reservations','payments','damageReports','notifications']
    .forEach((t,i) => setTimeout(() => exportCSV(t), i * 400));
}

function exportJSON() {
  const blob = new Blob([JSON.stringify(DB, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `arac_kiralama_db_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
