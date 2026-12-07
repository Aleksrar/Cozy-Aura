'use strict';

const SITE_CONFIG = {
  social: {
    tg: 'https://t.me/cozyauracandle',
    wa: 'https://wa.me/79151510810',
    ig: 'https://www.instagram.com/ccozy.auraa?jplx=MXVxNTYyNG8wMHRhdQ==',
    personal: 'https://t.me/ALEKSRAAR',
  },
  freeShippingFrom: 5000,
  deliveryPrices: { yandex: 249, ozon: 179, pickup: 0 },
  pickupCity: 'Серпухов',
  pickupAddress: 'г. Серпухов, ул. Новая, 12А',
  promo: { code: 'ДИСКО', percent: 10, minSubtotal: 3500 },
};

document.addEventListener('DOMContentLoaded', () => {

  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const isTouch = window.matchMedia('(hover: none)').matches || 'ontouchstart' in window;
  const fmtPrice = (n) => Number(n || 0).toLocaleString('ru-RU') + ' ₽';
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  $$('[data-social]').forEach((el) => {
    const key = el.dataset.social;
    if (SITE_CONFIG.social[key]) el.href = SITE_CONFIG.social[key];
  });

  const toast = $('#toast');
  let toastTimer = null;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2700);
  }

  const cfg = window.SUPABASE_CONFIG;
  const sbConfigured = !!(cfg && window.supabase && !String(cfg.url || '').includes('ВСТАВЬ'));
  const sb = sbConfigured ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;

  const CATEGORIES = [
    { slug: 'all',            label: 'ВСЕ' },
    { slug: 'aroma-candles',  label: 'Арома свечи' },
    { slug: 'aroma-melts',    label: 'Арома мелтсы' },
    { slug: 'body-creams',    label: 'Кремы для тела' },
    { slug: 'body-oils',      label: 'Масла для тела' },
    { slug: 'bath-salt',      label: 'Соль для ванны' },
    { slug: 'body-scrubs',    label: 'Скрабы для тела' },
    { slug: 'mists',          label: 'Мисты' },
    { slug: 'room-sprays',    label: 'Рум спреи' },
    { slug: 'perfumes',       label: 'Парфюмы' },
    { slug: 'new-year-sets',  label: 'Новогодние наборы' },
    { slug: 'sale',           label: 'Скидки' },
  ];

  const FALLBACK_PRODUCTS = [
    { id: 1,  name: 'Арома свеча «Тёплая ваниль»',     desc: 'Соевый воск, деревянный фитиль, 40 ч',  longDesc: 'Уютная соевая свеча с мягким ароматом мадагаскарской ванили и топленого молока. Потрескивает при горении.', price: 1150, oldPrice: 1390, isSale: true, category: 'aroma-candles',  hit: true,  image: '' },
    { id: 2,  name: 'Арома свеча «Инжир и кедр»',     desc: 'Кокосовый воск, 200 мл',                longDesc: 'Свежий зелёный инжир в сочетании с тёплой древесной базой кедра и сандала.', price: 1290, oldPrice: null, isSale: false, category: 'aroma-candles',  hit: false, image: '' },
    { id: 3,  name: 'Арома мелтсы «Пряный глинтвейн»', desc: 'Набор 8 сердечек для аромалампы',       longDesc: 'Плитки из соевого воска без фитиля: тают в аромалампе, наполняя комнату ароматом корицы и апельсина.', price: 490, oldPrice: null, isSale: false, category: 'aroma-melts',    hit: true,  image: '' },
    { id: 4,  name: 'Арома мелтсы «Лавандовый сон»',   desc: 'Прованская лаванда и шалфей',           longDesc: 'Нежная расслабляющая композиция для вечернего отдыха. Одного кубика хватает до 10 часов ароматизации.', price: 450, oldPrice: null, isSale: false, category: 'aroma-melts',    hit: false, image: '' },
    { id: 7,  name: 'Взбитый крем «Миндальное молоко»',desc: 'Масло ши и сладкого миндаля, 200 мл',   longDesc: 'Воздушный крем-баттер тает на коже, глубоко питает после душа и не оставляет липкости.', price: 1350, oldPrice: null, isSale: false, category: 'body-creams',    hit: true,  image: '' },
    { id: 8,  name: 'Крем для тела «Кашемир»',         desc: 'Шёлковая текстура, 200 мл',             longDesc: 'Увлажняющий крем с лёгким пудрово-мускусным шлейфом и пантенолом.', price: 1250, oldPrice: null, isSale: false, category: 'body-creams',    hit: false, image: '' },
    { id: 9,  name: 'Сухое масло для тела «Сияние»',   desc: 'С мелким золотистым шиммером, 100 мл',  longDesc: 'Смесь масел виноградной косточки и жожоба. Быстро впитывается и подчёркивает загар.', price: 1490, oldPrice: null, isSale: false, category: 'body-oils',      hit: true,  image: '' },
    { id: 10, name: 'Масло для тела «Нероли»',         desc: 'Питательный уход после ванны, 100 мл',  longDesc: 'Натуральное масло с нежным цветочным ароматом апельсинового цвета.', price: 1390, oldPrice: null, isSale: false, category: 'body-oils',      hit: false, image: '' },
    { id: 11, name: 'Соль для ванны «Морская роза»',   desc: 'Английская соль Эпсома, 450 г',         longDesc: 'Снимает усталость после долгого дня, смягчает воду, лепестки дамасской розы внутри.', price: 750, oldPrice: null, isSale: false, category: 'bath-salt',      hit: false, image: '' },
    { id: 12, name: 'Соль для ванны «Эвкалипт»',       desc: 'С эфирным маслом и глиной, 450 г',      longDesc: 'Освежающая спа-процедура дома для восстановления сил и лёгкого дыхания.', price: 790, oldPrice: null, isSale: false, category: 'bath-salt',      hit: true,  image: '' },
    { id: 13, name: 'Сахарный скраб «Кофе и кокос»',   desc: 'Тростниковый сахар, 250 г',             longDesc: 'Бережно обновляет кожу и оставляет её бархатистой за счёт натуральных масел.', price: 980, oldPrice: null, isSale: false, category: 'body-scrubs',    hit: true,  image: '' },
    { id: 14, name: 'Соляной скраб «Грейпфрут»',       desc: 'Тонизирующий эффект, 250 г',            longDesc: 'Бодрящий цитрусовый скраб с мелкой морской солью и маслом авокадо.', price: 950, oldPrice: null, isSale: false, category: 'body-scrubs',    hit: false, image: '' },
    { id: 15, name: 'Мист для тела «Персиковый чай»',  desc: 'Лёгкая дымка с алоэ вера, 100 мл',      longDesc: 'Освежает кожу в течение дня и окутывает сочным фруктово-чайным ароматом.', price: 890, oldPrice: null, isSale: false, category: 'mists',          hit: false, image: '' },
    { id: 16, name: 'Шиммер-мист «Солнечный бриз»',    desc: 'Увлажнение и деликатный блеск, 100 мл', longDesc: 'Лёгкий спрей с ароматом кокосовой воды и белых цветов.', price: 990, oldPrice: null, isSale: false, category: 'mists',          hit: true,  image: '' },
    { id: 17, name: 'Рум спрей «Свежее бельё»',        desc: 'Для комнат и текстиля, 100 мл',         longDesc: 'Не оставляет пятен на шторах и подушках. Дарит ощущение проветренной утренней комнаты.', price: 850, oldPrice: null, isSale: false, category: 'room-sprays',    hit: true,  image: '' },
    { id: 18, name: 'Рум спрей «Хвойный лес»',         desc: 'Пихта, мох и кедр, 100 мл',             longDesc: 'Глубокий лесной аромат, который моментально создаёт атмосферу загородного дома.', price: 890, oldPrice: null, isSale: false, category: 'room-sprays',    hit: false, image: '' },
    { id: 19, name: 'Парфюм «Cozy Amber»',             desc: 'Масляный роллер 10 мл / спрей 30 мл',   longDesc: 'Тёплый шлейфовый аромат амбры, бобов тонка и жжёного сахара. Стойкость до 8 часов.', price: 1890, oldPrice: null, isSale: false, category: 'perfumes',       hit: true,  image: '' },
    { id: 20, name: 'Парфюм «Белый чай»',              desc: 'Свежий унисекс, 30 мл',                 longDesc: 'Чистый, интеллигентный аромат бергамота, белого чая и мягкого мускуса.', price: 1950, oldPrice: null, isSale: false, category: 'perfumes',       hit: false, image: '' },
    { id: 21, name: 'Новогодний набор «Тёплый вечер»', desc: 'Свеча + мелтсы + рум спрей + открытка', longDesc: 'Готовый подарочный бокс в праздничной упаковке с шёлковой лентой.', price: 2490, oldPrice: 2890, isSale: true, category: 'new-year-sets',  hit: true,  image: '' },
    { id: 22, name: 'Новогодний набор «Домашний SPA»', desc: 'Крем + скраб + соль для ванны + свеча', longDesc: 'Большой зимний набор для полноценного ухода и расслабления в праздничные каникулы.', price: 3690, oldPrice: null, isSale: false, category: 'new-year-sets',  hit: true,  image: '' },
  ];

  let catalogStatus = 'loading';
  let catalogError  = '';
  let PRODUCTS      = [];
  const MAX_PREORDER_QTY = 20;

  const fromRow = (r) => ({
    id: Number(r.id),
    name: r.title,
    desc: r.description || '',
    longDesc: r.long_description || r.description || '',
    price: Number(r.price),
    oldPrice: r.old_price != null && r.old_price !== '' ? Number(r.old_price) : null,
    isSale: !!r.is_sale,
    category: r.category,
    hit: !!r.is_hit,
    image: r.image_url || '',
    stock: Number(r.stock) || 0,
    status: r.status,
    autoPreorder: !!r.auto_preorder,
  });

  const isOnSale = (p) => !!(p && (p.isSale || p.category === 'sale' || (p.oldPrice != null && p.oldPrice > p.price)));

  const effStatus = (p) => (p.status === 'in_stock' && p.stock != null && p.stock <= 0)
    ? (p.autoPreorder ? 'preorder' : 'out_of_stock')
    : p.status;

  const maxQty = (p) => {
    if (!p) return 0;
    const st = effStatus(p);
    if (st === 'preorder') return MAX_PREORDER_QTY;
    if (st === 'in_stock') return p.stock == null ? 99 : p.stock;
    return 0;
  };
  const canBuy = (p) => maxQty(p) > 0;

  function stockInfo(p) {
    const st = effStatus(p);
    if (st === 'preorder') return { cls: 'is-preorder', text: 'Под заказ (+2–3 дня к сроку)' };
    if (st === 'out_of_stock') return { cls: 'is-later', text: 'Будет позже' };
    if (p.stock == null) return null;
    return { cls: p.stock <= 3 ? 'is-low' : '', text: `В наличии: ${p.stock} шт.` };
  }

  function buyControl(p, inCart) {
    if (!canBuy(p)) return '<button type="button" class="btn btn--cart" disabled>Скоро в продаже</button>';
    return inCart ? qtyHTML(p.id, cart[p.id]) : '<button type="button" class="btn btn--cart" data-add>В корзину</button>';
  }

  function thumbHTML(p, label = 'Фото') {
    return p && p.image
      ? `<img class="photo-cover" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`
      : `<div class="placeholder" data-label="${esc(label)}"></div>`;
  }

  const PAGE_SIZE = 8;
  const state = { filter: 'all', page: 1 };

  let cart = {};
  try { cart = JSON.parse(localStorage.getItem('cozy-cart') || '{}'); } catch (e) { cart = {}; }

  let favorites = new Set();
  try { favorites = new Set(JSON.parse(localStorage.getItem('cozy-favs') || '[]')); } catch (e) {}

  let userProfile = null;
  let orders      = [];
  let reviews     = [];

  const cartBadge = $('#cartCount');
  const favBadge  = $('#favCount');

  function updateCartBadge(animate = false) {
    const total = Object.values(cart).reduce((s, q) => s + q, 0);
    cartBadge.hidden = total === 0;
    cartBadge.textContent = total;
    if (animate && total > 0) {
      cartBadge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 350 });
    }
  }

  function updateFavBadge(animate = false) {
    const total = favorites.size;
    favBadge.hidden = total === 0;
    favBadge.textContent = total;
    if (animate && total > 0) {
      favBadge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 350 });
    }
  }

  function saveCart() {
    localStorage.setItem('cozy-cart', JSON.stringify(cart));
    updateCartBadge(true);
  }
  function saveFavorites() {
    localStorage.setItem('cozy-favs', JSON.stringify([...favorites]));
    updateFavBadge(true);
  }

  updateCartBadge();
  updateFavBadge();

  function syncBodyLock() {
    const anyOpen =
      $('#sidebar').classList.contains('is-open') ||
      !$('#productModal').hidden ||
      !$('#cartDrawer').hidden ||
      !$('#favDrawer').hidden ||
      !$('#authModal').hidden ||
      !$('#paymentModal').hidden ||
      !$('#reviewModal').hidden;
    document.body.style.overflow = anyOpen ? 'hidden' : '';
  }

  const grid       = $('#catalogGrid');
  const pagination = $('#catalogPagination');

  function qtyHTML(id, qty) {
    const max = maxQty(PRODUCTS.find((p) => p.id === id));
    return `<div class="qty" data-qty="${id}">
      <button type="button" data-dec aria-label="Уменьшить">&minus;</button>
      <span>${qty}</span>
      <button type="button" data-inc aria-label="Увеличить" ${qty >= max ? 'disabled' : ''}>+</button>
    </div>`;
  }

  function cardHTML(p) {
    const inCart = !!cart[p.id];
    const isFav = favorites.has(p.id);
    const info = stockInfo(p);
    const later = effStatus(p) === 'out_of_stock';
    const onSale = isOnSale(p) && !later;
    const hasOldPrice = p.oldPrice != null && p.oldPrice > p.price;
    const photo = p.image
      ? `<img class="product-card__img" src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy">`
      : '<div class="placeholder placeholder--product" data-label="Фото товара"></div>';
    return `
      <article class="product-card ${later ? 'is-later' : ''}" data-id="${p.id}">
        <div class="product-card__media">
          ${photo}
          <button type="button" class="product-card__fav ${isFav ? 'is-fav' : ''}" data-fav aria-label="В избранное" aria-pressed="${isFav}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20s-7-4.5-9.2-9C1.3 8 3 4.8 6.3 4.8c2 0 3.4 1.1 4.2 2.3.8-1.2 2.2-2.3 4.2-2.3 3.3 0 5 3.2 3.5 6.2C19 15.5 12 20 12 20z"/></svg>
          </button>
          ${p.hit && !later ? '<span class="product-card__hit">ХИТ</span>' : ''}
          ${onSale ? '<span class="product-card__sale">Скидка</span>' : ''}
        </div>
        <h3 class="product-card__name">${esc(p.name)}</h3>
        <p class="product-card__desc">${esc(p.desc)}</p>
        ${info && !later ? `<span class="product-card__stock ${info.cls}">${info.text}</span>` : ''}
        <div class="product-card__row">
          <div class="price-box">
            <span class="product-card__price ${onSale ? 'is-sale' : ''}">${fmtPrice(p.price)}</span>
            ${hasOldPrice ? `<span class="price-old">${fmtPrice(p.oldPrice)}</span>` : ''}
          </div>
          ${buyControl(p, inCart)}
        </div>
        <button type="button" class="btn btn--more" data-more>Подробнее</button>
      </article>`;
  }

  function filteredProducts() {
    if (state.filter === 'all') return PRODUCTS;
    if (state.filter === 'sale') return PRODUCTS.filter(isOnSale);
    return PRODUCTS.filter((p) => p.category === state.filter);
  }

  function renderCatalog() {
    if (catalogStatus === 'loading') {
      grid.innerHTML = '<div class="catalog__empty is-loading">Загружаем каталог…</div>';
      pagination.innerHTML = '';
      return;
    }
    if (catalogStatus === 'error') {
      grid.innerHTML = `<div class="catalog__empty">Не удалось загрузить каталог.${catalogError ? `<small style="display:block;margin-top:8px;font-size:12px;opacity:.7">${esc(catalogError)}</small>` : ''}<br><button type="button" class="btn btn--cart" data-retry>Повторить</button></div>`;
      pagination.innerHTML = '';
      return;
    }
    const items = filteredProducts();
    const pages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    state.page = Math.min(state.page, pages);
    const slice = items.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE);

    grid.innerHTML = slice.length
      ? slice.map(cardHTML).join('')
      : '<div class="catalog__empty">В этой категории пока пусто.</div>';

    pagination.innerHTML =
      `<button type="button" class="pagination__arrow" data-page="prev" aria-label="Предыдущая страница" ${state.page === 1 ? 'disabled' : ''}>&larr;</button>` +
      Array.from({ length: pages }, (_, i) =>
        `<button type="button" class="pagination__num ${state.page === i + 1 ? 'is-active' : ''}" data-page="${i + 1}">${i + 1}</button>`
      ).join('') +
      `<button type="button" class="pagination__arrow" data-page="next" aria-label="Следующая страница" ${state.page === pages ? 'disabled' : ''}>&rarr;</button>`;
  }

  renderCatalog();

  function selectCategory(slug, scrollToCatalog = false) {
    state.filter = slug;
    state.page = 1;
    $$('.filter-word').forEach((w) => w.classList.toggle('is-active', w.dataset.filter === slug));
    $$('.cat-card').forEach((c) => c.classList.toggle('is-active', c.dataset.cat === slug));
    renderCatalog();

    if (scrollToCatalog) {
      const target = $('#catalog-products');
      const y = target.getBoundingClientRect().top + window.scrollY - headerH() - 14;
      window.scrollTo({ top: Math.max(y, 0), behavior: 'smooth' });
    }
  }

  $('#catalogFilters').addEventListener('click', (e) => {
    const word = e.target.closest('.filter-word');
    if (!word) return;
    selectCategory(word.dataset.filter, false);
  });

  $$('[data-goto-cat]').forEach((btn) => {
    btn.addEventListener('click', () => selectCategory(btn.dataset.gotoCat, true));
  });

  pagination.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-page]');
    if (!btn || btn.disabled) return;
    const pages = Math.max(1, Math.ceil(filteredProducts().length / PAGE_SIZE));
    if (btn.dataset.page === 'prev') state.page = Math.max(1, state.page - 1);
    else if (btn.dataset.page === 'next') state.page = Math.min(pages, state.page + 1);
    else state.page = Number(btn.dataset.page);
    renderCatalog();
    grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  function syncCardControl(id) {
    const card = grid.querySelector(`.product-card[data-id="${id}"]`);
    const p = PRODUCTS.find((x) => x.id === id);
    if (!card || !p) return;
    const ctrl = card.querySelector('.product-card__row').querySelector('.qty, [data-add], button[disabled]');
    if (ctrl) ctrl.outerHTML = buyControl(p, !!cart[id]);
  }

  function syncCardFav(id) {
    const card = grid.querySelector(`.product-card[data-id="${id}"]`);
    if (!card) return;
    const btn = card.querySelector('[data-fav]');
    const on = favorites.has(id);
    btn.classList.toggle('is-fav', on);
    btn.setAttribute('aria-pressed', String(on));
  }

  function toggleFavorite(id) {
    const on = !favorites.has(id);
    on ? favorites.add(id) : favorites.delete(id);
    saveFavorites();
    syncCardFav(id);
    if (modalProductId === id && !modal.hidden) refreshModalFavBtn();
    if (!$('#favDrawer').hidden) renderFavDrawer();
    showToast(on ? 'Добавлено в избранное' : 'Убрано из избранного');
  }

  function setCartQty(id, nextQty) {
    const max = maxQty(PRODUCTS.find((x) => x.id === id));
    if (nextQty > 0 && max === 0) { showToast('Этого товара пока нет в наличии'); nextQty = 0; }
    else if (nextQty > max) { showToast(`Доступно только ${max} шт.`); nextQty = max; }
    if (nextQty <= 0) delete cart[id];
    else cart[id] = nextQty;
    saveCart();
    syncCardControl(id);
    if (modalProductId === id && !modal.hidden) refreshModalCartBtn();
    if (!$('#cartDrawer').hidden) renderCartDrawer();
    if (!$('#favDrawer').hidden) renderFavDrawer();
  }

  grid.addEventListener('click', (e) => {
    if (e.target.closest('[data-retry]')) { loadCatalog(); return; }
    const card = e.target.closest('.product-card');
    if (!card) return;
    const id = Number(card.dataset.id);
    const product = PRODUCTS.find((p) => p.id === id);

    if (e.target.closest('[data-add]')) {
      setCartQty(id, 1);
      showToast('Товар добавлен в корзину');
      return;
    }
    const qtyBox = e.target.closest('.qty');
    if (qtyBox) {
      const delta = e.target.closest('[data-inc]') ? 1 : e.target.closest('[data-dec]') ? -1 : 0;
      if (delta) setCartQty(id, (cart[id] || 0) + delta);
      return;
    }
    if (e.target.closest('[data-fav]')) {
      const btn = e.target.closest('[data-fav]');
      btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 300 });
      toggleFavorite(id);
      return;
    }
    if (e.target.closest('[data-more]') && product) openModal(product);
  });

  const modal = $('#productModal');
  let modalProductId = null;

  function openModal(p) {
    modalProductId = p.id;
    $('#modalTitle').textContent = p.name;
    $('#modalDescription').textContent = p.longDesc;

    const onSale = isOnSale(p) && effStatus(p) !== 'out_of_stock';
    const hasOld = p.oldPrice != null && p.oldPrice > p.price;
    const modalPriceEl = $('#modalPrice');
    const modalOldEl   = $('#modalOldPrice');
    const modalSaleEl  = $('#modalSaleBadge');

    modalPriceEl.textContent = fmtPrice(p.price);
    modalPriceEl.classList.toggle('is-sale', onSale);
    if (modalOldEl) {
      modalOldEl.hidden = !hasOld;
      modalOldEl.textContent = hasOld ? fmtPrice(p.oldPrice) : '';
    }
    if (modalSaleEl) modalSaleEl.hidden = !onSale;

    const info = stockInfo(p);
    const stockEl = $('#modalStock');
    stockEl.className = 'product-card__stock ' + (info ? info.cls : '');
    stockEl.textContent = info ? info.text : '';
    const mi = $('#modalImage');
    mi.style.backgroundImage = p.image ? `url("${p.image.replace(/"/g, '%22')}")` : '';
    mi.classList.toggle('has-photo', !!p.image);
    const cat = CATEGORIES.find((c) => c.slug === p.category);
    $('#modalCategory').textContent = cat ? cat.label : '';
    refreshModalCartBtn();
    refreshModalFavBtn();
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    syncBodyLock();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    setTimeout(() => { modal.hidden = true; syncBodyLock(); }, 300);
  }

  function refreshModalCartBtn() {
    const p = PRODUCTS.find((x) => x.id === modalProductId);
    const old = $('#productModal .modal__row').querySelector('#modalCartBtn, #modalQty');
    if (!p || !old) return;
    old.outerHTML = buyControl(p, !!cart[p.id])
      .replace('<div class="qty"', '<div class="qty" id="modalQty"')
      .replace('<button type="button" class="btn btn--cart"', '<button type="button" class="btn btn--cart" id="modalCartBtn"');
  }

  function refreshModalFavBtn() {
    const btn = $('#modalFavBtn');
    const on = favorites.has(modalProductId);
    btn.classList.toggle('is-fav', on);
    btn.setAttribute('aria-pressed', String(on));
  }

  $('#productModal .modal__panel').addEventListener('click', (e) => {
    if (e.target.closest('#modalCartBtn')) {
      setCartQty(modalProductId, 1);
      showToast('Товар добавлен в корзину');
      return;
    }
    if (e.target.closest('#modalFavBtn')) {
      toggleFavorite(modalProductId);
      return;
    }
    const box = e.target.closest('.qty');
    if (box) {
      const delta = e.target.closest('[data-inc]') ? 1 : e.target.closest('[data-dec]') ? -1 : 0;
      if (delta) setCartQty(modalProductId, (cart[modalProductId] || 0) + delta);
    }
  });

  $$('[data-close-modal]').forEach((el) => el.addEventListener('click', closeModal));

  const cartDrawer   = $('#cartDrawer');
  const favDrawer    = $('#favDrawer');
  const paymentModal = $('#paymentModal');

  function openDrawer(drawerEl) {
    drawerEl.hidden = false;
    requestAnimationFrame(() => drawerEl.classList.add('is-open'));
    syncBodyLock();
  }
  function closeAllDrawers() {
    [cartDrawer, favDrawer].forEach((d) => {
      if (d.hidden) return;
      d.classList.remove('is-open');
      setTimeout(() => { d.hidden = true; syncBodyLock(); }, 320);
    });
  }

  $$('[data-close-drawer]').forEach((el) => el.addEventListener('click', closeAllDrawers));

  function openPaymentModal(orderId, totalSum) {
    $('#paymentOrderBadge').textContent = `Заказ #${orderId}`;
    $('#paymentAmount').textContent = fmtPrice(totalSum);
    paymentModal.hidden = false;
    requestAnimationFrame(() => paymentModal.classList.add('is-open'));
    syncBodyLock();
  }

  function closePaymentModal() {
    paymentModal.classList.remove('is-open');
    setTimeout(() => { paymentModal.hidden = true; syncBodyLock(); }, 300);
  }
  $$('[data-close-payment]').forEach((el) => el.addEventListener('click', closePaymentModal));
  $('#paymentDoneBtn')?.addEventListener('click', closePaymentModal);

  $('#copyPhoneBtn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('89151510810');
      showToast('Номер скопирован: 8 (915) 151-08-10');
    } catch (e) {
      showToast('Номер для перевода: 8 (915) 151-08-10');
    }
  });

  // ---------- Промокод и доставка ----------
  let promoApplied = false;

  const selectedDelivery = () => ($('input[name="delivery"]:checked') || {}).value || '';

  function cartEntries() {
    return Object.entries(cart)
      .map(([id, qty]) => ({ product: PRODUCTS.find((p) => p.id === Number(id)), qty }))
      .filter((item) => item.product && item.qty > 0);
  }

  function calcTotals(subtotal) {
    const promo = SITE_CONFIG.promo;
    const discount = promoApplied ? Math.round(subtotal * (promo.percent / 100)) : 0;
    const afterDiscount = subtotal - discount;
    const method = selectedDelivery();
    let delivery = null;
    if (method) {
      delivery = method === 'pickup' || afterDiscount >= SITE_CONFIG.freeShippingFrom
        ? 0
        : (SITE_CONFIG.deliveryPrices[method] ?? 0);
    }
    return { discount, afterDiscount, method, delivery, total: afterDiscount + (delivery || 0) };
  }

  function setPromoMsg(text, kind) {
    const el = $('#promoMsg');
    if (!text) { el.hidden = true; el.textContent = ''; el.className = 'promo-box__msg'; return; }
    el.hidden = false;
    el.textContent = text;
    el.className = 'promo-box__msg ' + (kind === 'ok' ? 'is-ok' : 'is-err');
  }

  function syncPromoUI() {
    const input = $('#promoInput');
    const btn = $('#applyPromoBtn');
    input.disabled = promoApplied;
    btn.textContent = promoApplied ? 'Убрать' : 'Применить';
    if (promoApplied) input.value = SITE_CONFIG.promo.code;
  }

  function resetPromo(msg, kind) {
    promoApplied = false;
    $('#promoInput').value = '';
    syncPromoUI();
    setPromoMsg(msg || '', kind);
  }

  function renderCartTotals(subtotal) {
    const { discount, afterDiscount, method, delivery, total } = calcTotals(subtotal);
    const threshold = SITE_CONFIG.freeShippingFrom;

    $('#shippingFill').style.width = `${Math.min(100, Math.round((afterDiscount / threshold) * 100))}%`;
    if (afterDiscount === 0) {
      $('#shippingText').textContent = `Бесплатная доставка при заказе от ${fmtPrice(threshold)}`;
    } else if (afterDiscount < threshold) {
      $('#shippingText').textContent = `До бесплатной доставки осталось ${fmtPrice(threshold - afterDiscount)}`;
    } else {
      $('#shippingText').textContent = 'Отлично! Для вас действует бесплатная доставка';
    }

    $('#cartSubtotal').textContent = fmtPrice(subtotal);

    $('#cartDiscountRow').hidden = !promoApplied;
    $('#cartDiscountLabel').textContent = `Скидка по промокоду (${SITE_CONFIG.promo.percent}%)`;
    $('#cartDiscount').textContent = `−${fmtPrice(discount)}`;

    const deliveryEl = $('#cartDelivery');
    if (!method) {
      deliveryEl.textContent = 'Не выбрана';
      deliveryEl.classList.add('is-muted');
    } else {
      deliveryEl.classList.remove('is-muted');
      deliveryEl.textContent = method === 'pickup'
        ? 'Бесплатно (самовывоз)'
        : (delivery === 0 ? 'Бесплатно' : fmtPrice(delivery));
    }
    $('#cartTotal').textContent = fmtPrice(total);
  }

  function renderCartDrawer() {
    const wrap = $('#cartItemsWrap');
    const footer = $('#cartFooter');
    const entries = cartEntries();
    const subtotal = entries.reduce((s, item) => s + item.product.price * item.qty, 0);

    if (promoApplied && subtotal < SITE_CONFIG.promo.minSubtotal) {
      const msg = `Скидка по промокоду ${SITE_CONFIG.promo.code} снята: сумма товаров меньше ${fmtPrice(SITE_CONFIG.promo.minSubtotal)}`;
      resetPromo(subtotal > 0 ? msg : '', 'err');
      if (subtotal > 0) showToast(msg);
    }

    renderCartTotals(subtotal);

    if (!entries.length) {
      footer.hidden = true;
      wrap.innerHTML = `
        <div class="drawer__empty">
          <p><strong>Ваша корзина пока пуста</strong></p>
          <span>Добавьте понравившиеся товары из каталога</span>
          <button type="button" class="btn btn--cart" id="emptyCartGoCatalog">Перейти в каталог</button>
        </div>`;
      return;
    }

    footer.hidden = false;
    wrap.innerHTML = entries.map(({ product: p, qty }) => `
      <div class="drawer-item" data-id="${p.id}">
        <div class="drawer-item__thumb">${thumbHTML(p, 'Фото')}</div>
        <div class="drawer-item__info">
          <div class="drawer-item__name">${esc(p.name)}</div>
          <div class="drawer-item__price">${fmtPrice(p.price)} × ${qty} = ${fmtPrice(p.price * qty)}</div>
        </div>
        <div class="drawer-item__actions">
          ${qtyHTML(p.id, qty)}
          <button type="button" class="drawer-item__del" data-remove-cart>Удалить</button>
        </div>
      </div>
    `).join('');

    if (userProfile && !$('#orderName').value) {
      $('#orderName').value = userProfile.name || '';
    }
  }

  // самовывоз: плавно скрываем адрес и снимаем required
  function syncDeliveryUI() {
    const pickup = selectedDelivery() === 'pickup';
    const box = $('#addressFields');
    box.classList.toggle('is-hidden', pickup);
    box.inert = pickup;
    $('#orderCity').required = !pickup;
    $('#orderAddress').required = !pickup;
  }

  $$('input[name="delivery"]').forEach((r) => r.addEventListener('change', () => {
    syncDeliveryUI();
    renderCartTotals(cartEntries().reduce((s, i) => s + i.product.price * i.qty, 0));
  }));

  async function checkPromoEligibility(subtotal) {
    const promo = SITE_CONFIG.promo;
    if (subtotal < promo.minSubtotal) {
      return `Промокод ${promo.code} действует при заказе от ${fmtPrice(promo.minSubtotal)}`;
    }
    if (!userProfile) return 'Войдите в профиль, чтобы применить промокод — он действует на первый заказ';
    if (sb) {
      const { count, error } = await sb
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userProfile.uid)
        .neq('status', 'canceled');
      if (error) return 'Не удалось проверить промокод, попробуйте ещё раз';
      if (count > 0) return `Промокод ${promo.code} действует только на первый заказ`;
    }
    return '';
  }

  $('#applyPromoBtn').addEventListener('click', async () => {
    if (promoApplied) {
      resetPromo('', '');
      renderCartDrawer();
      return;
    }
    const code = $('#promoInput').value.trim().toUpperCase();
    if (!code) { setPromoMsg('Введите промокод', 'err'); return; }
    if (code !== SITE_CONFIG.promo.code) { setPromoMsg('Такого промокода нет', 'err'); return; }

    const subtotal = cartEntries().reduce((s, i) => s + i.product.price * i.qty, 0);
    const btn = $('#applyPromoBtn');
    btn.disabled = true;
    try {
      const problem = await checkPromoEligibility(subtotal);
      if (problem) { setPromoMsg(problem, 'err'); return; }
      promoApplied = true;
      syncPromoUI();
      setPromoMsg(`Промокод ${SITE_CONFIG.promo.code} применён: −${SITE_CONFIG.promo.percent}% на товары`, 'ok');
      renderCartDrawer();
    } finally {
      btn.disabled = false;
    }
  });

  $('#promoInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); $('#applyPromoBtn').click(); }
  });

  $('#cartBtn').addEventListener('click', () => {
    renderCartDrawer();
    openDrawer(cartDrawer);
  });

  $('#cartItemsWrap').addEventListener('click', (e) => {
    if (e.target.closest('#emptyCartGoCatalog')) {
      closeAllDrawers();
      selectCategory(state.filter, true);
      return;
    }
    const itemEl = e.target.closest('.drawer-item');
    if (!itemEl) return;
    const id = Number(itemEl.dataset.id);

    if (e.target.closest('[data-remove-cart]')) {
      setCartQty(id, 0);
      return;
    }
    const box = e.target.closest('.qty');
    if (box) {
      const delta = e.target.closest('[data-inc]') ? 1 : e.target.closest('[data-dec]') ? -1 : 0;
      if (delta) setCartQty(id, (cart[id] || 0) + delta);
    }
  });

  $('#checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb) return showToast('База данных не подключена');

    if (!userProfile) {
      closeAllDrawers();
      setTimeout(() => openAuthModal(), 340);
      return showToast('Войдите или зарегистрируйтесь, чтобы оформить заказ');
    }

    const val = (sel) => $(sel).value.trim();
    const delivery = selectedDelivery();
    const entries = cartEntries();
    if (!entries.length) return;
    if (!delivery) return showToast('Выберите способ доставки или самовывоз');

    const btn = e.submitter;
    if (btn) btn.disabled = true;

    try {
      const ids = entries.map((i) => i.product.id);
      const { data: freshRows, error: freshErr } = await sb
        .from('products')
        .select('*')
        .in('id', ids);
      if (freshErr) throw freshErr;

      const freshMap = Object.fromEntries((freshRows || []).map((r) => [Number(r.id), fromRow(r)]));
      let adjusted = false;
      entries.forEach((item) => {
        const fresh = freshMap[item.product.id];
        if (!fresh || fresh.status === 'hidden') {
          delete cart[item.product.id];
          adjusted = true;
          return;
        }
        const allowed = maxQty(fresh);
        if (item.qty > allowed) {
          if (allowed <= 0) delete cart[item.product.id];
          else cart[item.product.id] = allowed;
          adjusted = true;
        }
      });

      if (adjusted) {
        PRODUCTS = PRODUCTS.map((p) => freshMap[p.id] || p);
        saveCart();
        renderCatalog();
        renderCartDrawer();
        showToast('Количество доступных товаров изменилось — проверьте корзину');
        return;
      }

      const subtotal = entries.reduce((sum, i) => sum + i.product.price * i.qty, 0);

      if (promoApplied) {
        const problem = await checkPromoEligibility(subtotal);
        if (problem) {
          resetPromo(problem, 'err');
          renderCartDrawer();
          showToast('Промокод больше не действует — проверьте итоговую сумму');
          return;
        }
      }
      const { discount, total } = calcTotals(subtotal);
      const isPickup = delivery === 'pickup';
      const orderComment = [
        val('#orderComment'),
        promoApplied ? `Промокод ${SITE_CONFIG.promo.code} (−${SITE_CONFIG.promo.percent}%): −${discount} ₽` : '',
      ].filter(Boolean).join(' | ');

      const orderPayload = {
        user_id: userProfile.uid,
        customer_name: val('#orderName'),
        customer_phone: val('#orderContact'),
        customer_contact: userProfile.contact,
        delivery_service: delivery,
        city: isPickup ? SITE_CONFIG.pickupCity : val('#orderCity'),
        address: isPickup ? SITE_CONFIG.pickupAddress : val('#orderAddress'),
        comment: orderComment,
        items: entries.map((i) => ({
          id: i.product.id,
          title: i.product.name,
          name: i.product.name,
          qty: i.qty,
          price: i.product.price,
        })),
        total_price: total,
        status: 'new',
      };

      const { data: createdOrder, error: insertErr } = await sb
        .from('orders')
        .insert(orderPayload)
        .select()
        .single();

      if (insertErr) throw insertErr;

      const oldIds = Object.keys(cart).map(Number);
      cart = {};
      saveCart();
      oldIds.forEach(syncCardControl);
      $('#checkoutForm').reset();
      syncDeliveryUI();
      resetPromo('', '');

      await loadUserOrders();
      renderCartDrawer();
      closeAllDrawers();

      setTimeout(() => openPaymentModal(createdOrder.id, createdOrder.total_price), 340);
    } catch (err) {
      console.error(err);
      showToast('Не удалось оформить заказ: ' + (err.message || 'попробуйте ещё раз'));
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  function renderFavDrawer() {
    const wrap = $('#favItemsWrap');
    const items = [...favorites]
      .map((id) => PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);

    if (!items.length) {
      wrap.innerHTML = `
        <div class="drawer__empty">
          <p><strong>В избранном пока пусто</strong></p>
          <span>Нажмите на сердечко на карточке товара, чтобы сохранить его</span>
          <button type="button" class="btn btn--cart" id="emptyFavGoCatalog">Выбрать товары</button>
        </div>`;
      return;
    }

    wrap.innerHTML = items.map((p) => `
      <div class="drawer-item" data-id="${p.id}">
        <div class="drawer-item__thumb">${thumbHTML(p, 'Фото')}</div>
        <div class="drawer-item__info">
          <div class="drawer-item__name">${esc(p.name)}</div>
          <div class="drawer-item__price">${fmtPrice(p.price)}</div>
          <button type="button" class="drawer-item__del" style="text-align:left;padding-left:0" data-fav-more>Подробнее</button>
        </div>
        <div class="drawer-item__actions">
          ${!canBuy(p) ? '<button type="button" class="btn btn--cart" disabled>Скоро в продаже</button>' : cart[p.id] ? qtyHTML(p.id, cart[p.id]) : '<button type="button" class="btn btn--cart" data-fav-add>В корзину</button>'}
          <button type="button" class="drawer-item__del" data-remove-fav>Убрать</button>
        </div>
      </div>
    `).join('');
  }

  $('#favBtn').addEventListener('click', () => {
    renderFavDrawer();
    openDrawer(favDrawer);
  });

  $('#favItemsWrap').addEventListener('click', (e) => {
    if (e.target.closest('#emptyFavGoCatalog')) {
      closeAllDrawers();
      selectCategory(state.filter, true);
      return;
    }
    const itemEl = e.target.closest('.drawer-item');
    if (!itemEl) return;
    const id = Number(itemEl.dataset.id);
    const product = PRODUCTS.find((p) => p.id === id);

    if (e.target.closest('[data-fav-add]')) {
      setCartQty(id, 1);
      showToast('Товар добавлен в корзину');
      return;
    }
    if (e.target.closest('[data-remove-fav]')) {
      toggleFavorite(id);
      return;
    }
    if (e.target.closest('[data-fav-more]') && product) {
      closeAllDrawers();
      openModal(product);
      return;
    }
    const box = e.target.closest('.qty');
    if (box) {
      const delta = e.target.closest('[data-inc]') ? 1 : e.target.closest('[data-dec]') ? -1 : 0;
      if (delta) setCartQty(id, (cart[id] || 0) + delta);
    }
  });

  const loginBtn  = $('#loginBtn');
  const dropdown  = $('#loginDropdown');
  const authModal = $('#authModal');

  const ORDER_STATUS = {
    new:         'Ожидает оплаты',
    paid:        'Оплачен',
    in_delivery: 'В доставке',
    done:        'Выполнен',
    canceled:    'Отменён',
  };

  function toggleDropdown(force) {
    const open = force !== undefined ? force : !dropdown.classList.contains('is-open');
    dropdown.classList.toggle('is-open', open);
    loginBtn.setAttribute('aria-expanded', String(open));
    if (open && userProfile) loadUserOrders();
  }

  function renderOrders() {
    const box = $('#ordersList');
    if (!userProfile) {
      box.innerHTML = `
        <div class="dropdown__empty">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <p>Войдите в аккаунт</p>
          <span>Чтобы видеть историю и статусы ваших заказов</span>
        </div>`;
      return;
    }
    if (!orders.length) {
      box.innerHTML = `
        <div class="dropdown__empty">
          <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
          </svg>
          <p>Заказов пока нет</p>
          <span>Здесь появятся ваши оформленные заказы</span>
        </div>`;
      return;
    }
    box.innerHTML = orders.map((o) => {
      const dateStr = o.created_at
        ? new Date(o.created_at).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
        : '';
      const itemsList = Array.isArray(o.items)
        ? o.items.map((i) => `${i.title || i.name} × ${i.qty}`).join(', ')
        : '';
      return `
        <div class="order-card">
          <div class="order-card__top">
            <span>Заказ #${esc(o.id)}</span>
            <span>${fmtPrice(o.total_price)}</span>
          </div>
          <div class="order-card__meta">${esc(dateStr)} • ${esc(ORDER_STATUS[o.status] || o.status)}</div>
          <div class="order-card__items">${esc(itemsList)}</div>
        </div>
      `;
    }).join('');
  }

  function renderProfile() {
    if (userProfile) {
      $('#loginBtnText').textContent = userProfile.name;
      $('#profileName').textContent = `${userProfile.name} (${userProfile.contact})`;
      $('#authActionBtn').textContent = 'Выйти из аккаунта';
      $('#profileAvatar').textContent = userProfile.name.slice(0, 1).toUpperCase();
    } else {
      $('#loginBtnText').textContent = 'Войти';
      $('#profileName').textContent = 'Вы не вошли в аккаунт';
      $('#authActionBtn').textContent = 'Войти в аккаунт';
      $('#profileAvatar').innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    }
    renderOrders();
  }

  async function loadUserOrders() {
    if (!sb || !userProfile) {
      orders = [];
      renderOrders();
      return;
    }
    const { data, error } = await sb
      .from('orders')
      .select('id, created_at, items, total_price, status, delivery_service')
      .eq('user_id', userProfile.uid)
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      orders = data;
      renderOrders();
    }
  }

  async function applyUserSession(session) {
    if (session && session.user) {
      const meta = session.user.user_metadata || {};
      userProfile = {
        uid: session.user.id,
        name: meta.full_name || meta.name || session.user.email.split('@')[0],
        contact: session.user.email,
      };
      renderProfile();
      await loadUserOrders();
    } else {
      userProfile = null;
      orders = [];
      renderProfile();
    }
  }

  function openAuthModal() {
    toggleDropdown(false);
    authModal.hidden = false;
    requestAnimationFrame(() => authModal.classList.add('is-open'));
    syncBodyLock();
  }

  function closeAuthModal() {
    authModal.classList.remove('is-open');
    setTimeout(() => { authModal.hidden = true; syncBodyLock(); }, 300);
  }

  loginBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  $('#authActionBtn').addEventListener('click', async () => {
    if (userProfile) {
      if (sb) await sb.auth.signOut();
      await applyUserSession(null);
      showToast('Вы вышли из аккаунта');
      return;
    }
    openAuthModal();
  });

  $$('[data-close-auth]').forEach((el) => el.addEventListener('click', closeAuthModal));

  function translateAuthError(msg = '') {
    const low = msg.toLowerCase();
    if (low.includes('invalid login credentials')) return 'Неверная почта или пароль';
    if (low.includes('already registered') || low.includes('already exists')) return 'Эта почта уже зарегистрирована — нажмите «Войти»';
    if (low.includes('password') && low.includes('6')) return 'Пароль должен быть не короче 6 символов';
    if (low.includes('email not confirmed')) return 'Почта не подтверждена (отключите Confirm email в Supabase)';
    return msg || 'Ошибка входа. Попробуйте ещё раз';
  }

  $('#authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!sb) return showToast('Supabase не подключён');

    const mode = (e.submitter && e.submitter.dataset.mode) || 'login';
    const name  = $('#authNameInput').value.trim();
    const email = $('#authEmailInput').value.trim();
    const pass  = $('#authPasswordInput').value;
    const submitBtns = $$('button[type="submit"]', $('#authForm'));

    if (mode === 'register' && !name) {
      showToast('Укажите ваше имя для регистрации');
      $('#authNameInput').focus();
      return;
    }
    if (mode === 'register' && !$('#authConsent').checked) {
      showToast('Для регистрации поставьте галочку согласия на обработку данных');
      $('#authConsent').focus();
      return;
    }

    submitBtns.forEach((b) => { b.disabled = true; });
    try {
      if (mode === 'register') {
        const { data, error } = await sb.auth.signUp({
          email,
          password: pass,
          options: { data: { full_name: name } },
        });
        if (error) throw error;
        if (!data.session) {
          showToast('Аккаунт создан! Отключите Confirm email в настройках Supabase для моментального входа.');
          closeAuthModal();
          return;
        }
        await applyUserSession(data.session);
        $('#authForm').reset();
        closeAuthModal();
        showToast(`Добро пожаловать, ${name}!`);
      } else {
        const { data, error } = await sb.auth.signInWithPassword({ email, password: pass });
        if (error) throw error;
        await applyUserSession(data.session);
        $('#authForm').reset();
        closeAuthModal();
        showToast('Вы вошли в аккаунт');
      }
    } catch (err) {
      showToast(translateAuthError(err.message));
    } finally {
      submitBtns.forEach((b) => { b.disabled = false; });
    }
  });

  document.addEventListener('click', (e) => {
    if (dropdown.classList.contains('is-open') &&
        !dropdown.contains(e.target) && !loginBtn.contains(e.target)) {
      toggleDropdown(false);
    }
  });

  const aboutMoreBtn = $('#aboutMoreBtn');
  const aboutHideBtn = $('#aboutHideBtn');
  const brandStory   = $('#brandStory');

  function openBrandStory() {
    if (!brandStory.hidden) {
      closeBrandStory();
      return;
    }
    brandStory.hidden = false;
    requestAnimationFrame(() => {
      brandStory.classList.add('is-open');
      aboutMoreBtn.setAttribute('aria-expanded', 'true');
      aboutMoreBtn.textContent = 'Скрыть историю';
    });
  }

  function closeBrandStory() {
    brandStory.classList.remove('is-open');
    aboutMoreBtn.setAttribute('aria-expanded', 'false');
    aboutMoreBtn.textContent = 'Подробнее';
    setTimeout(() => { brandStory.hidden = true; }, 450);
    smoothScrollToHash('#about');
  }

  aboutMoreBtn?.addEventListener('click', openBrandStory);
  aboutHideBtn?.addEventListener('click', closeBrandStory);

  const reviewModal = $('#reviewModal');

  function renderReviews() {
    const box = $('#reviewsGrid');
    if (!reviews.length) {
      box.innerHTML = '<div class="catalog__empty">Пока нет опубликованных отзывов. Будьте первыми!</div>';
      return;
    }
    box.innerHTML = reviews.map((r) => `
      <article class="review-card">
        <div class="review-card__stars" aria-label="5 из 5">&#9733;&#9733;&#9733;&#9733;&#9733;</div>
        <p class="review-card__text">«${esc(r.text)}»</p>
        <div class="review-card__author">${esc(r.author_name || r.author)}</div>
      </article>
    `).join('');
  }

  async function loadReviews() {
    const snap = await loadSnapshot();
    const haveSnap = !!(snap && Array.isArray(snap.reviews));
    if (haveSnap) {
      reviews = snap.reviews;
      renderReviews();
    }

    if (!sb) {
      if (haveSnap) return;
      reviews = [
        { author_name: 'Анна К.', text: 'Свеча «Тёплая ваниль» пахнет потрясающе, даже когда просто стоит на полке. Деревянный фитиль так уютно трещит!' },
        { author_name: 'Мария Л.', text: 'Брала новогодний набор на подарок подруге — упаковка восторг, открытка милейшая, всё доехало идеально.' },
        { author_name: 'Елена В.', text: 'Взбитый крем «Миндальное молоко» теперь мой фаворит на зиму, кожа после него невероятно мягкая.' },
      ];
      renderReviews();
      return;
    }

    const { data, error } = await withTimeout((signal) => sb
      .from('reviews')
      .select('id, author_name, text, created_at')
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .abortSignal(signal));

    if (!error && Array.isArray(data)) {
      reviews = data;
      renderReviews();
    }
  }

  function closeReviewModal() {
    reviewModal.classList.remove('is-open');
    setTimeout(() => { reviewModal.hidden = true; syncBodyLock(); }, 300);
  }
  $('#addReviewBtn').addEventListener('click', () => {
    if (userProfile && !$('#reviewAuthor').value) $('#reviewAuthor').value = userProfile.name;
    reviewModal.hidden = false;
    requestAnimationFrame(() => reviewModal.classList.add('is-open'));
    syncBodyLock();
  });
  $$('[data-close-review]').forEach((el) => el.addEventListener('click', closeReviewModal));

  $('#reviewForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const author = $('#reviewAuthor').value.trim();
    const text   = $('#reviewText').value.trim();
    if (!author || !text) return;

    const btn = e.submitter;
    if (btn) btn.disabled = true;
    try {
      if (sb) {
        const { error } = await sb
          .from('reviews')
          .insert({ author_name: author, text, is_approved: false });
        if (error) throw error;
      }
      $('#reviewForm').reset();
      closeReviewModal();
      showToast('Спасибо! Отзыв отправлен на модерацию');
    } catch (err) {
      console.error(err);
      showToast('Не удалось отправить отзыв: ' + (err.message || err));
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  const sidebar  = $('#sidebar');
  const overlay  = $('#overlay');
  const burger   = $('#burgerBtn');
  const headerH  = () => {
    const cs = getComputedStyle(document.documentElement);
    return (parseInt(cs.getPropertyValue('--marquee-h')) || 34) +
           (parseInt(cs.getPropertyValue('--header-h')) || 68);
  };

  function openSidebar() {
    overlay.hidden = false;
    requestAnimationFrame(() => {
      overlay.classList.add('is-visible');
      sidebar.classList.add('is-open');
      burger.setAttribute('aria-expanded', 'true');
      syncBodyLock();
    });
  }
  function closeSidebar() {
    overlay.classList.remove('is-visible');
    sidebar.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
    setTimeout(() => { overlay.hidden = true; syncBodyLock(); }, 400);
  }

  burger.addEventListener('click', openSidebar);
  $('#closeSidebarBtn').addEventListener('click', closeSidebar);
  overlay.addEventListener('click', closeSidebar);

  function smoothScrollToHash(hash) {
    const target = $(hash);
    if (!target) return;
    const y = target.getBoundingClientRect().top + window.scrollY - headerH() - 14;
    window.scrollTo({ top: Math.max(y, 0), behavior: 'smooth' });
  }

  $$('[data-scroll]', sidebar).forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const href = link.getAttribute('href');
      closeSidebar();
      setTimeout(() => smoothScrollToHash(href), 250);
    });
  });

  const track    = $('#carouselTrack');
  const slides   = $$('.carousel__slide', track);
  const dotsWrap = $('#carouselDots');
  let current    = 0;
  let autoTimer  = null;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carousel__dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Слайд ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = $$('.carousel__dot', dotsWrap);

  function goTo(index) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    restartAuto();
  }
