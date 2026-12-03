// Sticky header
const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('is-scrolled', window.scrollY > 36);
});

// Staggered Scroll Reveal
const revealEls = document.querySelectorAll('.reveal-item');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, idx) => {
    if (entry.isIntersecting) {
      entry.target.style.transitionDelay = (idx % 4) * 70 + 'ms';
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });
revealEls.forEach((el) => observer.observe(el));

// Live countdown timer
let totalSeconds = (2 * 86400) + (14 * 3600) + (35 * 60) + 50;
setInterval(() => {
  if (totalSeconds <= 0) return;
  totalSeconds--;
  const pad = (n) => String(n).padStart(2, '0');
  document.getElementById('t-days').textContent = pad(Math.floor(totalSeconds / 86400));
  document.getElementById('t-hours').textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
  document.getElementById('t-mins').textContent = pad(Math.floor((totalSeconds % 3600) / 60));
  document.getElementById('t-secs').textContent = pad(totalSeconds % 60);
}, 1000);

// Carousel buttons & progress bar
document.querySelectorAll('.arrow-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const track = document.getElementById(btn.dataset.target);
    if (!track) return;
    const dir = Number(btn.dataset.dir || 1);
    track.scrollBy({ left: dir * Math.max(320, track.clientWidth * 0.75), behavior: 'smooth' });
  });
});

document.querySelectorAll('.product-track').forEach((track) => {
  const fill = track.parentElement.querySelector('.progress-fill');
  if (!fill) return;
  track.addEventListener('scroll', () => {
    const max = track.scrollWidth - track.clientWidth;
    const pct = max > 0 ? 35 + (track.scrollLeft / max) * 65 : 100;
    fill.style.width = pct + '%';
  });
});

// Quick View Modal, Outfits & Cart
const cart = [];
const qvModal = document.getElementById('qvModal');
const infoModal = document.getElementById('infoModal');
let currentItem = null;

document.querySelectorAll('.quick-view-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    currentItem = {
      cat: btn.dataset.cat,
      desc: btn.dataset.desc,
      title: btn.dataset.title,
      price: btn.dataset.price,
      reg: btn.dataset.reg,
      img: btn.dataset.img
    };
    document.getElementById('qvImg').src = currentItem.img;
    document.getElementById('qvCat').textContent = 'STAR NINE • ' + currentItem.cat;
    document.getElementById('qvTitle').textContent = currentItem.title;
    document.getElementById('qvDesc').textContent = currentItem.desc;
    document.getElementById('qvPrices').innerHTML = currentItem.reg
      ? '<span class="price-sale">' + currentItem.price + '</span><span class="price-reg">' + currentItem.reg + '</span>'
      : '<span class="price-normal">' + currentItem.price + '</span>';
    qvModal.classList.add('open');
  });
});

document.querySelectorAll('.shop-outfit-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    cart.push({ title: btn.dataset.title + ' (Full Outfit)', price: btn.dataset.price, img: btn.dataset.img, size: 'Set' });
    document.getElementById('cartCount').textContent = cart.length;
    btn.textContent = 'Added ✓';
    setTimeout(() => { btn.textContent = 'Shop Full Look'; }, 1400);
  });
});

document.querySelectorAll('.size-btn').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.size-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
  });
});

document.getElementById('qvAdd').addEventListener('click', () => {
  if (!currentItem) return;
  const size = document.querySelector('.size-btn.active')?.textContent || 'M';
  cart.push({ ...currentItem, size });
  document.getElementById('cartCount').textContent = cart.length;
  qvModal.classList.remove('open');
});

document.getElementById('qvClose').addEventListener('click', () => qvModal.classList.remove('open'));
document.getElementById('infoClose').addEventListener('click', () => infoModal.classList.remove('open'));
[qvModal, infoModal].forEach(m => m.addEventListener('click', (e) => { if (e.target === m) m.classList.remove('open'); }));

let activeCustomer = JSON.parse(localStorage.getItem('starnine_customer') || 'null');
window.addEventListener('load', () => {
  if (window.StarNineFirebase?.watchAuth) {
    window.StarNineFirebase.watchAuth((u) => {
      if (u) {
        activeCustomer = u;
        localStorage.setItem('starnine_customer', JSON.stringify(u));
      }
    });
  }
});

