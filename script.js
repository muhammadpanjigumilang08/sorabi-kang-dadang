const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isFinePointer = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
const WA_NUMBER = document.body.dataset.wa || "6285312407674";

// Tempel URL Web App Google Apps Script (/exec) di bawah ini agar pesanan
// otomatis masuk ke file Google Sheets baru setiap hari.
// Lihat panduan & kode siap pakai di file google-apps-script.gs
const SHEET_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbxPKxb0U0tHwNXTn7kdfb4t6S1dfoHgNeW3-V8z0U9TNb_RmF9flCowYopv9jFTEw/exec";

// ============================================================
// Navigasi Mobile
// ============================================================
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function closeMobileMenu() {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

// ============================================================
// 7. Dropdown Menu (Hover di Desktop + Klik di Mobile/Keyboard)
// ============================================================
const dropdowns = document.querySelectorAll("[data-dropdown]");

function closeAllDropdowns(except = null) {
  dropdowns.forEach((dd) => {
    if (dd !== except) {
      dd.classList.remove("open");
      const btn = dd.querySelector(".dropdown-trigger");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });
}

dropdowns.forEach((dd) => {
  const trigger = dd.querySelector(".dropdown-trigger");
  if (!trigger) return;

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = !dd.classList.contains("open");
    closeAllDropdowns(willOpen ? dd : null);
    dd.classList.toggle("open", willOpen);
    trigger.setAttribute("aria-expanded", String(willOpen));
  });

  if (isFinePointer) {
    dd.addEventListener("mouseenter", () => {
      closeAllDropdowns(dd);
      dd.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
    });
    dd.addEventListener("mouseleave", () => {
      dd.classList.remove("open");
      trigger.setAttribute("aria-expanded", "false");
    });
  }
});

document.addEventListener("click", (e) => {
  if (!e.target.closest("[data-dropdown]")) {
    closeAllDropdowns();
  }
});

// ============================================================
// 9. Smooth Scrolling untuk semua tautan anchor
// ============================================================
const siteHeader = document.getElementById("siteHeader");

function smoothScrollToTarget(targetEl) {
  if (!targetEl) return;
  const headerOffset = (siteHeader ? siteHeader.offsetHeight : 72) + 12;
  const elementTop = targetEl.getBoundingClientRect().top + window.scrollY;
  const top = Math.max(0, elementTop - headerOffset);
  window.scrollTo({
    top,
    behavior: prefersReducedMotion ? "auto" : "smooth",
  });
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const href = anchor.getAttribute("href");
    if (!href || href === "#") return;
    const target = document.querySelector(href);
    if (!target) return;

    e.preventDefault();

    const filterTarget = anchor.dataset.filterLink;
    if (filterTarget) {
      applyMenuFilter(filterTarget);
    }

    closeAllDropdowns();
    closeMobileMenu();

    if (href === "#beranda") {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    } else {
      smoothScrollToTarget(target);
    }
  });
});

// ============================================================
// 5. Sticky Header mengecil + Scroll Progress + 10. Back to Top
// ============================================================
const scrollProgress = document.getElementById("scrollProgress");
const backToTopBtn = document.getElementById("backToTop");
const progressRingBar = document.getElementById("progressRingBar");
const ringCircumference = 2 * Math.PI * 24;
if (progressRingBar) {
  progressRingBar.style.strokeDasharray = `${ringCircumference}`;
  progressRingBar.style.strokeDashoffset = `${ringCircumference}`;
}

const parallaxEls = document.querySelectorAll("[data-parallax]");

