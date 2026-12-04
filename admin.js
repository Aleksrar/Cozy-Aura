'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
  const fmtPrice = (n) => Number(n || 0).toLocaleString('ru-RU') + ' ₽';
  const fmtDate = (iso) => {
    if (!iso) return '';
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  const DEFAULT_CATEGORY_ROWS = [
    { slug: 'aroma-candles', label: 'Арома свечи',       image_url: 'img/svecha.jpg', sort_order: 10 },
    { slug: 'aroma-melts',   label: 'Арома мелтсы',      image_url: 'img/melts.jpg',  sort_order: 20 },
    { slug: 'body-creams',   label: 'Кремы для тела',    image_url: 'img/krema.jpg',  sort_order: 30 },
    { slug: 'body-oils',     label: 'Масла для тела',    image_url: 'img/maslo.png',  sort_order: 40 },
    { slug: 'bath-salt',     label: 'Соль для ванны',    image_url: 'img/salt.jpg',   sort_order: 50 },
    { slug: 'body-scrubs',   label: 'Скрабы для тела',   image_url: 'img/skrab.png',  sort_order: 60 },
    { slug: 'mists',         label: 'Мисты',             image_url: 'img/mist.jpg',   sort_order: 70 },
    { slug: 'room-sprays',   label: 'Рум спреи',         image_url: 'img/dom.jpg',    sort_order: 80 },
    { slug: 'perfumes',      label: 'Парфюмы',           image_url: 'img/parf.jpg',   sort_order: 90 },
    { slug: 'new-year-sets', label: 'Новогодние наборы', image_url: 'img/ng.jpg',     sort_order: 100 },
  ];
  let catRows = DEFAULT_CATEGORY_ROWS.map((r) => ({ ...r }));
  let catsFromDb = false;
  let CATEGORIES = [];
  let CAT_MAP = {};
  function buildCategoryLists() {
    CATEGORIES = [
      ...catRows.map((r) => ({ slug: r.slug, label: r.label })),
      { slug: 'sale', label: 'Скидки' },
    ];
    CAT_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c.label]));
  }
  buildCategoryLists();

  const PRODUCT_STATUSES = [
    { value: 'in_stock',     label: 'В наличии' },
    { value: 'preorder',     label: 'Под заказ' },
    { value: 'out_of_stock', label: 'Будет позже' },
    { value: 'hidden',       label: 'Скрыт' },
  ];
  const PROD_ST_MAP = Object.fromEntries(PRODUCT_STATUSES.map((s) => [s.value, s.label]));

  const ORDER_STATUSES = [
    { value: 'new',         label: 'Новый (ждёт оплаты)' },
    { value: 'paid',        label: 'Оплачен' },
    { value: 'in_delivery', label: 'В доставке' },
    { value: 'done',        label: 'Выполнен' },
    { value: 'canceled',    label: 'Отменён' },
  ];

  const DELIVERY_MAP = {
    yandex: 'Яндекс Доставка',
    ozon:   'Ozon Доставка',
    pickup: 'Самовывоз (Серпухов, ул. Новая, 12А)',
  };

  const STORAGE_BUCKET = 'product-images';

  const bootEl    = $('#boot');
  const loginView = $('#login');
  const appView   = $('#app');
  const loginForm = $('#loginForm');
  const loginErr  = $('#loginErr');
  const loginBtn  = $('#loginBtn');
  const whoEl     = $('#who');

  const qInput    = $('#q');
  const fCatSel   = $('#fCat');
  const fStatSel  = $('#fStatus');
  const pCountEl  = $('#pcount');
  const pListEl   = $('#plist');

  const oStatSel  = $('#oStatus');
  const oCountEl  = $('#ocount');
  const oListEl   = $('#olist');
  const newBadge  = $('#newBadge');

  const rStatSel  = $('#rStatus');
  const rCountEl  = $('#rcount');
  const rListEl   = $('#rlist');
  const revBadge  = $('#revBadge');

  const editor     = $('#editor');
  const editForm   = $('#editForm');
  const eTitle     = $('#eTitle');
  const efTitle    = $('#efTitle');
  const efDesc     = $('#efDesc');
  const efLong     = $('#efLong');
  const efPrice    = $('#efPrice');
  const efOldPrice = $('#efOldPrice');
  const efStock    = $('#efStock');
  const efCat      = $('#efCat');
  const efStatus   = $('#efStatus');
  const efSort     = $('#efSort');
  const efAuto     = $('#efAuto');
  const efHit      = $('#efHit');
  const efSale     = $('#efSale');
  const efPrev     = $('#efPrev');
  const efFile     = $('#efFile');
  const efImgUrl   = $('#efImgUrl');
  const efRemove   = $('#efRemove');
  const efErr      = $('#efErr');
  const efSave     = $('#efSave');

  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(msg, isBad = false) {
    toastEl.textContent = msg;
    toastEl.classList.toggle('is-bad', isBad);
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 3200);
  }

  function setEditorError(msg = '') {
    if (efErr) efErr.textContent = msg;
  }

  function renderCategoryOptions() {
    const fPrev = fCatSel.value;
    const ePrev = efCat.value;
    const hasOrphans = products.some((p) => !CAT_MAP[p.category]);
    fCatSel.innerHTML = '<option value="">Все категории</option>' +
      CATEGORIES.map((c) => `<option value="${esc(c.slug)}">${esc(c.label)}</option>`).join('') +
      (hasOrphans ? '<option value="__orphan">Без категории (удалена)</option>' : '');
    efCat.innerHTML = CATEGORIES.filter((c) => c.slug !== 'sale')
      .map((c) => `<option value="${esc(c.slug)}">${esc(c.label)}</option>`).join('');
    if ([...fCatSel.options].some((o) => o.value === fPrev)) fCatSel.value = fPrev;
    if ([...efCat.options].some((o) => o.value === ePrev)) efCat.value = ePrev;
  }
  efStatus.innerHTML = PRODUCT_STATUSES.map((s) => `<option value="${s.value}">${esc(s.label)}</option>`).join('');

  const cfg = window.SUPABASE_CONFIG;
  if (!cfg || !cfg.url || !cfg.anonKey || !window.supabase) {
    bootEl.textContent = 'Ошибка: не найден supabase-config.js или библиотека Supabase.';
    return;
  }
  const sb = window.supabase.createClient(cfg.url, cfg.anonKey);

  let products = [];
  let orders   = [];
  let reviews  = [];
  let editingId = null;
  let pendingFile = null;
  let previewObjUrl = null;

  renderCategoryOptions();

  function showLogin(errMsg = '') {
    bootEl.hidden = true;
    appView.hidden = true;
    loginView.hidden = false;
    loginErr.textContent = errMsg;
    products = [];
    orders = [];
    reviews = [];
    pListEl.innerHTML = '';
    oListEl.innerHTML = '';
    rListEl.innerHTML = '';
    whoEl.textContent = '';
  }

  function showApp(email) {
    bootEl.hidden = true;
    loginView.hidden = true;
    appView.hidden = false;
    loginErr.textContent = '';
    whoEl.textContent = email || '';
  }

  async function applySession(session) {
    if (!session || !session.user) {
      showLogin();
      return false;
    }

    const { data: isAdmin, error } = await sb.rpc('is_admin');
    if (error) {
      await sb.auth.signOut();
      showLogin('Не удалось проверить права администратора: ' + error.message);
      return false;
    }
    if (isAdmin !== true) {
      await sb.auth.signOut();
      showLogin('Доступ запрещён: этот аккаунт не является администратором.');
      return false;
    }

    showApp(session.user.email);
    await Promise.all([loadCategories(), loadProducts(), loadOrders(), loadReviews()]);
    return true;
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = $('#email').value.trim();
    const password = $('#password').value;
    if (!email || !password) return;

    loginErr.textContent = '';
    loginBtn.disabled = true;
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        loginErr.textContent = error.message === 'Invalid login credentials'
          ? 'Неверный email или пароль.'
          : error.message;
        return;
      }
      await applySession(data.session);
      loginForm.reset();
    } catch (err) {
      loginErr.textContent = 'Ошибка соединения: ' + (err.message || err);
    } finally {
      loginBtn.disabled = false;
    }
  });

  $('#logout').addEventListener('click', async () => {
    await sb.auth.signOut();
    showLogin();
    showToast('Вы вышли из админки');
  });

  sb.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') showLogin();
  });

  $$('.tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      $$('.tab').forEach((b) => b.classList.toggle('is-on', b === btn));
      $('#tab-products').hidden = tab !== 'products';
      $('#tab-orders').hidden   = tab !== 'orders';
      $('#tab-reviews').hidden  = tab !== 'reviews';
    });
  });

  const isProductOnSale = (p) => !!(
    p.is_sale ||
    p.category === 'sale' ||
    (p.old_price != null && p.old_price !== '' && Number(p.old_price) > Number(p.price))
  );

  // ---------- Категории ----------
  const catDialog  = $('#catDialog');
  const catListEl  = $('#catList');
  const catNote    = $('#catNote');
  const catErr     = $('#catErr');
  const catAddForm = $('#catAddForm');
  const catName    = $('#catName');
  const catImg     = $('#catImg');
  const catFile    = $('#catFile');
  const catAddBtn  = $('#catAddBtn');

  const setCatErr = (msg = '') => { catErr.textContent = msg; };

  const TRANSLIT = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k',
    л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts',
    ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
  };

  function makeSlug(label) {
    let s = label.toLowerCase().split('').map((ch) => (TRANSLIT[ch] !== undefined ? TRANSLIT[ch] : ch)).join('')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '');
    if (!s) s = 'cat-' + Date.now().toString(36);
    const taken = new Set([...catRows.map((r) => r.slug), 'all', 'sale']);
    const base = s;
    let n = 2;
    while (taken.has(s)) s = `${base}-${n++}`;
    return s;
  }

  async function loadCategories() {
    const { data, error } = await sb
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('slug', { ascending: true });

    if (error || !data || !data.length) {
      if (error) console.warn('Таблица categories недоступна:', error.message);
      catsFromDb = false;
      catRows = DEFAULT_CATEGORY_ROWS.map((r) => ({ ...r }));
    } else {
      catsFromDb = true;
      catRows = data;
    }
    buildCategoryLists();
    renderCategoryOptions();
    if (products.length) renderProducts();
  }

  function renderCatManager() {
    const usable = catsFromDb && catRows.length > 0;
    catNote.textContent = usable
      ? 'Новая категория сразу появится в выборе у товара и в каталоге на сайте. Название можно менять — адрес категории остаётся прежним, товары не отвалятся.'
      : 'Таблица categories не найдена или пуста. Выполни supabase-categories.sql в Supabase → SQL Editor и обнови эту страницу.';
    [...catAddForm.elements].forEach((el) => { el.disabled = !usable; });
    const dis = usable ? '' : 'disabled';

    catListEl.innerHTML = catRows.map((r, i) => {
      const count = products.filter((p) => p.category === r.slug).length;
      return `
        <div class="cat-row" data-slug="${esc(r.slug)}">
          <div class="cat-row__img">${r.image_url ? `<img src="${esc(r.image_url)}" alt="">` : ''}</div>
          <div class="cat-row__fields">
            <input data-f="label" value="${esc(r.label)}" maxlength="60" aria-label="Название категории" ${dis}>
            <input data-f="image" value="${esc(r.image_url || '')}" placeholder="Ссылка на картинку" aria-label="Картинка категории" ${dis}>
            <span class="muted small">${esc(r.slug)} • товаров: ${count}</span>
          </div>
          <div class="cat-row__act">
            <button type="button" class="btn btn--ghost" data-up ${dis || (i === 0 ? 'disabled' : '')} aria-label="Выше">▲</button>
            <button type="button" class="btn btn--ghost" data-down ${dis || (i === catRows.length - 1 ? 'disabled' : '')} aria-label="Ниже">▼</button>
            <button type="button" class="btn btn--ghost" data-save ${dis}>Сохранить</button>
            <button type="button" class="btn btn--danger" data-del-cat ${dis}>Удалить</button>
          </div>
        </div>`;
    }).join('');
  }

  function afterCatChange(msg) {
    buildCategoryLists();
    renderCategoryOptions();
    renderCatManager();
    renderProducts();
    if (msg) showToast(msg);
  }

  $('#manageCats').addEventListener('click', () => {
    setCatErr('');
    renderCatManager();
    catDialog.showModal();
  });
  $('#catClose').addEventListener('click', () => catDialog.close());

  catListEl.addEventListener('click', async (e) => {
    const row = e.target.closest('.cat-row');
    if (!row) return;
    const slug = row.dataset.slug;
    const idx = catRows.findIndex((r) => r.slug === slug);
    if (idx < 0) return;
    setCatErr('');

    try {
      if (e.target.closest('[data-save]')) {
        const label = row.querySelector('[data-f="label"]').value.trim();
        const image = row.querySelector('[data-f="image"]').value.trim();
        if (!label) throw new Error('Название не может быть пустым');
        const { error } = await sb.from('categories').update({ label, image_url: image || null }).eq('slug', slug);
        if (error) throw error;
        catRows[idx] = { ...catRows[idx], label, image_url: image || null };
        afterCatChange('Категория сохранена');
        return;
      }

      const up = e.target.closest('[data-up]');
      const down = e.target.closest('[data-down]');
      if (up || down) {
        const j = idx + (up ? -1 : 1);
        if (j < 0 || j >= catRows.length) return;
        const next = catRows.map((r) => ({ ...r }));
        [next[idx], next[j]] = [next[j], next[idx]];
        const changed = [];
        next.forEach((r, k) => {
          const so = (k + 1) * 10;
          if (r.sort_order !== so) { r.sort_order = so; changed.push(r); }
        });
        const results = await Promise.all(changed.map((r) =>
          sb.from('categories').update({ sort_order: r.sort_order }).eq('slug', r.slug)));
        const bad = results.find((r) => r.error);
        if (bad) throw bad.error;
        catRows = next;
        afterCatChange('');
        return;
      }

      if (e.target.closest('[data-del-cat]')) {
        const count = products.filter((p) => p.category === slug).length;
        if (count > 0) {
          throw new Error(`В категории «${catRows[idx].label}» ещё ${count} товар(ов). Сначала перенесите их в другую категорию.`);
        }
        if (!confirm(`Удалить категорию «${catRows[idx].label}»?`)) return;
        const { error } = await sb.from('categories').delete().eq('slug', slug);
        if (error) throw error;
        catRows.splice(idx, 1);
        afterCatChange('Категория удалена');
      }
    } catch (err) {
      console.error(err);
      setCatErr('Ошибка: ' + (err.message || err));
    }
  });

  catAddForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setCatErr('');
    const label = catName.value.trim();
    if (!label) return;
    if (catRows.some((r) => r.label.toLowerCase() === label.toLowerCase())) {
      setCatErr('Такая категория уже есть');
      return;
    }
    catAddBtn.disabled = true;
    try {
      let image = catImg.value.trim() || null;
      if (catFile.files && catFile.files[0]) image = await uploadProductImage(catFile.files[0]);
      const slug = makeSlug(label);
      const sortOrder = catRows.reduce((m, r) => Math.max(m, Number(r.sort_order) || 0), 0) + 10;
      const { data, error } = await sb
        .from('categories')
        .insert({ slug, label, image_url: image, sort_order: sortOrder })
        .select()
        .single();
      if (error) throw error;
      catRows.push(data);
      catAddForm.reset();
      afterCatChange('Категория добавлена');
    } catch (err) {
      console.error(err);
      setCatErr('Ошибка: ' + (err.message || err));
    } finally {
      catAddBtn.disabled = false;
    }
  });

  async function loadProducts() {
    pListEl.innerHTML = '<p class="muted pad">Загрузка товаров…</p>';
    const { data, error } = await sb
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('id', { ascending: true });

    if (error) {
      pListEl.innerHTML = `<p class="err pad">Ошибка загрузки товаров: ${esc(error.message)}</p>`;
      return;
    }
    products = data || [];
    renderCategoryOptions();
    renderProducts();
  }

  function renderProducts() {
    const query     = qInput.value.trim().toLowerCase();
    const catFilter = fCatSel.value;
    const stFilter  = fStatSel.value;

    const filtered = products.filter((p) => {
      if (query && !String(p.title || '').toLowerCase().includes(query)) return false;
      if (catFilter === 'sale') {
        if (!isProductOnSale(p)) return false;
      } else if (catFilter === '__orphan') {
        if (CAT_MAP[p.category]) return false;
      } else if (catFilter && p.category !== catFilter) {
        return false;
      }
      if (stFilter && p.status !== stFilter) return false;
      return true;
    });

    pCountEl.textContent = `Показано: ${filtered.length} из ${products.length}`;

    if (!filtered.length) {
      pListEl.innerHTML = '<div class="card pad muted">Товаров по выбранным условиям нет.</div>';
      return;
    }

    pListEl.innerHTML = filtered.map((p) => {
      const isHidden = p.status === 'hidden';
      const thumb = p.image_url
        ? `<img src="${esc(p.image_url)}" alt="${esc(p.title)}" loading="lazy">`
        : 'Нет фото';
      const autoLabel = p.auto_preorder ? ' • авто под заказ' : '';
      const hasOld = p.old_price != null && p.old_price !== '' && Number(p.old_price) > Number(p.price);
      const isSale = isProductOnSale(p);

      return `
        <div class="row ${isHidden ? 'st--hidden' : ''}" data-id="${p.id}">
          <div class="row__img">${thumb}</div>
          <div class="row__main">
            <div>
              <b>${esc(p.title)}</b>
              ${p.is_hit ? '<span class="tag">ХИТ</span>' : ''}
              ${isSale ? '<span class="tag tag--sale" style="background:#7e1f35;color:#fff">СКИДКА</span>' : ''}
            </div>
            <span class="muted small">${esc(p.category === 'sale' ? 'Категория не выбрана (старое «Скидки») — откройте и выберите' : (CAT_MAP[p.category] || (p.category ? p.category + ' (категория удалена)' : 'без категории')))}${p.description ? ' • ' + esc(p.description) : ''}</span>
          </div>
          <div class="mini">
            <b style="color:var(--ink);font-size:14px">${fmtPrice(p.price)}${hasOld ? `<s style="margin-left:6px;font-weight:400;font-size:12px;color:#8a8a8a">${fmtPrice(p.old_price)}</s>` : ''}</b>
            <span>Остаток: ${Number(p.stock)} шт.</span>
          </div>
          <div class="mini">
            <b style="color:var(--ink)">${esc(PROD_ST_MAP[p.status] || p.status)}</b>
            <span>Порядок: ${Number(p.sort_order)}${autoLabel}</span>
          </div>
          <div class="row__act">
            <button class="btn btn--ghost" type="button" data-edit>Изменить</button>
            <button class="btn btn--danger" type="button" data-del>Удалить</button>
          </div>
        </div>
      `;
    }).join('');
  }

  qInput.addEventListener('input', renderProducts);
  fCatSel.addEventListener('change', renderProducts);
  fStatSel.addEventListener('change', renderProducts);

  function revokePreviewUrl() {
    if (previewObjUrl) {
      URL.revokeObjectURL(previewObjUrl);
      previewObjUrl = null;
    }
  }

  function updatePhotoPreview(src) {
    if (src) {
      efPrev.innerHTML = `<img src="${esc(src)}" alt="Превью">`;
      efRemove.hidden = false;
    } else {
      efPrev.textContent = 'Нет фото';
      efRemove.hidden = true;
    }
  }

  function syncEditorStatusPreview() {
    const stock = Number(efStock.value);
    const auto  = efAuto.checked;
    if (efStatus.value === 'in_stock' && stock <= 0) {
      efStatus.value = auto ? 'preorder' : 'out_of_stock';
    } else if (efStatus.value === 'preorder' && auto && stock > 0) {
      efStatus.value = 'in_stock';
    }
  }

  efStock.addEventListener('input', syncEditorStatusPreview);
  efAuto.addEventListener('change', syncEditorStatusPreview);

  efSale.addEventListener('change', () => {
    if (!efSale.checked) efOldPrice.value = '';
  });
  function ensureLegacyCategoryOption(slug) {
    const old = efCat.querySelector('option[data-legacy]');
    if (old) old.remove();
    if (!slug) return;
    if (CAT_MAP[slug] && slug !== 'sale') return;
    const o = document.createElement('option');
    o.value = slug;
    o.textContent = slug === 'sale'
      ? 'Скидки (старая категория — смените)'
      : slug + ' (категория удалена — смените)';
    o.dataset.legacy = '1';
    efCat.appendChild(o);
  }
  efOldPrice.addEventListener('input', () => {
    const raw  = efOldPrice.value.trim();
    const oldP = Number(raw);
    const curP = Number(efPrice.value);
    if (raw !== '' && !Number.isNaN(oldP) && oldP > curP) {
      efSale.checked = true;
    }
  });

  function openEditor(product = null) {
    revokePreviewUrl();
    pendingFile = null;
    efFile.value = '';
    setEditorError('');

    ensureLegacyCategoryOption(product ? product.category : null);

    if (product) {
      editingId = product.id;
      eTitle.textContent = `Редактировать товар #${product.id}`;
      efTitle.value    = product.title || '';
      efDesc.value     = product.description || '';
      efLong.value     = product.long_description || '';
      efPrice.value    = Number(product.price ?? 0);
      efOldPrice.value = product.old_price != null && product.old_price !== '' ? Number(product.old_price) : '';
      efStock.value    = Number(product.stock ?? 0);
      efCat.value      = product.category;
      if (efCat.value !== product.category) efCat.selectedIndex = 0;
      efStatus.value   = PROD_ST_MAP[product.status] ? product.status : 'in_stock';
      efSort.value     = Number(product.sort_order ?? 0);
      efAuto.checked   = !!product.auto_preorder;
      efHit.checked    = !!product.is_hit;
      efSale.checked   = isProductOnSale(product);
      efImgUrl.value   = product.image_url || '';
      updatePhotoPreview(product.image_url || '');
    } else {
      editingId = null;
      const maxSort = products.reduce((m, p) => Math.max(m, Number(p.sort_order) || 0), 0);
      eTitle.textContent = 'Новый товар';
      editForm.reset();
      efPrice.value    = 0;
      efOldPrice.value = '';
      efStock.value    = 10;
      efCat.selectedIndex = 0;
      efStatus.value   = 'in_stock';
      efSort.value     = maxSort + 10;
      efAuto.checked   = false;
      efHit.checked    = false;
      efSale.checked   = false;
      efImgUrl.value   = '';
      updatePhotoPreview('');
    }

    editor.showModal();
  }

  function closeEditor() {
    revokePreviewUrl();
    pendingFile = null;
    setEditorError('');
    editor.close();
  }

  $('#add').addEventListener('click', () => openEditor(null));
  $('#efCancel').addEventListener('click', closeEditor);
  editor.addEventListener('close', () => {
    revokePreviewUrl();
    pendingFile = null;
    setEditorError('');
  });

  efFile.addEventListener('change', () => {
    const file = efFile.files && efFile.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setEditorError('Выберите файл изображения (JPG, PNG, WebP)');
      efFile.value = '';
      return;
    }
    setEditorError('');
    revokePreviewUrl();
    pendingFile = file;
    previewObjUrl = URL.createObjectURL(file);
    updatePhotoPreview(previewObjUrl);
  });

  efImgUrl.addEventListener('input', () => {
    const url = efImgUrl.value.trim();
    if (url) {
      pendingFile = null;
      efFile.value = '';
      revokePreviewUrl();
      updatePhotoPreview(url);
    } else if (!pendingFile) {
      updatePhotoPreview('');
    }
  });

  efRemove.addEventListener('click', () => {
    pendingFile = null;
    efFile.value = '';
    efImgUrl.value = '';
    revokePreviewUrl();
    updatePhotoPreview('');
  });

  async function compressImage(file, maxSide = 1200, quality = 0.85) {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      const url = URL.createObjectURL(file);
      i.onload = () => { URL.revokeObjectURL(url); resolve(i); };
      i.onerror = (err) => { URL.revokeObjectURL(url); reject(err); };
      i.src = url;
    });

    let { width, height } = img;
    if (width > maxSide || height > maxSide) {
      if (width >= height) {
        height = Math.round((height * maxSide) / width);
        width = maxSide;
      } else {
        width = Math.round((width * maxSide) / height);
        height = maxSide;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (!blob) throw new Error('Не удалось обработать изображение');
    return blob;
  }

  async function uploadProductImage(file) {
    const blob = await compressImage(file, 1200, 0.85);
    const rand = Math.random().toString(36).slice(2, 8);
    const path = `products/${Date.now()}-${rand}.jpg`;

    const { error: upErr } = await sb.storage
      .from(STORAGE_BUCKET)
      .upload(path, blob, { contentType: 'image/jpeg', upsert: false });

    if (upErr) throw upErr;

    const { data } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    return data.publicUrl;
  }

  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    setEditorError('');

    const title = efTitle.value.trim();
    if (!title) {
      setEditorError('Введите название товара');
      efTitle.focus();
      return;
    }

    const price       = Number(efPrice.value);
    const oldPriceRaw = efOldPrice.value.trim().replace(',', '.');
    let oldPrice      = oldPriceRaw === '' ? null : Number(oldPriceRaw);
    const stock       = Math.max(0, Math.floor(Number(efStock.value) || 0));
    const sortOrder   = Math.floor(Number(efSort.value) || 0);

    if (Number.isNaN(price) || price < 0) {
      setEditorError('Укажите корректную цену');
      return;
    }
    if (oldPrice !== null && (Number.isNaN(oldPrice) || oldPrice <= price)) {
      setEditorError('Старая цена должна быть больше текущей (либо оставьте поле пустым)');
      efOldPrice.focus();
      return;
    }

    const isSale = efSale.checked || oldPrice !== null;
    if (!isSale) oldPrice = null;
    if (efCat.value === 'sale') {
      setEditorError('У товара старая категория «Скидки», из-за неё он не виден в своей категории. Выберите настоящую категорию (например, «Рум спреи») — скидка сохранится отдельно, галочкой.');
      efCat.focus();
      return;
    }

    efSave.disabled = true;
    try {
      let imageUrl = efImgUrl.value.trim() || null;
      if (pendingFile) {
        imageUrl = await uploadProductImage(pendingFile);
      }

      const payload = {
        title,
        description:      efDesc.value.trim(),
        long_description: efLong.value.trim(),
        price,
        old_price:        oldPrice,
        stock,
        category:         efCat.value,
        status:           efStatus.value,
        sort_order:       sortOrder,
        auto_preorder:    efAuto.checked,
        is_hit:           efHit.checked,
        is_sale:          isSale,
        image_url:        imageUrl,
      };

      console.log('[Cozy Admin v6] Отправляем в Supabase:', payload);

      let saved;
      if (editingId !== null) {
        const { data, error } = await sb
          .from('products')
          .update(payload)
          .eq('id', editingId)
          .select()
          .single();
        if (error) throw error;
        saved = data;
        products = products.map((p) => (p.id === editingId ? saved : p));
      } else {
        const { data, error } = await sb
          .from('products')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        saved = data;
        products.push(saved);
      }

      console.log('[Cozy Admin v6] Вернулось из Supabase:', saved);

      products.sort((a, b) => (a.sort_order - b.sort_order) || (a.id - b.id));
      renderProducts();

      const savedOld = saved.old_price == null ? null : Number(saved.old_price);
      if (!!saved.is_sale !== payload.is_sale || savedOld !== payload.old_price) {
        throw new Error('база вернула is_sale=' + saved.is_sale + ', old_price=' + saved.old_price +
          ' вместо ' + payload.is_sale + ' / ' + payload.old_price +
          '. Значит, в Supabase что-то перезаписывает поля (триггер) — выполни supabase-sale.sql, шаг 1.');
      }

      showToast(editingId !== null ? 'Товар обновлён' : 'Товар создан');
      closeEditor();
    } catch (err) {
      console.error(err);
      const msg = err && err.message ? err.message : String(err);
      setEditorError('Ошибка сохранения: ' + msg);
      showToast('Ошибка сохранения: ' + msg, true);
    } finally {
      efSave.disabled = false;
    }
  });

  pListEl.addEventListener('click', async (e) => {
    const row = e.target.closest('.row');
    if (!row) return;
    const id = Number(row.dataset.id);
    const product = products.find((p) => p.id === id);
    if (!product) return;

    if (e.target.closest('[data-edit]')) {
      openEditor(product);
      return;
    }

    if (e.target.closest('[data-del]')) {
      if (!confirm(`Удалить товар «${product.title}»? Это действие нельзя отменить.`)) return;
      const btn = e.target.closest('[data-del]');
      btn.disabled = true;
      try {
        const { error } = await sb.from('products').delete().eq('id', id);
        if (error) throw error;
        products = products.filter((p) => p.id !== id);
        renderProducts();
        showToast('Товар удалён');
      } catch (err) {
        console.error(err);
        showToast('Не удалось удалить товар: ' + (err.message || err), true);
        btn.disabled = false;
      }
    }
  });

  async function loadOrders() {
    oListEl.innerHTML = '<p class="muted pad">Загрузка заказов…</p>';
    const { data, error } = await sb
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      oListEl.innerHTML = `<p class="err pad">Ошибка загрузки заказов: ${esc(error.message)}</p>`;
      return;
    }
    orders = data || [];
    updateNewBadge();
    renderOrders();
  }

  function updateNewBadge() {
    const count = orders.filter((o) => o.status === 'new').length;
    newBadge.hidden = count === 0;
    newBadge.textContent = String(count);
  }

  function renderOrders() {
    const stFilter = oStatSel.value;
    const filtered = stFilter ? orders.filter((o) => o.status === stFilter) : orders;

    oCountEl.textContent = `Заказов: ${filtered.length} из ${orders.length}`;

    if (!filtered.length) {
      oListEl.innerHTML = '<div class="card pad muted">Заказов пока нет.</div>';
      return;
    }

    oListEl.innerHTML = filtered.map((o) => {
      const items = Array.isArray(o.items) ? o.items : [];
      const itemsHtml = items.length
        ? items.map((it) => {
            const title = it.title || it.name || `Товар #${it.id ?? ''}`;
            const qty = Number(it.qty ?? it.quantity ?? 1);
            const price = it.price != null ? ` — ${fmtPrice(Number(it.price) * qty)}` : '';
            return `<li>${esc(title)} × ${qty}${price}</li>`;
          }).join('')
        : '<li>Состав не указан</li>';

      const statusOptions = ORDER_STATUSES.map((s) =>
        `<option value="${s.value}" ${o.status === s.value ? 'selected' : ''}>${esc(s.label)}</option>`
      ).join('');

      const deliveryLabel = DELIVERY_MAP[o.delivery_service] || o.delivery_service || 'Не указана';
      const addressParts  = [o.city, o.address].filter(Boolean).join(', ');
      const confirmBtn    = o.status === 'new'
        ? '<button type="button" class="btn" data-confirm-paid>Подтвердить оплату</button>'
        : '';

      return `
        <article class="card order" data-order-id="${o.id}">
          <div class="order__head">
            <b>Заказ #${o.id}</b>
            <span class="muted small">${esc(fmtDate(o.created_at))}</span>
            <select class="order__status" data-order-status aria-label="Статус заказа #${o.id}">
              ${statusOptions}
            </select>
            ${confirmBtn}
            <b class="order__sum">${fmtPrice(o.total_price)}</b>
          </div>

          <div class="order__grid">
            <div>
              <div class="mini">Покупатель</div>
              <div><b>${esc(o.customer_name || 'Без имени')}</b></div>
              <div>Тел: ${esc(o.customer_phone || '—')}</div>
              ${o.customer_contact ? `<div>Контакт: ${esc(o.customer_contact)}</div>` : ''}
            </div>

            <div>
              <div class="mini">Доставка</div>
              <div><b>${esc(deliveryLabel)}</b></div>
              <div>${esc(addressParts || 'Адрес не указан')}</div>
              ${o.stock_deducted ? '<div class="muted small">Остатки со склада списаны</div>' : ''}
            </div>

            <div>
              <div class="mini">Состав заказа</div>
              <ul class="order__items">${itemsHtml}</ul>
            </div>
          </div>

          ${o.comment ? `<div class="order__note"><b>Комментарий:</b> ${esc(o.comment)}</div>` : ''}
        </article>
      `;
    }).join('');
  }

  async function updateOrderStatus(orderId, nextStatus, controlEl) {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const prevStatus = order.status;

    if (controlEl) controlEl.disabled = true;
    try {
      const { data, error } = await sb
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId)
        .select()
        .single();

      if (error) throw error;
      orders = orders.map((o) => (o.id === orderId ? data : o));
      updateNewBadge();
      renderOrders();

      if (nextStatus === 'paid') {
        await loadProducts();
        showToast(`Оплата заказа #${orderId} подтверждена, остатки обновлены`);
      } else {
        showToast(`Статус заказа #${orderId} обновлён`);
      }
    } catch (err) {
      console.error(err);
      if (controlEl && controlEl.tagName === 'SELECT') controlEl.value = prevStatus;
      showToast('Не удалось обновить статус: ' + (err.message || err), true);
    } finally {
      if (controlEl) controlEl.disabled = false;
    }
  }

  oStatSel.addEventListener('change', renderOrders);
  $('#oRefresh').addEventListener('click', loadOrders);

  oListEl.addEventListener('change', (e) => {
    const select = e.target.closest('[data-order-status]');
    if (!select) return;
    const orderId = Number(select.closest('.order').dataset.orderId);
    updateOrderStatus(orderId, select.value, select);
  });

  oListEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-confirm-paid]');
    if (!btn) return;
    const orderId = Number(btn.closest('.order').dataset.orderId);
    updateOrderStatus(orderId, 'paid', btn);
  });

  async function loadReviews() {
    rListEl.innerHTML = '<p class="muted pad">Загрузка отзывов…</p>';
    const { data, error } = await sb
      .from('reviews')
      .select('*')
      .order('is_approved', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      rListEl.innerHTML = `<p class="err pad">Ошибка загрузки отзывов: ${esc(error.message)}</p>`;
      return;
    }
    reviews = data || [];
    updateRevBadge();
    renderReviews();
  }

  function updateRevBadge() {
    const pending = reviews.filter((r) => !r.is_approved).length;
    revBadge.hidden = pending === 0;
    revBadge.textContent = String(pending);
  }

  function renderReviews() {
    const st = rStatSel.value;
    const filtered = reviews.filter((r) => {
      if (st === 'pending') return !r.is_approved;
      if (st === 'approved') return !!r.is_approved;
      return true;
    });

    rCountEl.textContent = `Отзывов: ${filtered.length} из ${reviews.length}`;

    if (!filtered.length) {
      rListEl.innerHTML = '<div class="card pad muted">Отзывов в этом разделе нет.</div>';
      return;
    }

    rListEl.innerHTML = filtered.map((r) => `
      <article class="card order" data-review-id="${r.id}">
        <div class="order__head">
          <b>${esc(r.author_name)}</b>
          <span class="muted small">${esc(fmtDate(r.created_at))}</span>
          <span class="tag" style="background:${r.is_approved ? 'var(--ok)' : '#c8962e'}">
            ${r.is_approved ? 'Опубликован' : 'На модерации'}
          </span>
          <div class="row__act" style="margin-left:auto">
            ${r.is_approved
              ? '<button type="button" class="btn btn--ghost" data-rev-toggle="false">Скрыть</button>'
              : '<button type="button" class="btn" data-rev-toggle="true">Одобрить</button>'
            }
            <button type="button" class="btn btn--danger" data-rev-del>Удалить</button>
          </div>
        </div>
        <p>${esc(r.text)}</p>
      </article>
    `).join('');
  }

  rStatSel.addEventListener('change', renderReviews);
  $('#rRefresh').addEventListener('click', loadReviews);

  rListEl.addEventListener('click', async (e) => {
    const card = e.target.closest('[data-review-id]');
    if (!card) return;
    const id = Number(card.dataset.reviewId);

    const toggleBtn = e.target.closest('[data-rev-toggle]');
    if (toggleBtn) {
      const nextApproved = toggleBtn.dataset.revToggle === 'true';
      toggleBtn.disabled = true;
      try {
        const { data, error } = await sb
          .from('reviews')
          .update({ is_approved: nextApproved })
          .eq('id', id)
          .select()
          .single();
        if (error) throw error;
        reviews = reviews.map((r) => (r.id === id ? data : r));
        updateRevBadge();
        renderReviews();
        showToast(nextApproved ? 'Отзыв опубликован на сайте' : 'Отзыв скрыт');
      } catch (err) {
        console.error(err);
        showToast('Ошибка обновления отзыва: ' + (err.message || err), true);
        toggleBtn.disabled = false;
      }
      return;
    }

    const delBtn = e.target.closest('[data-rev-del]');
    if (delBtn) {
      if (!confirm('Удалить этот отзыв?')) return;
      delBtn.disabled = true;
      try {
        const { error } = await sb.from('reviews').delete().eq('id', id);
        if (error) throw error;
        reviews = reviews.filter((r) => r.id !== id);
        updateRevBadge();
        renderReviews();
        showToast('Отзыв удалён');
      } catch (err) {
        console.error(err);
        showToast('Не удалось удалить отзыв: ' + (err.message || err), true);
        delBtn.disabled = false;
      }
    }
  });

  (async () => {
    try {
      const { data, error } = await sb.auth.getSession();
      if (error) throw error;
      await applySession(data.session);
    } catch (err) {
      console.error(err);
      showLogin('Ошибка инициализации: ' + (err.message || err));
    }
  })();
});