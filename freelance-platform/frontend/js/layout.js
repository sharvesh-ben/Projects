/* ===========================================================
   Shared navbar + sidebar renderer for authenticated pages
   =========================================================== */
function renderNavbar(activePage){
  const user = getUser();
  if(!user) return;
  const nav = document.getElementById('navbar');
  nav.innerHTML = `
  <nav class="navbar navbar-expand-lg navbar-glass py-2">
    <div class="container-fluid px-4">
      <a class="navbar-brand d-flex align-items-center gap-2" href="${redirectForRole(user.role)}">
        <span class="brand-logo">FH</span><span class="brand-name">FreelanceHub</span>
      </a>
      <div class="d-flex align-items-center gap-3 ms-auto">
        <div class="position-relative">
          <button class="btn btn-soft btn-sm position-relative" onclick="toggleNotifPanel()">
            <i class="fa-solid fa-bell"></i>
            <span id="notifDot" class="notif-dot d-none"></span>
          </button>
          <div id="notifPanel" class="card-glass d-none" style="position:absolute;right:0;top:44px;width:340px;max-height:420px;overflow-y:auto;z-index:1500;padding:.5rem;"></div>
        </div>
        <a href="messages.html" class="btn btn-soft btn-sm"><i class="fa-solid fa-comment"></i></a>
        <div class="dropdown">
          <button class="btn d-flex align-items-center gap-2 border-0 bg-transparent" data-bs-toggle="dropdown">
            <span class="avatar-circle avatar-sm">${initials(user.name)}</span>
            <span class="fw-semibold small d-none d-md-inline">${escapeHtml(user.name)}</span>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow-sm">
            <li><a class="dropdown-item" href="profile.html"><i class="fa-solid fa-user me-2"></i>My Profile</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item text-danger" href="#" onclick="logout()"><i class="fa-solid fa-right-from-bracket me-2"></i>Log out</a></li>
          </ul>
        </div>
      </div>
    </div>
  </nav>`;
  loadNotifBell();
  setInterval(loadNotifBell, 15000);
}

function renderSidebar(activePage){
  const user = getUser();
  if(!user) return;
  const sb = document.getElementById('sidebar');
  if(!sb) return;
  let links = [];
  if(user.role === 'client'){
    links = [
      ['dashboard-client.html','fa-chart-pie','Overview'],
      ['projects-browse.html','fa-briefcase','My Projects'],
      ['post-project.html','fa-plus-circle','Post a Project'],
      ['payments.html','fa-wallet','Payments'],
      ['messages.html','fa-comments','Messages']
    ];
  } else if(user.role === 'freelancer'){
    links = [
      ['dashboard-freelancer.html','fa-chart-pie','Overview'],
      ['projects-browse.html','fa-magnifying-glass','Browse Projects'],
      ['my-bids.html','fa-file-contract','My Bids'],
      ['payments.html','fa-wallet','Earnings'],
      ['messages.html','fa-comments','Messages']
    ];
  } else if(user.role === 'admin'){
    links = [
      ['dashboard-admin.html','fa-chart-pie','Platform Overview'],
      ['admin-users.html','fa-users','Manage Users'],
      ['admin-disputes.html','fa-gavel','Disputes']
    ];
  }
  sb.innerHTML = links.map(([href, icon, label]) =>
    `<a class="side-link ${activePage===href?'active':''}" href="${href}"><i class="fa-solid ${icon}"></i>${label}</a>`
  ).join('') + `<hr><a class="side-link" href="profile.html"><i class="fa-solid fa-id-card"></i>Profile</a>`;
}

async function loadNotifBell(){
  try{
    const notes = await api('/notifications');
    const unread = notes.filter(n => !n.read);
    document.getElementById('notifDot').classList.toggle('d-none', unread.length === 0);
    const panel = document.getElementById('notifPanel');
    if(notes.length === 0){
      panel.innerHTML = `<div class="empty-state py-4"><i class="fa-solid fa-bell-slash fs-3 mb-2"></i><div class="small">No notifications yet</div></div>`;
    } else {
      panel.innerHTML = `<div class="d-flex justify-content-between align-items-center px-2 py-1">
          <strong class="small">Notifications</strong>
          <a href="#" class="small" onclick="markAllRead();return false;">Mark all read</a>
        </div>` +
        notes.slice(0,12).map(n => `
          <a href="${n.link || '#'}" class="d-block text-decoration-none text-dark p-2 rounded ${n.read?'':'bg-light'}" style="border-bottom:1px solid #f1f5f9;">
            <div class="small fw-semibold">${escapeHtml(n.text)}</div>
            <div class="text-secondary" style="font-size:.72rem;">${timeAgo(n.createdAt)}</div>
          </a>`).join('');
    }
  }catch(e){ /* silent */ }
}
function toggleNotifPanel(){ document.getElementById('notifPanel').classList.toggle('d-none'); }
async function markAllRead(){ await api('/notifications/read', { method:'PUT' }); loadNotifBell(); }

document.addEventListener('click', (e) => {
  const panel = document.getElementById('notifPanel');
  if(panel && !panel.contains(e.target) && !e.target.closest('button[onclick="toggleNotifPanel()"]')){
    panel.classList.add('d-none');
  }
});