function updateScrollUI() {
  const scrollY = window.scrollY || document.documentElement.scrollTop;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

  siteHeader.classList.toggle("scrolled", scrollY > 40);

  if (scrollProgress) {
    scrollProgress.style.width = `${progress * 100}%`;
  }

  if (backToTopBtn) {
    backToTopBtn.classList.toggle("show", scrollY > 320);
  }
  if (progressRingBar) {
    progressRingBar.style.strokeDashoffset = `${ringCircumference * (1 - progress)}`;
  }

  if (!prefersReducedMotion) {
    parallaxEls.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax || "0.1");
      const offset = scrollY * speed;
      el.style.transform = el.classList.contains("hero-blob") ? `rotate(-13deg) translateY(${offset}px)` : `translateY(${offset}px)`;
    });
  }
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

if (backToTopBtn) {
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
}

// ============================================================
// 1. Magnetic Button: tombol ketarik halus ke kursor
// ============================================================
if (isFinePointer && !prefersReducedMotion) {
  document.querySelectorAll(".magnetic").forEach((btn) => {
    const strength = btn.classList.contains("cart-fab") || btn.classList.contains("back-to-top") ? 0.34 : 0.24;

    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      btn.style.transform = `translate(${(relX * strength).toFixed(2)}px, ${(relY * strength).toFixed(2)}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

// ============================================================
// 2. Spotlight Card: cahaya ngikutin mouse + border glow
// ============================================================
if (isFinePointer) {
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
    });
  });
}

// ============================================================
// 3. Tilt Card: kartu miring 3D ngikutin mouse
// ============================================================
if (isFinePointer && !prefersReducedMotion) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    const maxTilt = card.classList.contains("hero-image-frame") ? 7 : 6;

    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = (px - 0.5) * (maxTilt * 2);
      const rotateX = (0.5 - py) * (maxTilt * 2);
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015, 1.015, 1.015)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
}

// ============================================================
// 8. Custom Cursor (Dual-layer dot + smooth lerp ring)
// ============================================================
if (isFinePointer && !prefersReducedMotion) {
  const dot = document.getElementById("cursorDot");
  const ring = document.getElementById("cursorRing");
  const label = document.getElementById("cursorLabel");

  if (dot && ring && label) {
    document.body.classList.add("has-custom-cursor");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
      document.body.classList.add("cursor-visible");
    });

    document.addEventListener("mouseleave", () => {
      document.body.classList.remove("cursor-visible");
    });

    window.addEventListener("mousedown", () => ring.classList.add("is-down"));
    window.addEventListener("mouseup", () => ring.classList.remove("is-down"));

    function animateRing() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.left = `${ringX}px`;
      ring.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    }
    requestAnimationFrame(animateRing);

    const interactiveSelector = "a, button, [role='menuitem'], [data-cursor]";
    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest(interactiveSelector);
      if (!target) {
        ring.classList.remove("is-hover", "is-label");
        dot.classList.remove("is-hover", "is-label");
        label.textContent = "";
        return;
      }

      const customText = target.dataset.cursor;
      if (customText) {
        label.textContent = customText;
        ring.classList.add("is-label");
        ring.classList.remove("is-hover");
        dot.classList.add("is-label");
      } else {
        label.textContent = "";
        ring.classList.add("is-hover");
        ring.classList.remove("is-label");
        dot.classList.add("is-hover");
      }
    });
  }
}

// ============================================================
// 4. Scroll Reveal dengan stagger bertahap
// ============================================================
document.querySelectorAll(".menu-grid .menu-card").forEach((card, index) => {
  card.style.setProperty("--reveal-delay", `${(index % 3) * 80}ms`);
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ============================================================
// Status Buka / Tutup Otomatis (WIB - Sabtu & Minggu 05.30–09.30)
// ============================================================
let isStoreOpen = false;
const storeStatusEl = document.getElementById("storeStatus");
const checkoutBtn = document.getElementById("checkoutBtn");

function updateStoreStatus() {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Jakarta",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });

    const weekday = map.weekday; // Sat, Sun, Mon, ...
    const hour = Number(map.hour === "24" ? 0 : map.hour);
    const minute = Number(map.minute);
    const totalMinutes = hour * 60 + minute;

    const isWeekend = weekday === "Sat" || weekday === "Sun";
    const openMinutes = 5 * 60 + 30; // 05.30 WIB
    const closeMinutes = 9 * 60 + 30; // 09.30 WIB

    isStoreOpen = isWeekend && totalMinutes >= openMinutes && totalMinutes <= closeMinutes;

    if (storeStatusEl) {
      storeStatusEl.classList.remove("is-checking", "is-open", "is-closed");
      const textEl = storeStatusEl.querySelector(".status-text");

      if (isStoreOpen) {
        storeStatusEl.classList.add("is-open");
        if (textEl) textEl.textContent = "Buka Sekarang · Tutup 09.30 WIB";
      } else {
        storeStatusEl.classList.add("is-closed");
        let label = "Tutup · Pre-Order via WA (Sab–Min 05.30–09.30 WIB)";
        if (isWeekend && totalMinutes < openMinutes) {
          label = "Buka Pukul 05.30 WIB · Pre-Order Yuk!";
        } else if (weekday === "Sun" && totalMinutes > closeMinutes) {
          label = "Tutup · Buka Lagi Sabtu 05.30 WIB";
        }
        if (textEl) textEl.textContent = label;
      }
    }

    if (checkoutBtn) {
      checkoutBtn.innerHTML = isStoreOpen ? "Pesan via WhatsApp <span>↗</span>" : "Pre-Order via WhatsApp <span>↗</span>";
    }
  } catch (err) {
    if (storeStatusEl) {
      const textEl = storeStatusEl.querySelector(".status-text");
      if (textEl) textEl.textContent = "Sabtu – Minggu · 05.30 – 09.30 WIB";
    }
  }
}

updateStoreStatus();
setInterval(updateStoreStatus, 60000);

// ============================================================
// Filter kategori menu
// ============================================================
function applyMenuFilter(filter) {
  document.querySelectorAll(".tab").forEach((item) => {
    const active = item.dataset.filter === filter;
    item.classList.toggle("active", active);
    item.setAttribute("aria-selected", String(active));
  });
  document.querySelectorAll(".menu-card").forEach((card) => {
    const hide = filter !== "all" && card.dataset.category !== filter;
    card.classList.toggle("hide", hide);
    if (!hide) card.classList.add("visible");
  });
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => applyMenuFilter(tab.dataset.filter));
});

// ============================================================
// Helpers localStorage & Escaping
// ============================================================
const CART_STORAGE_KEY = "skd_cart_v1";
const REVIEWS_STORAGE_KEY = "skd_reviews_v1";

function safeGetStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSetStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika penyimpanan browser dibatasi
  }
}

function escapeHtml(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// ============================================================
// Keranjang + localStorage + Form Data Pemesanan + WhatsApp
// ============================================================
const cart = safeGetStorage(CART_STORAGE_KEY, {});
const cartOverlay = document.getElementById("cartOverlay");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const cartFab = document.getElementById("cartFab");
const toast = document.getElementById("toast");
const rupiah = (value) => "Rp" + Number(value).toLocaleString("id-ID");

const orderNameInput = document.getElementById("orderName");
const orderMethodSelect = document.getElementById("orderMethod");
const orderTimeInput = document.getElementById("orderTime");
const orderAddressInput = document.getElementById("orderAddress");
const orderNoteInput = document.getElementById("orderNote");
const addressGroup = document.getElementById("addressGroup");

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function bumpCartBadge() {
  cartFab.classList.remove("bump");
  void cartFab.offsetWidth;
  cartFab.classList.add("bump");
  setTimeout(() => cartFab.classList.remove("bump"), 300);
}

function saveCart() {
  safeSetStorage(CART_STORAGE_KEY, cart);
}

function renderCart() {
  const entries = Object.entries(cart);
  const count = entries.reduce((sum, [, item]) => sum + item.qty, 0);
  const total = entries.reduce((sum, [, item]) => sum + item.price * item.qty, 0);
  cartCount.textContent = count;
  cartTotal.textContent = rupiah(total);

  if (!entries.length) {
    cartItems.innerHTML = '<p class="empty-cart">Keranjangmu masih kosong. Yuk pilih menu favorit!</p>';
    return;
  }

  cartItems.innerHTML = entries
    .map(
      ([name, item]) => `
    <div class="cart-line">
      <div><b>${escapeHtml(name)}</b><small>${rupiah(item.price)} / item</small></div>
      <div class="qty-control">
        <button type="button" aria-label="Kurangi ${escapeHtml(name)}" data-action="minus" data-name="${escapeHtml(name)}">−</button>
        <span>${item.qty}</span>
        <button type="button" aria-label="Tambah ${escapeHtml(name)}" data-action="plus" data-name="${escapeHtml(name)}">+</button>
      </div>
    </div>`,
    )
    .join("");
}

document.querySelectorAll(".add-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    if (!cart[name]) cart[name] = { price, qty: 0 };
    cart[name].qty += 1;
    saveCart();
    renderCart();
    bumpCartBadge();
    showToast(`${name} ditambahkan ✓`);
  });
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = cart[button.dataset.name];
  if (!item) return;
  item.qty += button.dataset.action === "plus" ? 1 : -1;
  if (item.qty <= 0) delete cart[button.dataset.name];
  saveCart();
  renderCart();
});

document.getElementById("clearCartBtn").addEventListener("click", () => {
  const keys = Object.keys(cart);
  if (!keys.length) return;
  keys.forEach((k) => delete cart[k]);
  saveCart();
  renderCart();
  showToast("Keranjang dikosongkan");
});

const addressLabel = document.querySelector('label[for="orderAddress"]');
const pickupInfo = document.getElementById("pickupInfo");

function syncOrderMethodUI() {
  const isDelivery = orderMethodSelect.value.includes("Antar");
  if (addressGroup) addressGroup.hidden = false;
  if (addressLabel) {
    addressLabel.textContent = isDelivery ? "Alamat Lengkap Pengantaran *" : "Alamat / Lokasi (Opsional untuk Ambil Sendiri)";
  }
  if (orderAddressInput) {
    orderAddressInput.required = isDelivery;
    orderAddressInput.placeholder = isDelivery ? "Wajib diisi: nama blok / jalan & patokan rumah..." : "Opsional (wajib jika memilih Antar / Delivery)...";
  }
  if (pickupInfo) pickupInfo.hidden = isDelivery;
}

orderMethodSelect.addEventListener("change", syncOrderMethodUI);
syncOrderMethodUI();

function openCart() {
  cartOverlay.classList.add("open");
  cartOverlay.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartOverlay.classList.remove("open");
  cartOverlay.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

cartFab.addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", (event) => {
  if (event.target === cartOverlay) closeCart();
});

checkoutBtn.addEventListener("click", () => {
  const entries = Object.entries(cart);
  if (!entries.length) {
    showToast("Pilih menu terlebih dahulu ya!");
    return;
  }

  const name = orderNameInput.value.trim();
  const method = orderMethodSelect.value;
  const isDelivery = method.includes("Antar");
  const address = orderAddressInput.value.trim();
  const time = orderTimeInput.value.trim();
  const note = orderNoteInput.value.trim();

  if (!name) {
    orderNameInput.focus();
    showToast("Isi nama pemesan dulu ya!");
    return;
  }

  if (isDelivery && !address) {
    orderAddressInput.focus();
    showToast("Isi alamat lengkap untuk pengantaran!");
    return;
  }

  const lines = entries.map(([itemName, item]) => `• ${itemName} x${item.qty} = ${rupiah(item.price * item.qty)}`);
  const total = entries.reduce((sum, [, item]) => sum + item.price * item.qty, 0);
  const orderType = isStoreOpen ? "PESANAN" : "PRE-ORDER";

  // Kirim otomatis ke Google Sheets harian jika SHEET_WEBAPP_URL sudah diisi
  if (SHEET_WEBAPP_URL && SHEET_WEBAPP_URL.trim().startsWith("http")) {
    const orderPayload = {
      tipePesanan: orderType,
      nama: name,
      metode: method,
      alamat: address || (isDelivery ? "" : "Ambil di lokasi"),
      jamAmbilAntar: time || "-",
      detailPesanan: entries.map(([itemName, item]) => `${itemName} x${item.qty}`).join(", "),
      total,
      catatan: note || "-",
    };

    try {
      fetch(SHEET_WEBAPP_URL.trim(), {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(orderPayload),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Tetap lanjutkan checkout ke WhatsApp meski pengiriman sheet gagal
    }
  }

  const messageParts = [`Halo Sorabi Kang Dadang, saya ingin *${orderType}*:`, "", ...lines, "", `*Total: ${rupiah(total)}*`, "", `Nama: ${name}`, `Metode: ${method}`];

  if (address) messageParts.push(`Alamat: ${address}`);
  if (time) messageParts.push(`Jam Ambil/Antar: ${time}`);
  if (note) messageParts.push(`Catatan: ${note}`);
  messageParts.push("", "Mohon konfirmasi pesanan saya. Terima kasih!");

  const encoded = encodeURIComponent(messageParts.join("\n"));
  const waUrl = ["https://", "wa.me/", WA_NUMBER, "?text=", encoded].join("");
  window.open(waUrl, "_blank", "noopener");
});

// ============================================================
// Ulasan & Komentar Pelanggan (tersimpan di localStorage)
// ============================================================
const defaultReviews = [
  {
    id: "sample-1",
    name: "Kang Rian",
    rating: 5,
    menu: "Sorabi Telor + Sambal Oncom",
    comment: "Sorabinya lembut, wangi khas Sunda, dan sambal oncomnya gurih pas banget buat sarapan pagi akhir pekan!",
    date: "Contoh Ulasan",
    isSample: true,
  },
  {
    id: "sample-2",
    name: "Teh Nina",
    rating: 5,
    menu: "Sorabi Gula Kinca",
    comment: "Manis gula kincanya nggak bikin enek, apalagi dimakan selagi hangat bareng keluarga. Dijamin ngeunah!",
    date: "Contoh Ulasan",
    isSample: true,
  },
];

let reviews = safeGetStorage(REVIEWS_STORAGE_KEY, null);
if (!Array.isArray(reviews)) {
  reviews = [...defaultReviews];
}

const starCaptions = {
  1: "Perlu ditingkatkan",
  2: "Lumayan",
  3: "Enak",
  4: "Enak banget!",
  5: "Mantap pisan!",
};

let selectedRating = 5;
const starBtns = document.querySelectorAll("#starPicker .star-btn");
const starCaption = document.getElementById("starCaption");
const reviewForm = document.getElementById("reviewForm");
const reviewList = document.getElementById("reviewList");
const avgRatingEl = document.getElementById("avgRating");
const reviewCountEl = document.getElementById("reviewCount");

function setStarRating(value) {
  selectedRating = value;
  starBtns.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.value) <= value);
  });
  if (starCaption) starCaption.textContent = starCaptions[value] || "";
}

starBtns.forEach((btn) => {
  btn.addEventListener("click", () => setStarRating(Number(btn.dataset.value)));
});

function renderReviews() {
  if (!reviewList) return;

  const totalCount = reviews.length;
  const avg = totalCount > 0 ? (reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / totalCount).toFixed(1) : "0.0";

  if (avgRatingEl) avgRatingEl.textContent = avg;
  if (reviewCountEl) reviewCountEl.textContent = `(${totalCount} ulasan)`;

  if (!totalCount) {
    reviewList.innerHTML = '<div class="review-card"><p>Belum ada ulasan. Jadilah yang pertama memberikan komentar!</p></div>';
    return;
  }

  reviewList.innerHTML = reviews
    .map((r) => {
      const initials = (r.name || "P").trim().charAt(0).toUpperCase();
      const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
      return `
      <article class="review-card">
        <div class="review-card-top">
          <div class="review-author">
            <span class="review-avatar" aria-hidden="true">${escapeHtml(initials)}</span>
            <div>
              <b>${escapeHtml(r.name)}</b>
              <small>${escapeHtml(r.date || "Baru saja")}</small>
            </div>
          </div>
          <span class="review-stars" aria-label="${r.rating} dari 5 bintang">${stars}</span>
        </div>
        <span class="review-badge">${escapeHtml(r.menu)}</span>
        <p>${escapeHtml(r.comment)}</p>
        ${
          r.isSample
            ? ""
            : `<div class="review-card-foot">
                <span>Tersimpan di perangkat ini</span>
                <button type="button" class="delete-review-btn" data-delete-review="${escapeHtml(r.id)}">Hapus</button>
              </div>`
        }
      </article>`;
    })
    .join("");
}

if (reviewForm) {
  reviewForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("reviewName");
    const menuInput = document.getElementById("reviewMenu");
    const textInput = document.getElementById("reviewText");

    const name = nameInput.value.trim();
    const menu = menuInput.value;
    const comment = textInput.value.trim();

    if (!name || !comment) {
      showToast("Nama dan komentar wajib diisi ya!");
      return;
    }

    const today = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date());

    reviews.unshift({
      id: `rev-${Date.now()}`,
      name,
      rating: selectedRating,
      menu,
      comment,
      date: today,
      isSample: false,
    });

    safeSetStorage(REVIEWS_STORAGE_KEY, reviews);
    renderReviews();
    reviewForm.reset();
    setStarRating(5);
    showToast("Terima kasih atas ulasannya! ★");
  });
}

if (reviewList) {
  reviewList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-delete-review]");
    if (!btn) return;
    const id = btn.dataset.deleteReview;
    reviews = reviews.filter((r) => r.id !== id);
    safeSetStorage(REVIEWS_STORAGE_KEY, reviews);
    renderReviews();
    showToast("Ulasan dihapus");
  });
}

// ============================================================
// Gallery Lightbox Modal
// ============================================================
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxTriggers = Array.from(document.querySelectorAll("[data-lightbox-index]"));
let currentLightboxIndex = 0;

function showLightboxSlide(index) {
  if (!lightboxTriggers.length) return;
  currentLightboxIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
  const trigger = lightboxTriggers[currentLightboxIndex];
  const img = trigger.querySelector("img");
  if (!img) return;
  lightboxImg.src = img.currentSrc || img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = trigger.dataset.caption || img.alt;
}

function openLightbox(index) {
  showLightboxSlide(index);
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  if (!cartOverlay.classList.contains("open")) {
    document.body.style.overflow = "";
  }
}

lightboxTriggers.forEach((btn, idx) => {
  btn.addEventListener("click", () => openLightbox(idx));
});

document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
document.getElementById("lightboxPrev").addEventListener("click", () => {
  showLightboxSlide(currentLightboxIndex - 1);
});
document.getElementById("lightboxNext").addEventListener("click", () => {
  showLightboxSlide(currentLightboxIndex + 1);
});
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeLightbox();
    closeCart();
    closeAllDropdowns();
    closeMobileMenu();
  }
  if (lightbox.classList.contains("open")) {
    if (event.key === "ArrowLeft") showLightboxSlide(currentLightboxIndex - 1);
    if (event.key === "ArrowRight") showLightboxSlide(currentLightboxIndex + 1);
  }
});

// ============================================================
// Inisialisasi
// ============================================================
document.getElementById("year").textContent = new Date().getFullYear();
renderCart();
renderReviews();
