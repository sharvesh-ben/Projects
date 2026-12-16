/* ===========================================================
   FreelanceHub — thin fetch wrapper + shared helpers
   =========================================================== */
const API_BASE = '/api';

function getToken(){ return localStorage.getItem('fh_token'); }
function getUser(){ try{ return JSON.parse(localStorage.getItem('fh_user')); }catch(e){ return null; } }
function setSession(user, token){
  localStorage.setItem('fh_token', token);
  localStorage.setItem('fh_user', JSON.stringify(user));
}
function clearSession(){ localStorage.removeItem('fh_token'); localStorage.removeItem('fh_user'); }
function requireAuth(){
  if(!getToken()){ window.location.href = 'index.html'; }
  return getUser();
}
function requireRole(role){
  const u = requireAuth();
  if(u.role !== role){ window.location.href = redirectForRole(u.role); }
  return u;
}
function redirectForRole(role){
  if(role === 'client') return 'dashboard-client.html';
  if(role === 'freelancer') return 'dashboard-freelancer.html';
  if(role === 'admin') return 'dashboard-admin.html';
  return 'index.html';
}

async function api(path, { method = 'GET', body, auth = true } = {}){
  const headers = { 'Content-Type': 'application/json' };
  if(auth && getToken()) headers['Authorization'] = 'Bearer ' + getToken();
  const res = await fetch(API_BASE + path, {
    method, headers, body: body ? JSON.stringify(body) : undefined
  });
  let data;
  try{ data = await res.json(); } catch(e){ data = {}; }
  if(!res.ok){
    const err = new Error(data.message || 'Request failed');
    err.status = res.status; err.data = data;
    throw err;
  }
  return data;
}

/* ---------- Toast helper ---------- */
function toast(message, type = 'success'){
  const holder = document.getElementById('toastHolder') || (() => {
    const d = document.createElement('div');
    d.id = 'toastHolder';
    d.style.cssText = 'position:fixed;top:1.2rem;right:1.2rem;z-index:2000;display:flex;flex-direction:column;gap:.6rem;';
    document.body.appendChild(d);
    return d;
  })();
  const colors = { success: '#10b981', error: '#ef4444', info: '#4f46e5' };
  const el = document.createElement('div');
  el.className = 'toast-custom fade-in';
  el.style.cssText = `background:#fff;border-left:4px solid ${colors[type]||colors.info};padding:.8rem 1.1rem;min-width:260px;font-size:.9rem;font-weight:600;color:#1e293b;`;
  el.textContent = message;
  holder.appendChild(el);
  setTimeout(() => { el.style.opacity='0'; el.style.transition='.3s'; setTimeout(()=>el.remove(), 300); }, 3200);
}

function initials(name){
  if(!name) return '?';
  return name.trim().split(/\s+/).slice(0,2).map(w=>w[0].toUpperCase()).join('');
}
function fmtMoney(n){ return '$' + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 0 }); }
function fmtDate(d){ if(!d) return '—'; return new Date(d).toLocaleDateString(undefined, { year:'numeric', month:'short', day:'numeric' }); }
function timeAgo(d){
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  const map = [[31536000,'y'],[2592000,'mo'],[86400,'d'],[3600,'h'],[60,'m']];
  for(const [sec, label] of map){ const v = Math.floor(s/sec); if(v >= 1) return v + label + ' ago'; }
  return 'just now';
}
function escapeHtml(str){
  const div = document.createElement('div'); div.textContent = str == null ? '' : String(str);
  return div.innerHTML;
}
function statusBadge(status){
  return `<span class="badge-status badge-${status}">${status.replace('-', ' ')}</span>`;
}
function logout(){ clearSession(); window.location.href = 'index.html'; }
