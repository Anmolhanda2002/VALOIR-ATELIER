(() => {
  'use strict';

  const API = '/api';
  const TOKEN_KEY = 'valoir.admin.token';
  const STATUSES = ['design_submitted', 'design_review', 'production', 'quality_check', 'shipped', 'delivered', 'cancelled'];

  const $ = (id) => document.getElementById(id);
  const esc = (v) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const label = (s) => String(s || '').replace(/_/g, ' ');
  const date = (d) => (d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '');
  const money = (n, cur = 'USD') => (typeof n === 'number' ? new Intl.NumberFormat(undefined, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n) : '—');
  // Only allow app-relative image paths in <img src>.
  const imgSrc = (u) => (typeof u === 'string' && /^\/(assets|uploads)\//.test(u) ? u : '');

  let token = sessionStorage.getItem(TOKEN_KEY);
  let currentView = 'overview';
  let ordersCache = [];

  async function request(path, options = {}) {
    const res = await fetch(API + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      signOut();
      throw new Error('Your session expired. Please sign in again.');
    }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  function showBanner(msg) {
    const b = $('banner');
    b.textContent = msg || '';
    b.hidden = !msg;
  }

  // ------------------------------------------------------------ auth
  function signOut() {
    token = null;
    sessionStorage.removeItem(TOKEN_KEY);
    $('app-view').hidden = true;
    $('login-view').hidden = false;
  }

  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('login-error').textContent = '';
    const btn = $('login-submit');
    btn.disabled = true;
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: $('login-email').value, password: $('login-password').value }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Sign-in failed');
      if (data.user.role !== 'admin') throw new Error('This account does not have admin access.');
      token = data.token;
      sessionStorage.setItem(TOKEN_KEY, token);
      $('login-password').value = '';
      start(data.user);
    } catch (err) {
      $('login-error').textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  });

  $('logout').addEventListener('click', signOut);

  async function boot() {
    if (!token) return signOut();
    try {
      const { user } = await request('/auth/me');
      if (user.role !== 'admin') return signOut();
      start(user);
    } catch {
      signOut();
    }
  }

  function start(user) {
    $('admin-email').textContent = user.email;
    $('login-view').hidden = true;
    $('app-view').hidden = false;
    show(currentView);
  }

  // ------------------------------------------------------------ navigation
  document.querySelectorAll('.nav').forEach((b) => b.addEventListener('click', () => show(b.dataset.view)));
  $('refresh').addEventListener('click', () => show(currentView));

  const TITLES = { overview: 'Overview', orders: 'Orders', users: 'Clients', jobs: 'AI jobs', designs: 'Designs' };
  const LOADERS = { overview: loadOverview, orders: loadOrders, users: loadUsers, jobs: loadJobs, designs: loadDesigns };

  async function show(view) {
    currentView = view;
    document.querySelectorAll('.nav').forEach((b) => b.classList.toggle('active', b.dataset.view === view));
    document.querySelectorAll('.view').forEach((s) => (s.hidden = s.id !== `view-${view}`));
    $('view-title').textContent = TITLES[view];
    showBanner('');
    try {
      await LOADERS[view]();
    } catch (err) {
      showBanner(err.message);
    }
  }

  // ------------------------------------------------------------ overview
  async function loadOverview() {
    const { metrics: m, ai } = await request('/admin/metrics');
    const cards = [
      ['Clients', m.totalUsers],
      ['Designs created', m.totalDesigns],
      ['Try-ons', m.totalTryOnGenerations],
      ['Orders', m.totalOrders],
      ['Quoted order value', money(m.quotedOrderValueUSD)],
      ['Jobs in queue', m.activeJobsQueue],
      ['Failed jobs (24h)', m.failedJobs24h],
      ['Avg job time (24h)', m.averageJobSeconds24h == null ? '—' : `${m.averageJobSeconds24h}s`],
    ];
    $('metrics').innerHTML = cards
      .map(([l, v]) => `<div class="card"><div class="label">${esc(l)}</div><div class="value">${esc(v)}</div></div>`)
      .join('');
    const rows = [
      ['Design images', ai.images, ai.models.image],
      ['Virtual try-on', ai.tryOn, ai.models.tryOn],
      ['Stylist & analysis', ai.language, ai.models.language],
    ];
    $('ai-status').innerHTML = rows
      .map(
        ([l, mode, model]) =>
          `<div class="card"><div class="label">${esc(l)}</div><div style="margin:8px 0"><span class="pill ${esc(mode)}">${esc(mode.toUpperCase())}</span></div><div class="muted small">${esc(model)}</div></div>`
      )
      .join('');
  }

  // ------------------------------------------------------------ orders
  async function loadOrders() {
    const { orders } = await request('/admin/orders');
    ordersCache = orders;
    $('orders-body').innerHTML = orders.length
      ? orders
          .map((o) => {
            const client = o.userId && typeof o.userId === 'object' ? o.userId : {};
            const src = imgSrc(o.designImageUrl);
            return `<tr>
              <td><strong>${esc(o.orderNumber)}</strong></td>
              <td>${esc(client.name || '')}<div class="muted small">${esc(client.email || '')}</div></td>
              <td>${src ? `<img class="thumb" src="${esc(src)}" alt="">` : ''}${esc(o.designTitle)}</td>
              <td>${esc(money(o.price, o.currency))}</td>
              <td><span class="pill ${esc(o.paymentStatus)}">${esc(label(o.paymentStatus))}</span></td>
              <td><span class="pill ${esc(o.status)}">${esc(label(o.status))}</span></td>
              <td class="small">${esc(date(o.createdAt))}</td>
              <td><button class="btn small" data-order="${esc(o.id)}">Manage</button></td>
            </tr>`;
          })
          .join('')
      : '<tr><td class="empty" colspan="8">No orders yet.</td></tr>';
    document.querySelectorAll('[data-order]').forEach((b) => b.addEventListener('click', () => openOrder(b.dataset.order)));
  }

  const dialog = $('order-dialog');
  let editingOrder = null;
  $('order-status').innerHTML = STATUSES.map((s) => `<option value="${s}">${esc(label(s))}</option>`).join('');

  function openOrder(id) {
    editingOrder = ordersCache.find((o) => o.id === id);
    if (!editingOrder) return;
    const o = editingOrder;
    $('order-dialog-title').textContent = `Order ${o.orderNumber}`;
    $('order-status').value = o.status;
    $('order-payment').value = o.paymentStatus;
    $('order-price').value = o.price;
    $('order-tracking').value = o.trackingNumber || '';
    $('order-note').value = '';
    $('order-error').textContent = '';
    const a = o.shippingAddress || {};
    const m = o.measurements || {};
    $('order-address').innerHTML =
      `<p><strong>Ship to:</strong> ${esc(a.fullName)}, ${esc(a.street)}, ${esc(a.city)} ${esc(a.postalCode)}, ${esc(a.country)}${a.phone ? ` · ${esc(a.phone)}` : ''}</p>` +
      `<p><strong>Measurements (cm):</strong> ${esc(Object.entries(m).map(([k, v]) => `${k} ${v}`).join(', ') || 'none')}</p>` +
      (o.notes ? `<p><strong>Client notes:</strong> ${esc(o.notes)}</p>` : '');
    dialog.showModal();
  }

  $('order-cancel').addEventListener('click', () => dialog.close());
  $('order-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!editingOrder) return;
    const body = {
      status: $('order-status').value,
      paymentStatus: $('order-payment').value,
      trackingNumber: $('order-tracking').value.trim(),
      note: $('order-note').value.trim() || undefined,
      notifyClient: $('order-notify').checked,
    };
    const price = Number($('order-price').value);
    if (price && price !== editingOrder.price) body.price = price;
    $('order-save').disabled = true;
    try {
      await request(`/admin/orders/${editingOrder.id}`, { method: 'PATCH', body });
      dialog.close();
      await loadOrders();
    } catch (err) {
      $('order-error').textContent = err.message;
    } finally {
      $('order-save').disabled = false;
    }
  });

  // ------------------------------------------------------------ users
  async function loadUsers() {
    const { users } = await request('/admin/users');
    $('users-body').innerHTML = users.length
      ? users
          .map(
            (u) => `<tr>
              <td>${esc(u.name)}</td><td>${esc(u.email)}</td>
              <td>${esc(u.role)}</td><td>${esc(u.tier)}</td><td>${esc(u.credits)}</td>
              <td class="small">${esc(date(u.createdAt))}</td>
              <td><button class="btn small" data-credits="${esc(u.id)}" data-name="${esc(u.name)}">Adjust credits</button></td>
            </tr>`
          )
          .join('')
      : '<tr><td class="empty" colspan="7">No clients yet.</td></tr>';
    document.querySelectorAll('[data-credits]').forEach((b) =>
      b.addEventListener('click', async () => {
        const raw = prompt(`Credits to add for ${b.dataset.name} (use a negative number to remove):`, '20');
        if (raw === null) return;
        const amount = parseInt(raw, 10);
        if (!Number.isInteger(amount) || amount === 0) return showBanner('Enter a whole number other than 0.');
        try {
          await request(`/admin/users/${b.dataset.credits}/credits`, { method: 'POST', body: { amount } });
          await loadUsers();
        } catch (err) {
          showBanner(err.message);
        }
      })
    );
  }

  // ------------------------------------------------------------ jobs
  async function loadJobs() {
    const { jobs } = await request('/admin/jobs');
    $('jobs-body').innerHTML = jobs.length
      ? jobs
          .map(
            (j) => `<tr>
              <td>${esc(label(j.type))}</td>
              <td class="small">${esc(j.user?.email || '')}</td>
              <td><span class="pill ${esc(j.status)}">${esc(j.status)}</span></td>
              <td class="small">${esc(j.currentStage)}</td>
              <td>${j.isPreview ? '<span class="pill preview">preview</span>' : '<span class="pill live">live</span>'}</td>
              <td class="small">${esc(date(j.createdAt))}</td>
              <td class="small muted">${esc(j.error || '')}</td>
            </tr>`
          )
          .join('')
      : '<tr><td class="empty" colspan="7">No AI jobs yet.</td></tr>';
  }

  // ------------------------------------------------------------ designs
  async function loadDesigns() {
    const { designs } = await request('/admin/designs');
    $('designs-grid').innerHTML = designs.length
      ? designs
          .map(
            (d) => `<div class="design">
              <img src="${esc(imgSrc(d.imageUrl))}" alt="${esc(d.title)}" loading="lazy">
              <div><strong>${esc(d.title)}</strong><br>
                <span class="muted">${d.isPublic ? 'Lookbook' : esc(label(d.status))} · ${esc(money(d.pricingEstimate))}</span>
                ${d.isPreview ? ' <span class="pill preview">sample</span>' : ''}</div>
            </div>`
          )
          .join('')
      : '<p class="muted">No designs yet.</p>';
  }

  boot();
})();