document.getElementById('openCart').addEventListener('click', () => {
  document.getElementById('infoTitle').textContent = 'Your Cart (' + cart.length + ')';
  if (cart.length === 0) {
    document.getElementById('infoBody').innerHTML = '<p style="color:#9CB3AC">Your cart is empty. Hover any product and click Quick View to add items.</p>';
    infoModal.classList.add('open');
    return;
  }

  const itemsHtml = cart.map(i =>
    '<div style="display:flex;gap:12px;align-items:center;padding:8px 0;border-bottom:1px solid #1C3630">' +
      '<img src="' + i.img + '" style="width:48px;height:60px;object-fit:cover;border-radius:8px">' +
      '<div><strong>' + i.title + '</strong><div style="font-size:13px;color:#D4AF37">Size ' + i.size + ' • ' + i.price + '</div></div>' +
    '</div>'
  ).join('');

  if (!activeCustomer) {
    document.getElementById('infoBody').innerHTML = itemsHtml +
      '<div style="margin-top:16px;padding-top:14px;border-top:1px solid #1C3630;">' +
        '<p style="margin:0 0 10px;font-size:13px;color:#D4AF37;font-weight:700;">Customer &amp; Delivery Details:</p>' +
        '<form id="checkoutRegForm" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
          '<input id="coName" type="text" placeholder="Your Name" required style="padding:11px 14px;border-radius:10px;border:1px solid #1C3630;background:#081210;color:#F5F2EB">' +
          '<input id="coPhone" type="tel" placeholder="Phone Number" required style="padding:11px 14px;border-radius:10px;border:1px solid #1C3630;background:#081210;color:#F5F2EB">' +
          '<input id="coCity" type="text" placeholder="Governorate / City" required style="padding:11px 14px;border-radius:10px;border:1px solid #1C3630;background:#081210;color:#F5F2EB">' +
          '<input id="coEmail" type="email" placeholder="Email Address" required style="padding:11px 14px;border-radius:10px;border:1px solid #1C3630;background:#081210;color:#F5F2EB">' +
          '<input id="coAddress" type="text" placeholder="Delivery Address" required style="grid-column:1/-1;padding:11px 14px;border-radius:10px;border:1px solid #1C3630;background:#081210;color:#F5F2EB">' +
          '<button type="submit" class="btn-primary" style="grid-column:1/-1;width:100%;">Confirm Order</button>' +
        '</form>' +
        '<div style="text-align:center;margin-top:10px;">' +
          '<a href="./login.html" style="font-size:13px;color:#10B981;font-weight:700;">Have an account? Sign In &rarr;</a>' +
        '</div>' +
        '<div id="orderMsg" style="margin-top:10px;font-size:13px;color:#10B981;font-weight:700;"></div>' +
      '</div>';

    document.getElementById('checkoutRegForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById('orderMsg');
      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      msgEl.style.color = '#10B981';
      msgEl.textContent = 'Placing your order...';

      const profile = {
        fullName: document.getElementById('coName').value.trim(),
        phone: document.getElementById('coPhone').value.trim(),
        city: document.getElementById('coCity').value.trim(),
        address: document.getElementById('coAddress').value.trim(),
        email: document.getElementById('coEmail').value.trim(),
      };
      activeCustomer = profile;
      localStorage.setItem('starnine_customer', JSON.stringify(profile));

      const orderItems = cart.map(x => ({ ...x }));
      let orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
      if (window.StarNineFirebase?.saveOrder) {
        try {
          const fbId = await Promise.race([
            window.StarNineFirebase.saveOrder(orderItems),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3500))
          ]);
          if (fbId) orderId = fbId;
        } catch (err) {
          console.warn('Firebase order fallback to local:', err.message);
        }
      }

      const savedOrders = JSON.parse(localStorage.getItem('starnine_dash_orders') || '[]');
      savedOrders.unshift({
        id: orderId,
        customerEmail: profile.email,
        customerName: profile.fullName,
        phone: profile.phone,
        city: profile.city,
        address: profile.address,
        items: orderItems,
        status: 'New',
        createdAt: Date.now()
      });
      localStorage.setItem('starnine_dash_orders', JSON.stringify(savedOrders));

      msgEl.textContent = 'Order confirmed! ID: ' + orderId;
      cart.length = 0;
      document.getElementById('cartCount').textContent = '0';
      if (submitBtn) submitBtn.textContent = 'Order Confirmed ✓';
    });
  } else {
    document.getElementById('infoBody').innerHTML = itemsHtml +
      '<div style="margin-top:14px;padding:12px;border-radius:12px;background:#081210;border:1px solid #1C3630;font-size:13px;">' +
        '<strong>Customer:</strong> ' + (activeCustomer.fullName || activeCustomer.email) + '<br>' +
        '<span style="color:#9CB3AC">' + (activeCustomer.phone || '') + ' • ' + (activeCustomer.city || '') + '</span>' +
      '</div>' +
      '<button id="checkoutBtn" class="btn-primary" style="width:100%;margin-top:14px;">Complete Order (Firebase)</button>' +
      '<div id="orderMsg" style="margin-top:10px;font-size:13px;color:#10B981;font-weight:700;"></div>';

    document.getElementById('checkoutBtn').addEventListener('click', async () => {
      const cBtn = document.getElementById('checkoutBtn');
      const msgEl = document.getElementById('orderMsg');
      cBtn.disabled = true;
      cBtn.textContent = 'Saving order...';
      const orderItems = cart.map(x => ({ ...x }));
      let orderId = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
      if (window.StarNineFirebase?.saveOrder) {
        try {
          const fbId = await Promise.race([
            window.StarNineFirebase.saveOrder(orderItems),
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3500))
          ]);
          if (fbId) orderId = fbId;
        } catch (err) {
          console.warn('Firebase order fallback to local:', err.message);
        }
      }
      const savedOrders = JSON.parse(localStorage.getItem('starnine_dash_orders') || '[]');
      savedOrders.unshift({
        id: orderId,
        customerEmail: activeCustomer.email || 'guest',
        customerName: activeCustomer.fullName || '',
        items: orderItems,
        status: 'New',
        createdAt: Date.now()
      });
      localStorage.setItem('starnine_dash_orders', JSON.stringify(savedOrders));
      msgEl.textContent = 'Order confirmed! ID: ' + orderId;
      cart.length = 0;
      document.getElementById('cartCount').textContent = '0';
      cBtn.textContent = 'Order Confirmed ✓';
    });
  }
  infoModal.classList.add('open');
});