function goTo(index) {
    current = (index + slides.length) % slides.length;
    const slideW = Math.round(carousel.clientWidth);
    track.style.transform = `translate3d(-${current * slideW}px, 0, 0)`;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    restartAuto();
  }
window.addEventListener('resize', () => {
    const slideW = Math.round(carousel.clientWidth);
    track.style.transform = `translate3d(-${current * slideW}px, 0, 0)`;
  });

  $('#prevSlide').addEventListener('click', () => goTo(current - 1));
  $('#nextSlide').addEventListener('click', () => goTo(current + 1));

  function restartAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => goTo(current + 1), 6000);
  }
  restartAuto();
  const carousel = $('#heroCarousel');
  carousel.addEventListener('mouseenter', () => clearInterval(autoTimer));
  carousel.addEventListener('mouseleave', restartAuto);

  let touchX = null;
  carousel.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  carousel.addEventListener('touchend', (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 45) goTo(current + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  const scroller = $('#catsScroller');
  const progress = $('#catsProgress');

  scroller.addEventListener('wheel', (e) => {
    const max = scroller.scrollWidth - scroller.clientWidth;
    if (max <= 0) return;
    if ((e.deltaY > 0 && scroller.scrollLeft >= max - 1) ||
        (e.deltaY < 0 && scroller.scrollLeft <= 0)) return;
    e.preventDefault();
    scroller.scrollBy({ left: e.deltaY, behavior: 'auto' });
  }, { passive: false });

  let dragPending = false, dragging = false, wasDragged = false, dragStartX = 0, dragStartScroll = 0;

  scroller.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragPending = true;
    dragging = false;
    wasDragged = false;
    dragStartX = e.clientX;
    dragStartScroll = scroller.scrollLeft;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragPending) return;
    const dx = e.clientX - dragStartX;
    if (!dragging && Math.abs(dx) > 6) {
      dragging = true;
      wasDragged = true;
      scroller.classList.add('is-dragging');
    }
    if (dragging) {
      scroller.scrollLeft = dragStartScroll - dx;
    }
  });

  function stopCatDrag() {
    if (!dragPending) return;
    dragPending = false;
    dragging = false;
    scroller.classList.remove('is-dragging');
    setTimeout(() => { wasDragged = false; }, 0);
  }
  window.addEventListener('pointerup', stopCatDrag);
  window.addEventListener('pointercancel', stopCatDrag);

  scroller.addEventListener('click', (e) => {
    if (wasDragged) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const card = e.target.closest('.cat-card[data-cat]');
    if (!card) return;
    selectCategory(card.dataset.cat, true);
  });

  function updateCatsProgress() {
    const max = scroller.scrollWidth - scroller.clientWidth;
    const ratio = max > 0 ? scroller.scrollLeft / max : 0;
    const width = Math.max(scroller.clientWidth / scroller.scrollWidth, .15);
    progress.style.width = `${width * 100}%`;
    progress.style.transform = `translateX(${ratio * (100 / width - 100)}%)`;
  }
  scroller.addEventListener('scroll', updateCatsProgress, { passive: true });
  window.addEventListener('resize', updateCatsProgress);
  updateCatsProgress();

  const support    = $('#support');
  const supportFab = $('#supportFab');
  let hoverOpenTimer = null;

  function toggleSupport(force) {
    const open = force !== undefined ? force : !support.classList.contains('is-open');
    support.classList.toggle('is-open', open);
    supportFab.setAttribute('aria-expanded', String(open));
    $('#supportMenu').setAttribute('aria-hidden', String(!open));
  }

  supportFab.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSupport();
  });

  if (!isTouch) {
    support.addEventListener('mouseenter', () => {
      clearTimeout(hoverOpenTimer);
      hoverOpenTimer = setTimeout(() => toggleSupport(true), 250);
    });
    support.addEventListener('mouseleave', () => {
      clearTimeout(hoverOpenTimer);
      hoverOpenTimer = setTimeout(() => toggleSupport(false), 350);
    });
  }

  document.addEventListener('click', (e) => {
    if (support.classList.contains('is-open') && !support.contains(e.target)) {
      toggleSupport(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    toggleDropdown(false);
    closeSidebar();
    toggleSupport(false);
    if (!modal.hidden) closeModal();
    if (!authModal.hidden) closeAuthModal();
    if (!paymentModal.hidden) closePaymentModal();
    if (!reviewModal.hidden) closeReviewModal();
    closeAllDrawers();
  });

  const revealEls = $$('.section__title, .about__card, .promo-banner, #catsWrap, .catalog__filters');
  revealEls.forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity .7s cubic-bezier(.22,.61,.36,1), transform .7s cubic-bezier(.22,.61,.36,1)';
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
        }, (i % 4) * 90);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: .12 });
  revealEls.forEach((el) => io.observe(el));

  function sanitizeCart() {
    let changed = false;
    Object.keys(cart).forEach((k) => {
      const max = maxQty(PRODUCTS.find((x) => x.id === Number(k)));
      if (!max) { delete cart[k]; changed = true; }
      else if (cart[k] > max) { cart[k] = max; changed = true; }
    });
    saveCart();
    if (changed) showToast('Корзина обновлена: изменилась доступность товаров');
  }

  // ---------- Снимок данных (data/catalog.json) ----------
  // У части покупателей supabase.co не открывается без VPN. Поэтому сначала берём каталог,
  // категории и отзывы из файла на GitHub Pages (его обновляет GitHub Action), а Supabase
  // опрашиваем в фоне: если он доступен, показываем свежие данные.
  let snapshotPromise = null;
  let snapshotStamp = null;
  let catSnapshotStamp = null;
  const snapshotImgMap = {};

  function loadSnapshot() {
    if (!snapshotPromise) {
      snapshotPromise = fetch('data/catalog.json', { cache: 'no-cache' })
        .then((r) => (r.ok ? r.json() : null))
        .then((snap) => {
          if (!snap || !Array.isArray(snap.products)) return null;
          [...snap.products, ...(snap.categories || [])].forEach((row) => {
            if (row && row.image_origin && row.image_url) snapshotImgMap[row.image_origin] = row.image_url;
          });
          return snap;
        })
        .catch(() => null);
    }
    return snapshotPromise;
  }

  // картинки из снимка лежат на GitHub Pages: подменяем ссылки Supabase на локальные копии
  const localizeImage = (row) => {
    const copy = { ...row };
    if (copy.image_url && snapshotImgMap[copy.image_url]) copy.image_url = snapshotImgMap[copy.image_url];
    return copy;
  };

  async function withTimeout(build, ms = 8000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      return await build(ctrl.signal);
    } finally {
      clearTimeout(timer);
    }
  }

  async function loadCategories() {
    const snap = await loadSnapshot();
    if (snap && Array.isArray(snap.categories) && snap.categories.length && (snap.generated_at || '') !== catSnapshotStamp) {
      catSnapshotStamp = snap.generated_at || '';
      applyCategories(snap.categories);
    }
    if (!sb) return;
    try {
      const { data, error } = await withTimeout((signal) => sb
        .from('categories')
        .select('slug,label,image_url,sort_order')
        .order('sort_order', { ascending: true })
        .order('slug', { ascending: true })
        .abortSignal(signal));
      if (error) throw error;
      if (!data || !data.length) return;
      applyCategories(data.map(localizeImage));
    } catch (err) {
      console.warn('Категории из Supabase недоступны, используем встроенные:', err);
    }
  }

  function applyCategories(rows) {
    const list = rows.filter((r) => r && r.slug && r.label && r.slug !== 'all' && r.slug !== 'sale');
    if (!list.length) return;

    CATEGORIES.length = 0;
    CATEGORIES.push({ slug: 'all', label: 'ВСЕ' });
    list.forEach((r) => CATEGORIES.push({ slug: r.slug, label: r.label }));
    CATEGORIES.push({ slug: 'sale', label: 'Скидки' });

    const filters = $('#catalogFilters');
    filters.innerHTML = '';
    CATEGORIES.forEach((cat) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'filter-word' + (cat.slug === 'sale' ? ' filter-word--sale' : '');
      b.dataset.filter = cat.slug;
      b.textContent = cat.label;
      filters.appendChild(b);
    });

    scroller.innerHTML = '';
    list.forEach((r) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cat-card';
      b.dataset.cat = r.slug;
      if (r.image_url) {
        b.style.backgroundImage = 'url("' + String(r.image_url).replace(/["\\\n\r]/g, encodeURIComponent) + '")';
      }
      const label = document.createElement('span');
      label.className = 'cat-card__label';
      label.textContent = r.label;
      b.appendChild(label);
      scroller.appendChild(b);
    });

    if (!CATEGORIES.some((cat) => cat.slug === state.filter)) {
      state.filter = 'all';
      state.page = 1;
      renderCatalog();
    }
    $$('.filter-word').forEach((w) => w.classList.toggle('is-active', w.dataset.filter === state.filter));
    $$('.cat-card').forEach((cc) => cc.classList.toggle('is-active', cc.dataset.cat === state.filter));
    updateCatsProgress();
  }

  let catalogLoadedAt = 0;

  function showCatalogReady() {
    catalogStatus = 'ready';
    catalogLoadedAt = Date.now();
    sanitizeCart();
    renderCatalog();
    if (!$('#cartDrawer').hidden) renderCartDrawer();
    if (!$('#favDrawer').hidden) renderFavDrawer();
  }

  async function loadCatalog(silent = false) {
    const snap = await loadSnapshot();
    const haveSnapshot = !!(snap && Array.isArray(snap.products) && snap.products.length);

    if (haveSnapshot) {
      // мгновенно показываем снимок (работает и там, где Supabase заблокирован)
      if ((snap.generated_at || '') !== snapshotStamp) {
        snapshotStamp = snap.generated_at || '';
        PRODUCTS = snap.products.map(fromRow).filter((p) => p.status !== 'hidden');
        showCatalogReady();
      }
      silent = true; // дальше обновляем из базы тихо
    } else if (!silent) {
      catalogStatus = 'loading';
      renderCatalog();
    }

    if (!sb) {
      if (haveSnapshot) return;
      PRODUCTS = FALLBACK_PRODUCTS.map((p) => ({ ...p, stock: null, status: 'in_stock', autoPreorder: false }));
    } else {
      try {
        const { data, error } = await withTimeout((signal) => sb
          .from('products')
          .select('*')
          .neq('status', 'hidden')
          .order('sort_order', { ascending: true })
          .order('id', { ascending: true })
          .abortSignal(signal));
        if (error) throw error;
        PRODUCTS = (data || []).map((r) => fromRow(localizeImage(r))).filter((p) => p.status !== 'hidden');
      } catch (err) {
        console.error('Ошибка загрузки каталога:', err);
        if (silent) return;
        catalogError = [err && err.code, err && err.message].filter(Boolean).join(': ');
        catalogStatus = 'error';
        renderCatalog();
        return;
      }
    }
    showCatalogReady();
  }

  async function initAuth() {
    if (!sb) {
      renderProfile();
      return;
    }
    const { data: { session } } = await sb.auth.getSession();
    await applyUserSession(session);
    sb.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        userProfile = null;
        orders = [];
        renderProfile();
      }
    });
  }

  // плашка cookies
  (function initCookieBanner() {
    const banner = $('#cookieBanner');
    if (!banner) return;
    try { if (localStorage.getItem('cozy_cookie_ok')) return; } catch (e) { /* без localStorage показываем плашку */ }
    banner.hidden = false;
    document.body.classList.add('cookie-open');
    $('#cookieOk').addEventListener('click', () => {
      try { localStorage.setItem('cozy_cookie_ok', '1'); } catch (e) { /* ignore */ }
      banner.hidden = true;
      document.body.classList.remove('cookie-open');
    });
  })();

  syncDeliveryUI();
  syncPromoUI();
  loadCatalog();
  loadCategories();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && catalogStatus === 'ready' && Date.now() - catalogLoadedAt > 20000) {
      snapshotPromise = null; // перечитать data/catalog.json
      loadCatalog(true);
      loadCategories();
    }
  });
  loadReviews();
  initAuth();
});