const currencyDigits = new Map();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = String(text);
  return node;
}

function setMessage(node, message = '', kind = 'info') {
  if (!node) return;
  node.textContent = message;
  node.hidden = !message;
  node.dataset.state = kind;
}

function formatMoney(minorUnits, currencyCode) {
  try {
    let digits = currencyDigits.get(currencyCode);
    if (digits === undefined) {
      digits = new Intl.NumberFormat('en-ZM', { style: 'currency', currency: currencyCode }).resolvedOptions().maximumFractionDigits;
      currencyDigits.set(currencyCode, digits);
    }
    return new Intl.NumberFormat('en-ZM', { style: 'currency', currency: currencyCode }).format(minorUnits / (10 ** digits));
  } catch {
    return `${minorUnits} ${currencyCode} minor units`;
  }
}

function button(label, className, onClick) {
  const control = element('button', className, label);
  control.type = 'button';
  control.addEventListener('click', onClick);
  return control;
}

function localInputToIso(value) {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) throw new Error('Choose a valid date and time.');
  return date.toISOString();
}

/** Mounts the customer journeys into the canonical Brew & Focus website. */
export function mountCustomerApp({ api, root }) {
  if (!api || !root) return;

  const byId = (id) => root.querySelector(`#${id}`);
  const authForm = byId('bf-auth-form');
  const authEmail = byId('bf-auth-email');
  const authPassword = byId('bf-auth-password');
  const authStatus = byId('bf-auth-status');
  const changePasswordForm = byId('bf-change-password-form');
  const accountState = byId('bf-account-state');
  const managedEmail = byId('bf-managed-email');
  const manageDetailsLink = byId('bf-account-manage-link');
  const modeButtons = [...root.querySelectorAll('[data-auth-mode]')];
  const catalogForm = byId('bf-catalog-form');
  const productList = byId('bf-product-list');
  const catalogStatus = byId('bf-catalog-status');
  const categorySelect = byId('bf-category-filter');
  const categoryShortcuts = [...document.querySelectorAll('[data-menu-category]')];
  const cartItems = byId('bf-cart-items');
  const cartStatus = byId('bf-cart-status');
  const cartTotal = byId('bf-cart-total');
  const orderList = byId('bf-order-list');
  const orderStatus = byId('bf-order-status');
  const bookingForm = byId('bf-booking-form');
  const bookingWorkspace = byId('bf-workspace-select');
  const workspaceCards = byId('bf-workspace-cards');
  const workspaceStatus = byId('bf-workspace-status');
  const bookingAvailability = byId('bf-availability-status');
  const bookingList = byId('bf-booking-list');
  const bookingStatus = byId('bf-booking-status');
  const contactForm = byId('bf-contact-form');
  const contactStatus = byId('bf-contact-status');
  const forgotForm = byId('bf-forgot-form');
  const forgotStatus = byId('bf-forgot-status');
  const resetSection = byId('bf-reset-section');
  const resetForm = byId('bf-reset-form');
  const resetStatus = byId('bf-reset-status');

  let authMode = 'login';
  let currentUser = null;
  let products = [];
  let categories = [];
  let workspaces = [];
  let cartHasItems = false;

  const navToggle = document.querySelector('.bf-nav-toggle');
  const navLinks = document.querySelector('#bf-nav-links');
  navToggle?.addEventListener('click', () => {
    const expanded = navToggle.getAttribute('aria-expanded') === 'true';
    navToggle.setAttribute('aria-expanded', String(!expanded));
    navToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    navLinks?.classList.toggle('is-open', !expanded);
  });
  navLinks?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    navToggle?.setAttribute('aria-expanded', 'false');
    navToggle?.setAttribute('aria-label', 'Open navigation');
    navLinks.classList.remove('is-open');
  }));

  const slides = [...document.querySelectorAll('[data-menu-slide]')];
  const slideButtons = [...document.querySelectorAll('.bf-slide-indicators button')];
  const progressBar = document.querySelector('.bf-slide-progress span');
  if (slides.length > 1) {
    let activeSlide = 0;
    let timer;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const showSlide = (index) => {
      activeSlide = (index + slides.length) % slides.length;
      slides.forEach((slide, position) => {
        const active = position === activeSlide;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      slideButtons.forEach((button, position) => {
        const active = position === activeSlide;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      if (progressBar) {
        progressBar.style.animation = 'none';
        void progressBar.offsetWidth;
        progressBar.style.animation = reducedMotion ? 'none' : 'bf-carousel-progress 6.5s linear';
      }
    };
    const carousel = document.querySelector('.bf-menu-carousel');
    const stopCarousel = () => clearInterval(timer);
    const startCarousel = () => {
      stopCarousel();
      if (!reducedMotion && !document.hidden) timer = setInterval(() => showSlide(activeSlide + 1), 6500);
    };
    document.querySelector('.bf-slide-prev')?.addEventListener('click', () => { showSlide(activeSlide - 1); startCarousel(); });
    document.querySelector('.bf-slide-next')?.addEventListener('click', () => { showSlide(activeSlide + 1); startCarousel(); });
    slideButtons.forEach((button, index) => button.addEventListener('click', () => { showSlide(index); startCarousel(); }));
    carousel?.addEventListener('mouseenter', stopCarousel);
    carousel?.addEventListener('mouseleave', startCarousel);
    carousel?.addEventListener('focusin', stopCarousel);
    carousel?.addEventListener('focusout', (event) => { if (!carousel.contains(event.relatedTarget)) startCarousel(); });
    document.addEventListener('visibilitychange', startCarousel);
    showSlide(0);
    startCarousel();
  }

  function updateAccount(user) {
    currentUser = user ?? null;
    if (!currentUser) cartHasItems = false;
    if (byId('bf-logout')) {
      byId('bf-logout').disabled = !currentUser;
      byId('bf-logout').hidden = !currentUser;
    }
    if (accountState) accountState.textContent = currentUser ? `Signed in as ${currentUser.email}` : 'Sign in to manage your cart, bookings, and orders.';
    if (managedEmail) managedEmail.textContent = currentUser?.email ?? '';
    if (manageDetailsLink) manageDetailsLink.hidden = !currentUser;
    root.querySelectorAll('[data-auth-only]').forEach((fieldset) => { fieldset.disabled = !currentUser; });
    root.querySelectorAll('[data-auth-section]').forEach((section) => { section.hidden = !currentUser; });
    root.querySelectorAll('[data-guest-only]').forEach((node) => { node.hidden = Boolean(currentUser); });
    if (byId('bf-checkout')) byId('bf-checkout').disabled = !currentUser || !cartHasItems;
    const bookingSubmit = bookingForm?.querySelector('button[type="submit"]');
    if (bookingSubmit) bookingSubmit.disabled = !currentUser || !bookingWorkspace.value;
    if (authEmail && currentUser) authEmail.value = currentUser.email;
    if (contactForm && currentUser) contactForm.elements.email.value = currentUser.email;
  }

  async function loadCategories() {
    if (!categorySelect) return;
    const result = await api.get('categories');
    categories = result.items ?? [];
    const selected = categorySelect.value;
    const allCategories = element('option', '', 'All categories');
    allCategories.value = '';
    categorySelect.replaceChildren(allCategories);
    for (const category of categories) {
      const option = element('option', '', category.name);
      option.value = category.id;
      categorySelect.append(option);
    }
    if (categories.some(({ id }) => id === selected)) categorySelect.value = selected;
  }

  function renderWorkspaceCards(items, availableIds = null) {
    if (!workspaceCards) return;
    workspaceCards.replaceChildren();
    if (!items.length) {
      workspaceCards.append(element('p', 'bf-empty-state', 'Workspace details are being prepared. Please check back soon.'));
      return;
    }
    const photos = [
      'images/Coozy/david-marquez-YnqYhUioGRY-unsplash.jpg',
      'images/Coozy/john-renzzel-rr12y4qEbps-unsplash.jpg',
      'images/Coozy/jonathan-wells-Le6lJeyCSrs-unsplash.jpg',
      'images/Coozy/mindspace-studio-537j94qTwDc-unsplash.jpg',
      'images/Coozy/pexels-bynamnamnam-43716305-40508242.jpg',
      'images/Coozy/pexels-eddieo-32130810.jpg',
      'images/Coozy/pexels-masha-suvorova-912949531-19903735.jpg',
      'images/Coozy/pexels-reese-mckenna-2151047366-31475699.jpg',
      'images/Coozy/s-o-c-i-a-l-c-u-t-1RT4txDDAbM-unsplash.jpg',
      'images/Coozy/serenay-gulsen-XYluAM-1pa4-unsplash.jpg',
    ];
    for (const [index, workspace] of items.entries()) {
      const card = element('article', 'bf-workspace-card');
      const photo = element('img', 'bf-workspace-photo');
      photo.src = photos[index % photos.length];
      photo.alt = `${workspace.name} reservation space`;
      photo.loading = 'lazy';
      photo.addEventListener('error', () => { photo.src = 'images/coozy.jpeg'; }, { once: true });
      card.append(photo);
      const body = element('div', 'bf-workspace-card-body');
      body.append(element('p', 'bf-eyebrow', workspace.areaSquareMeters ? `${workspace.areaSquareMeters} m² workspace` : 'Brew & Focus workspace'));
      body.append(element('h3', '', workspace.name));
      body.append(element('p', 'bf-workspace-description', workspace.description || 'A comfortable place to work, meet, or take a break.'));
      const facts = element('div', 'bf-workspace-facts');
      facts.append(element('span', '', `Up to ${workspace.capacity} guests`));
      if (workspace.areaSquareMeters) facts.append(element('span', '', `${workspace.areaSquareMeters} m²`));
      body.append(facts);
      const rateText = workspace.hourlyRateMinorUnits > 0 ? `${formatMoney(workspace.hourlyRateMinorUnits, workspace.currencyCode)} / hour` : 'Hourly rate to be confirmed';
      const price = element('strong', 'bf-workspace-rate', rateText);
      body.append(price);
      const isAvailable = availableIds === null || availableIds.has(workspace.id);
      const action = button(availableIds === null ? 'Choose a time' : isAvailable ? 'Select this space' : 'Unavailable at this time', 'bf-button bf-button-outline', () => {
        if (availableIds === null) {
          byId('bf-starts-at')?.focus();
          byId('bf-booking-title')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (bookingWorkspace) {
          bookingWorkspace.value = workspace.id;
          bookingWorkspace.dispatchEvent(new Event('change', { bubbles: true }));
          bookingForm?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
      if (availableIds !== null && !isAvailable) action.disabled = true;
      body.append(action);
      card.append(body);
      workspaceCards.append(card);
    }
  }

  async function loadWorkspaces() {
    if (!workspaceCards) return;
    setMessage(workspaceStatus, 'Loading available spaces…');
    try {
      const result = await api.get('workspaces');
      workspaces = result.items ?? [];
      renderWorkspaceCards(workspaces);
      setMessage(workspaceStatus, workspaces.length ? `${workspaces.length} spaces available to explore.` : 'No workspaces are currently listed.');
    } catch (error) {
      renderWorkspaceCards([]);
      setMessage(workspaceStatus, error.message, 'error');
    }
  }

  function renderProducts(items) {
    if (!productList) return;
    productList.replaceChildren();
    if (!items.length) {
      productList.append(element('p', 'bf-empty-state', 'Our menu is being prepared. Please check back soon.'));
      return;
    }
    for (const product of items) {
      const card = element('article', 'bf-product-card');
      const image = product.images?.[0];
      const imagePath = image?.storageKey?.replaceAll('\\', '/');
      if (imagePath && /^\/?images\/(?:[\w -]+\/)*[\w .()-]+\.(?:jpe?g|png|webp|svg)$/i.test(imagePath)) {
        const photo = element('img', 'bf-product-image');
        photo.src = imagePath;
        photo.alt = image.altText || product.name;
        photo.loading = 'lazy';
        photo.addEventListener('error', () => photo.replaceWith(element('div', 'bf-product-image-placeholder', 'Brew & Focus')),{ once: true });
        card.append(photo);
      } else {
        card.append(element('div', 'bf-product-image-placeholder', product.category?.name || 'Brew & Focus'));
      }
      const body = element('div', 'bf-product-card-body');
      body.append(element('p', 'bf-eyebrow', product.category?.name ?? 'Menu item'));
      body.append(element('h4', '', product.name));
      body.append(element('p', 'bf-product-description', product.description || 'Made for a moment worth savouring.'));
      body.append(element('strong', 'bf-product-price', formatMoney(product.priceMinorUnits, product.currencyCode)));
      const add = button(currentUser ? 'Add to cart' : 'Sign in to add', 'bf-action-button', async () => {
        if (!currentUser) {
          if (authStatus && authEmail) {
            setMessage(authStatus, 'Sign in before adding a product to your cart.', 'error');
            authEmail.focus();
          } else {
            window.location.href = 'login.html?next=menu.html';
          }
          return;
        }
        add.disabled = true;
        try {
          await api.post('cart/items', { productId: product.id, quantity: 1 });
          setMessage(cartStatus, `${product.name} added to your cart.`, 'success');
          await loadCart();
        } catch (error) {
          setMessage(cartStatus, error.message, 'error');
        } finally {
          add.disabled = false;
        }
      });
      add.classList.add('bf-button', 'bf-button-primary');
      body.append(add);
      card.append(body);
      productList.append(card);
    }
  }

  async function loadProducts() {
    if (!catalogForm || !categorySelect || !productList) return;
    setMessage(catalogStatus, 'Loading the menu…');
    const params = new URLSearchParams({ page: '1', pageSize: '40', available: 'true' });
    const search = catalogForm.elements.search.value.trim();
    if (search) params.set('search', search);
    if (categorySelect.value) params.set('categoryId', categorySelect.value);
    try {
      const result = await api.get(`products?${params}`);
      products = result.items ?? [];
      renderProducts(products);
      setMessage(catalogStatus, products.length ? `${result.pagination?.total ?? products.length} menu item(s) available.` : 'The menu is empty for this filter.');
    } catch (error) {
      renderProducts([]);
      setMessage(catalogStatus, error.message, 'error');
    }
  }

  categoryShortcuts.forEach((shortcut) => shortcut.addEventListener('click', () => {
    const key = shortcut.dataset.menuCategory;
    const category = categories.find((item) => {
      const name = item.name.toLowerCase();
      return key === 'coffee' ? name.includes('coffee') : key === 'pastries' ? name.includes('bakery') || name.includes('pastr') : key === 'tea' ? name.includes('tea') : false;
    });
    categorySelect.value = category?.id ?? '';
    categoryShortcuts.forEach((item) => {
      const active = item === shortcut;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    void loadProducts();
    document.querySelector('.bf-catalog-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  categorySelect?.addEventListener('change', () => {
    const selected = categories.find(({ id }) => id === categorySelect.value);
    const name = selected?.name.toLowerCase() ?? '';
    const activeKey = name.includes('coffee') ? 'coffee' : name.includes('tea') ? 'tea' : name.includes('bakery') || name.includes('pastr') ? 'pastries' : 'all';
    categoryShortcuts.forEach((item) => {
      const active = item.dataset.menuCategory === activeKey;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
  });

  async function loadCart() {
    if (!currentUser || !cartItems) return;
    setMessage(cartStatus, 'Loading your cart…');
    try {
      const cart = await api.get('cart');
      cartHasItems = Boolean(cart.items?.length);
      byId('bf-checkout').disabled = !cartHasItems;
      cartItems.replaceChildren();
      if (!cart.items?.length) {
        cartItems.append(element('p', 'bf-empty-state', 'Your cart is empty. Browse the menu to add something.'));
      }
      for (const item of cart.items ?? []) {
        const row = element('div', 'bf-list-row');
        const details = element('div');
        details.append(element('strong', '', item.product.name));
        details.append(element('span', 'bf-muted', `${item.quantity} × ${formatMoney(item.product.priceMinorUnits, item.product.currencyCode)} · ${formatMoney(item.subtotalMinorUnits, item.product.currencyCode)}`));
        row.append(details);
        const actions = element('div', 'bf-inline-actions');
        const quantity = element('input', 'bf-quantity-input');
        quantity.type = 'number'; quantity.min = '1'; quantity.max = '99'; quantity.value = String(item.quantity);
        quantity.setAttribute('aria-label', `Quantity for ${item.product.name}`);
        const update = button('Update', 'bf-secondary-button', async () => {
          update.disabled = true;
          try { await api.patch(`cart/items/${item.id}`, { quantity: Number(quantity.value) }); await loadCart(); }
          catch (error) { setMessage(cartStatus, error.message, 'error'); update.disabled = false; }
        });
        const remove = button('Remove', 'bf-secondary-button', async () => {
          remove.disabled = true;
          try { await api.delete(`cart/items/${item.id}`); await loadCart(); }
          catch (error) { setMessage(cartStatus, error.message, 'error'); remove.disabled = false; }
        });
        actions.append(quantity, update, remove);
        row.append(actions);
        cartItems.append(row);
      }
      cartTotal.textContent = cart.currencyCode ? formatMoney(cart.totalMinorUnits, cart.currencyCode) : '—';
      setMessage(cartStatus, cart.items?.length ? `${cart.items.length} product line(s) in your cart.` : 'Your cart is ready when you are.');
    } catch (error) {
      setMessage(cartStatus, error.message, 'error');
    }
  }

  async function renderOrderPaymentControls(order, row) {
    row.querySelector('.bf-payment-controls')?.remove();
    const controls = element('div', 'bf-payment-controls');
    const status = element('span', 'bf-muted', 'Loading payment history…');
    controls.append(status);
    row.append(controls);
    try {
      const result = await api.get(`orders/${order.id}/payments`);
      const payments = result.items ?? [];
      controls.replaceChildren(element('span', 'bf-muted', result.mode === 'development_simulation' ? 'Development simulation only · no money is moved.' : 'Payment provider is not connected · no charge was made.'));
      if (result.mode !== 'development_simulation') return;

      const renderAttempt = (payment) => {
        const line = element('div', 'bf-payment-attempt');
        const reference = payment.providerReference ? ` · ${payment.providerReference}` : '';
        line.append(element('span', 'bf-muted', `Test payment ${payment.status.toLowerCase()}${reference}`));
        if (payment.status === 'PENDING') {
          for (const outcome of ['SUCCESSFUL', 'FAILED']) {
            const action = button(outcome === 'SUCCESSFUL' ? 'Simulate success' : 'Simulate failure', 'bf-secondary-button', async () => {
              action.disabled = true;
              try {
                await api.post(`orders/${order.id}/payments/${payment.id}/dev-result`, { outcome });
                await renderOrderPaymentControls(order, row);
              } catch (error) {
                controls.replaceChildren(element('span', 'bf-message', error.message));
                action.disabled = false;
              }
            });
            line.append(action);
          }
        }
        controls.append(line);
      };

      for (const payment of payments) renderAttempt(payment);
      const hasPending = payments.some(({ status: paymentStatus }) => paymentStatus === 'PENDING');
      const hasSuccess = payments.some(({ status: paymentStatus }) => paymentStatus === 'SUCCESSFUL');
      if (!hasPending && !hasSuccess) {
        const start = button(payments.length ? 'Try another test payment' : 'Start test payment', 'bf-secondary-button', async () => {
          start.disabled = true;
          try {
            await api.post(`orders/${order.id}/payments`, {});
            await renderOrderPaymentControls(order, row);
          } catch (error) {
            controls.replaceChildren(element('span', 'bf-message', error.message));
            start.disabled = false;
          }
        });
        controls.append(start);
      }
    } catch (error) {
      controls.replaceChildren(element('span', 'bf-muted', `Payment details unavailable: ${error.message}`));
    }
  }

  async function loadOrders() {
    if (!currentUser || !orderList) return;
    setMessage(orderStatus, 'Loading your orders…');
    try {
      const result = await api.get('orders?page=1&pageSize=20');
      orderList.replaceChildren();
      if (!result.items?.length) orderList.append(element('p', 'bf-empty-state', 'You have no orders yet.'));
      for (const order of result.items ?? []) {
        const row = element('article', 'bf-list-row');
        const details = element('div');
        details.append(element('strong', '', `Order ${order.id.slice(0, 8)}`));
        details.append(element('span', 'bf-muted', `${order.items.length} item(s) · ${new Date(order.createdAt).toLocaleString()}`));
        row.append(details);
        row.append(element('span', 'bf-status-pill', order.status.replaceAll('_', ' ')));
        row.append(element('strong', '', formatMoney(order.totalMinorUnits, order.currencyCode)));
        orderList.append(row);
        void renderOrderPaymentControls(order, row);
      }
      setMessage(orderStatus, result.items?.length ? `${result.pagination.total} order(s) found.` : 'Orders you place will appear here.');
    } catch (error) { setMessage(orderStatus, error.message, 'error'); }
  }

  async function loadBookings() {
    if (!currentUser || !bookingList) return;
    setMessage(bookingStatus, 'Loading your bookings…');
    try {
      const result = await api.get('bookings?page=1&pageSize=20');
      bookingList.replaceChildren();
      if (!result.items?.length) bookingList.append(element('p', 'bf-empty-state', 'You have no workspace bookings yet.'));
      for (const booking of result.items ?? []) {
        const row = element('article', 'bf-list-row');
        const details = element('div');
        details.append(element('strong', '', booking.workspace.name));
        const rate = booking.workspace.hourlyRateMinorUnits ? ` · ${formatMoney(booking.workspace.hourlyRateMinorUnits, booking.workspace.currencyCode)}/hour` : '';
        const area = booking.workspace.areaSquareMeters ? ` · ${booking.workspace.areaSquareMeters} m²` : '';
        details.append(element('span', 'bf-muted', `${new Date(booking.startsAt).toLocaleString()} – ${new Date(booking.endsAt).toLocaleString()} · ${booking.guestCount} guest(s)${area}${rate}`));
        row.append(details, element('span', 'bf-status-pill', booking.status));
        if (booking.status === 'PENDING') {
          row.append(button('Cancel', 'bf-secondary-button', async (event) => {
            const control = event.currentTarget;
            control.disabled = true;
            try { await api.patch(`bookings/${booking.id}/cancel`, {}); await loadBookings(); }
            catch (error) { setMessage(bookingStatus, error.message, 'error'); control.disabled = false; }
          }));
        }
        bookingList.append(row);
      }
      setMessage(bookingStatus, result.items?.length ? `${result.pagination.total} booking(s) found.` : 'Your booking history will appear here.');
    } catch (error) { setMessage(bookingStatus, error.message, 'error'); }
  }

  async function loadPrivateData() {
    if (!currentUser) return;
    await Promise.all([loadCart(), loadOrders(), loadBookings()]);
  }

  async function updateMode(mode) {
    if (!byId('bf-auth-submit') || !byId('bf-auth-password')) return;
    authMode = mode;
    for (const control of modeButtons) {
      const active = control.dataset.authMode === mode;
      control.setAttribute('aria-pressed', String(active));
      control.classList.toggle('is-active', active);
    }
    byId('bf-auth-submit').textContent = mode === 'register' ? 'Create account' : 'Sign in';
    byId('bf-auth-password').autocomplete = mode === 'register' ? 'new-password' : 'current-password';
    byId('bf-auth-password').minLength = mode === 'register' ? 12 : 1;
    setMessage(authStatus, '');
  }

  for (const control of modeButtons) control.addEventListener('click', () => void updateMode(control.dataset.authMode));

  authForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = byId('bf-auth-submit');
    submit.disabled = true;
    setMessage(authStatus, authMode === 'register' ? 'Creating your account…' : 'Signing you in…');
    try {
      const action = authMode === 'register' ? 'register' : 'login';
      const result = await api.post(`auth/${action}`, { email: authEmail.value.trim(), password: authPassword.value });
      updateAccount(result.user);
      authPassword.value = '';
      setMessage(authStatus, authMode === 'register' ? 'Your account is ready.' : 'You are signed in.', 'success');
      renderProducts(products);
      await loadPrivateData();
      const nextPage = new URLSearchParams(window.location.search).get('next');
      if (['menu.html', 'services.html'].includes(nextPage)) window.location.assign(nextPage);
    } catch (error) { setMessage(authStatus, error.message, 'error'); }
    finally { submit.disabled = false; }
  });

  changePasswordForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = changePasswordForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setMessage(authStatus, 'Changing your password…');
    try {
      await api.post('auth/password/change', { currentPassword: changePasswordForm.elements.currentPassword.value, newPassword: changePasswordForm.elements.newPassword.value });
      changePasswordForm.reset();
      setMessage(authStatus, 'Your password has been changed.', 'success');
    } catch (error) { setMessage(authStatus, error.message, 'error'); }
    finally { submit.disabled = false; }
  });

  byId('bf-logout')?.addEventListener('click', async (event) => {
    const control = event.currentTarget;
    control.disabled = true;
    try {
      await api.post('auth/logout', {});
      updateAccount(null);
      api.clearCsrfToken();
      cartItems.replaceChildren(); orderList.replaceChildren(); bookingList.replaceChildren(); cartTotal.textContent = '—';
      renderProducts(products);
      setMessage(authStatus, 'You are signed out.', 'success');
    } catch (error) { setMessage(authStatus, error.message, 'error'); }
    finally { control.disabled = false; }
  });

  forgotForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = forgotForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setMessage(forgotStatus, 'Sending request…');
    try {
      const result = await api.post('auth/password/forgot', { email: forgotForm.elements.email.value.trim() });
      setMessage(forgotStatus, result.message, 'success');
    } catch (error) { setMessage(forgotStatus, error.message, 'error'); }
    finally { submit.disabled = false; }
  });

  if (resetSection && resetForm && new URLSearchParams(window.location.search).has('token')) {
    resetSection.hidden = false;
    resetForm.elements.token.value = new URLSearchParams(window.location.search).get('token');
  }
  resetForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = resetForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setMessage(resetStatus, 'Updating your password…');
    try {
      await api.post('auth/password/reset', { token: resetForm.elements.token.value, newPassword: resetForm.elements.password.value });
      api.clearCsrfToken();
      resetForm.reset();
      resetSection.hidden = true;
      history.replaceState({}, '', window.location.pathname);
      setMessage(authStatus, 'Password reset. Sign in with your new password.', 'success');
    } catch (error) { setMessage(resetStatus, error.message, 'error'); }
    finally { submit.disabled = false; }
  });

  catalogForm?.addEventListener('submit', (event) => { event.preventDefault(); void loadProducts(); });
  categorySelect?.addEventListener('change', () => void loadProducts());

  byId('bf-check-availability')?.addEventListener('click', async (event) => {
    const control = event.currentTarget;
    control.disabled = true;
    bookingWorkspace.replaceChildren(element('option', '', 'Choose an available workspace'));
    try {
      const startsAt = localInputToIso(bookingForm.elements.startsAt.value);
      const endsAt = localInputToIso(bookingForm.elements.endsAt.value);
      if (Date.parse(endsAt) <= Date.parse(startsAt)) throw new Error('End time must be after start time.');
      setMessage(bookingAvailability, 'Checking workspace availability…');
      const params = new URLSearchParams({ startsAt, endsAt });
      const result = await api.get(`workspaces/availability?${params}`);
      const guestCount = Number(bookingForm.elements.guestCount.value || 1);
      const matchingWorkspaces = (result.items ?? []).filter((workspace) => workspace.capacity >= guestCount);
      for (const workspace of matchingWorkspaces) {
        const option = element('option', '', `${workspace.name} · ${workspace.capacity} guests · ${workspace.hourlyRateMinorUnits > 0 ? `${formatMoney(workspace.hourlyRateMinorUnits, workspace.currencyCode)}/hour` : 'rate to be confirmed'}`);
        option.value = workspace.id;
        bookingWorkspace.append(option);
      }
      setMessage(bookingAvailability, matchingWorkspaces.length ? `${matchingWorkspaces.length} workspace option(s) available for ${guestCount} guest(s).` : 'No workspace is available for that time and guest count.', matchingWorkspaces.length ? 'success' : 'info');
      renderWorkspaceCards(workspaces, new Set(matchingWorkspaces.map(({ id }) => id)));
      const submit = bookingForm.querySelector('button[type="submit"]');
      if (submit) submit.disabled = !currentUser || !bookingWorkspace.value;
    } catch (error) { setMessage(bookingAvailability, error.message, 'error'); }
    finally { control.disabled = false; }
  });

  bookingWorkspace?.addEventListener('change', () => {
    const submit = bookingForm.querySelector('button[type="submit"]');
    if (submit) submit.disabled = !currentUser || !bookingWorkspace.value;
  });

  if (bookingForm && bookingWorkspace) {
    const clearAvailability = () => {
      bookingWorkspace.replaceChildren(element('option', '', 'Check availability first'));
      renderWorkspaceCards(workspaces);
      setMessage(bookingAvailability, 'Your search changed. Check availability again.');
      const submit = bookingForm.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
    };
    for (const field of [bookingForm.elements.startsAt, bookingForm.elements.endsAt, bookingForm.elements.guestCount]) {
      field?.addEventListener('change', clearAvailability);
    }
  }

  bookingForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!currentUser) { window.location.href = 'login.html?next=services.html'; return; }
    if (!bookingWorkspace.value) { setMessage(bookingStatus, 'Check availability and select a workspace first.', 'error'); return; }
    const submit = bookingForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setMessage(bookingStatus, 'Submitting your booking…');
    try {
      const result = await api.post('bookings', { workspaceId: bookingWorkspace.value, startsAt: localInputToIso(bookingForm.elements.startsAt.value), endsAt: localInputToIso(bookingForm.elements.endsAt.value), guestCount: Number(bookingForm.elements.guestCount.value) });
      const room = result.item.workspace;
      const hourlyRate = room ? formatMoney(room.hourlyRateMinorUnits, room.currencyCode) : null;
      setMessage(bookingStatus, `Booking request submitted for ${room?.name ?? 'your workspace'}${hourlyRate ? ` at ${hourlyRate} per hour` : ''}.`, 'success');
      await loadBookings();
      bookingWorkspace.replaceChildren(element('option', '', 'Check availability again'));
    } catch (error) { setMessage(bookingStatus, error.message, 'error'); }
    finally { submit.disabled = false; }
  });

  byId('bf-checkout')?.addEventListener('click', async (event) => {
    const control = event.currentTarget;
    control.disabled = true;
    setMessage(cartStatus, 'Placing your order…');
    try {
      const result = await api.post('orders', {});
      setMessage(cartStatus, `Order ${result.item.id.slice(0, 8)} placed. Payment is not configured yet.`, 'success');
      await Promise.all([loadCart(), loadOrders()]);
    } catch (error) { setMessage(cartStatus, error.message, 'error'); }
    finally { control.disabled = false; }
  });

  contactForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = contactForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    setMessage(contactStatus, 'Sending your enquiry…');
    try {
      await api.post('contact', { name: contactForm.elements.name.value.trim(), email: contactForm.elements.email.value.trim(), category: contactForm.elements.category.value, message: contactForm.elements.message.value.trim() });
      contactForm.reset();
      if (currentUser) contactForm.elements.email.value = currentUser.email;
      setMessage(contactStatus, 'Your enquiry was sent. The team will review it.', 'success');
    } catch (error) { setMessage(contactStatus, error.message, 'error'); }
    finally { submit.disabled = false; }
  });

  async function start() {
    if (!root.querySelector('#bf-catalog-form, #bf-booking-form, #bf-auth-form, #bf-contact-form, #bf-workspace-cards')) return;
    try {
      let user = null;
      try {
        const result = await api.get('auth/me');
        user = result.user;
      } catch (error) {
        if (error.status !== 401) throw error;
      }
      updateAccount(user);
      await loadCategories();
      await loadProducts();
      await loadWorkspaces();
      if (user) setMessage(authStatus, 'Your session is ready.', 'success');
      await loadPrivateData();
    } catch (error) {
      const status = catalogStatus ?? bookingAvailability ?? accountState ?? contactStatus;
      setMessage(status, `Could not connect to Brew & Focus: ${error.message}`, 'error');
    }
  }

  void updateMode('login');
  updateAccount(null);
  void start();
}