document.getElementById('openAccount').addEventListener('click', () => {
  document.getElementById('infoTitle').textContent = 'Member Account';
  document.getElementById('infoBody').innerHTML = '<form id="accForm" style="display:grid;gap:12px"><input type="email" placeholder="Email address" required style="padding:12px 16px;border-radius:999px;border:1px solid #E5E1D8"><input type="password" placeholder="Password" required style="padding:12px 16px;border-radius:999px;border:1px solid #E5E1D8"><button type="submit" class="btn-primary">Sign In</button></form>';
  document.getElementById('accForm').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('infoBody').innerHTML = '<p style="color:#1B4332;font-weight:700">Welcome back to Star Nine.</p>';
  });
  infoModal.classList.add('open');
});

document.getElementById('openSearch').addEventListener('click', () => {
  document.getElementById('infoTitle').textContent = 'Search Products';
  document.getElementById('infoBody').innerHTML = '<input id="sInput" type="text" placeholder="Type product name..." style="width:100%;padding:12px 16px;border-radius:999px;border:1px solid #E5E1D8;margin-bottom:12px"><div id="sRes" style="max-height:260px;overflow:auto"></div>';
  infoModal.classList.add('open');
  const all = [...document.querySelectorAll('.product-card')].map(c => ({
    title: c.querySelector('.product-title')?.textContent || '',
    img: c.querySelector('img.primary')?.src || '',
    price: c.querySelector('.product-prices')?.textContent || ''
  }));
  document.getElementById('sInput').addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    const hits = all.filter(x => x.title.toLowerCase().includes(q)).slice(0, 6);
    document.getElementById('sRes').innerHTML = hits.map(h => '<div style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #1C3630"><img src="' + h.img + '" style="width:40px;height:50px;object-fit:cover;border-radius:6px"><div><strong>' + h.title + '</strong><div style="font-size:12px;color:#10B981">' + h.price + '</div></div></div>').join('');
  });
});

// Style Filter Pills ("All Styles", "OUTERWEAR", etc.)
document.querySelectorAll('#styleFilters .filter-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#styleFilters .filter-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const style = pill.dataset.style;
    document.querySelectorAll('.product-card').forEach((card) => {
      const cat = card.querySelector('.product-cat')?.textContent.trim() || '';
      card.classList.toggle('is-hidden', style !== 'ALL' && cat !== style);
    });
  });
});

// Firebase Sync: Catalog, Orders & Newsletter
window.addEventListener('load', () => {
  if (!window.StarNineFirebase) return;
  const catalog = [...document.querySelectorAll('.product-card')].map(c => ({
    cat: c.querySelector('.product-cat')?.textContent.trim() || '',
    title: c.querySelector('.product-title')?.textContent.trim() || '',
    price: c.querySelector('.product-prices')?.textContent.trim() || '',
    img: c.querySelector('img.primary')?.getAttribute('src') || ''
  }));
  window.StarNineFirebase.syncCatalogSnapshot(catalog);

  // Connect newsletter forms to Firestore
  document.querySelectorAll('.newsletter-form').forEach((form) => {
    form.addEventListener('submit', async () => {
      const email = form.querySelector('input[type="email"]')?.value.trim();
      if (email) {
        try { await window.StarNineFirebase.saveNewsletter(email); } catch {}
      }
    });
  });
});
