let semuaData = [];
let dataAktif = [];
let halaman = 1;
const perHalaman = 10;
const FORM_ORDER_URL = "https://form-order-cyan.vercel.app/";

function setGridClass(el, className) {
  if (!el) return;
  el.className = className;
}

function getSearchText(item) {
  return `
    ${item.nama || ""}
    ${item.kategori || ""}
    ${Array.isArray(item.keyword) ? item.keyword.join(" ") : (item.keyword || "")}
  `.toLowerCase();
}

function terapkanPencarian(keywordRaw, updateHash = false) {
  const keyword = (keywordRaw || "").toLowerCase().trim();
  halaman = 1;

  if (updateHash) {
    window.location.hash = keyword === "" ? "katalog" : `katalog/${keyword.replace(/\s+/g, "-")}`;
  }

  if (keyword === "") {
    dataAktif = semuaData;
  } else {
    const kataCari = keyword.split(/\s+/).filter(Boolean);
    dataAktif = semuaData.filter((item) => {
      const gabung = getSearchText(item);
      return kataCari.some((kata) => gabung.includes(kata));
    });
  }

  tampilkan();
}

fetch("data/katalog.json")
  .then((res) => res.json())
  .then((data) => {
    semuaData = Array.isArray(data) ? data : [];
    dataAktif = semuaData;

    const katalogEl = document.getElementById("katalog");
    setGridClass(katalogEl, "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 items-stretch");

    // Cek hash awal jika dibuka langsung ke #katalog/...
    const hash = window.location.hash || "";
    const searchInput = document.getElementById("search");

    if (hash.includes("katalog/")) {
      const slug = hash.split("katalog/")[1] || "";
      const kategoriCalon = slug.replace(/-/g, " ");
      const cocokKategori = semuaData.some((item) => item.kategori === slug);

      if (typeof bukaBagian === "function") bukaBagian("katalog-section", false);

      if (cocokKategori) {
        filterKategori(slug, false);
      } else if (searchInput) {
        searchInput.value = kategoriCalon;
        terapkanPencarian(kategoriCalon, false);
      } else {
        tampilkan();
      }
    } else {
      tampilkan();
    }

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        terapkanPencarian(this.value, true);
      });
    }
  })
  .catch((err) => {
    console.error("Gagal memuat data katalog:", err);
  });

function tampilkan() {
  const katalog = document.getElementById("katalog");
  if (!katalog) return;

  setGridClass(katalog, "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 items-stretch");

  if (!dataAktif.length) {
    katalog.innerHTML = `
      <div class="col-span-full luxury-panel p-8 text-center text-sm text-zinc-600">
        Tema tidak ditemukan. Coba kata kunci atau kategori lain.
      </div>
    `;
    renderPagination();
    return;
  }

  const start = (halaman - 1) * perHalaman;
  const end = start + perHalaman;
  const dataTampil = dataAktif.slice(start, end);

  katalog.innerHTML = dataTampil
    .map((item) => {
      const nama = item.nama || "Tema Undangan";
      const kategori = item.kategori || "";
      const linkPesan = `${FORM_ORDER_URL}?tema=${encodeURIComponent(nama)}&kategori=${encodeURIComponent(kategori)}`;

      return `
        <article class="bg-white rounded-2xl shadow-sm hover:shadow-xl transition duration-300 overflow-hidden border border-amber-900/10 flex flex-col h-full">
          <div class="aspect-[3/4] sm:aspect-[4/5] overflow-hidden bg-amber-50/70">
            <img src="${item.gambar}" alt="${nama}" loading="lazy" class="w-full h-full object-cover">
          </div>

          <div class="px-3 pt-3 text-center text-xs sm:text-sm font-semibold text-zinc-900 line-clamp-2 min-h-[36px]">
            ${nama}
          </div>

          <div class="text-center text-[#ee4d2d] text-xs sm:text-sm font-bold mt-1 mb-2.5">
            Rp55.000 - Rp250.000
          </div>

          <div class="p-2.5 sm:p-3 mt-auto flex flex-col gap-2">
            <a href="${item.link}" target="_blank" rel="noopener noreferrer"
               class="w-full text-center bg-zinc-900 hover:bg-black text-white py-2.5 rounded-xl text-xs sm:text-sm font-semibold active:scale-95 transition">
              👁️ Lihat Demo
            </a>
            <a href="${linkPesan}"
               class="w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-xl text-xs sm:text-sm font-semibold active:scale-95 transition">
              💬 Pesan Sekarang
            </a>
          </div>
        </article>
      `;
    })
    .join("");

  renderPagination();
}

function filterKategori(kategori, updateHash = true) {
  halaman = 1;
  dataAktif = kategori === "all"
    ? semuaData
    : semuaData.filter((item) => item.kategori === kategori);

  const searchInput = document.getElementById("search");
  if (searchInput) searchInput.value = "";

  if (updateHash) {
    window.location.hash = kategori === "all" ? "katalog" : `katalog/${kategori}`;
  }

  document.querySelectorAll(".btn-filter").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.kategori === kategori);
  });

  tampilkan();
}

/* =========================
   PAGINATION KATALOG
========================= */
function renderPagination() {
  const katalog = document.getElementById("katalog");
  if (!katalog) return;

  let container = document.getElementById("pagination");
  if (!container) {
    container = document.createElement("div");
    container.id = "pagination";
    container.className = "flex justify-center items-center gap-2.5 mt-7 flex-wrap";
    katalog.after(container);
  }

  const totalHalaman = Math.max(1, Math.ceil(dataAktif.length / perHalaman));

  container.innerHTML = `
    <button type="button" onclick="prevPage()" ${halaman === 1 ? "disabled" : ""}
      class="px-4 py-2 rounded-full border border-amber-900/15 bg-white text-xs sm:text-sm font-semibold transition ${halaman === 1 ? "opacity-40 cursor-not-allowed" : "hover:bg-amber-50"}">
      ← Prev
    </button>

    <div class="px-4 py-2 rounded-full bg-zinc-900 text-amber-300 text-xs sm:text-sm font-semibold">
      ${halaman} / ${totalHalaman}
    </div>

    <button type="button" onclick="nextPage()" ${halaman === totalHalaman ? "disabled" : ""}
      class="px-4 py-2 rounded-full bg-zinc-900 text-amber-300 text-xs sm:text-sm font-semibold transition ${halaman === totalHalaman ? "opacity-40 cursor-not-allowed" : "hover:bg-black"}">
      Next →
    </button>
  `;
}

function scrollKeKategori() {
  const el = document.getElementById("kategori");
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
  window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
}

function nextPage() {
  const totalHalaman = Math.ceil(dataAktif.length / perHalaman);
  if (halaman < totalHalaman) {
    halaman++;
    tampilkan();
    scrollKeKategori();
  }
}

function prevPage() {
  if (halaman > 1) {
    halaman--;
    tampilkan();
    scrollKeKategori();
  }
}

/* =========================
   PORTOFOLIO
========================= */
fetch("data/porto.json")
  .then((res) => res.json())
  .then((data) => {
    const porto = document.getElementById("portoList");
    const prevBtn = document.getElementById("prevPorto");
    const nextBtn = document.getElementById("nextPorto");
    const pageInfo = document.getElementById("pageInfo");
    if (!porto || !prevBtn || !nextBtn || !pageInfo) return;

    setGridClass(porto, "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5 items-stretch");

    const list = Array.isArray(data) ? data : [];
    const perPage = window.innerWidth < 768 ? 8 : 12;
    let currentPage = 1;
    const totalPages = Math.max(1, Math.ceil(list.length / perPage));

    function renderPage(page) {
      const start = (page - 1) * perPage;
      const slice = list.slice(start, start + perPage);

      porto.innerHTML = slice
        .map((item) => {
          const namaFormatted = (item.nama || "").replace(" Of ", " Of <br>");
          return `
            <div class="group luxury-panel p-2.5 h-full flex flex-col">
              <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="flex flex-col h-full">
                <div class="overflow-hidden rounded-2xl aspect-square bg-amber-50/70">
                  <img src="${item.gambar}" alt="${item.nama || "Portfolio"}" loading="lazy"
                       class="w-full h-full object-cover transition duration-500 group-hover:scale-105">
                </div>
                <div class="mt-2.5 text-center text-xs md:text-sm font-semibold leading-tight line-clamp-2 min-h-[38px] flex items-center justify-center">
                  ${namaFormatted}
                </div>
              </a>
            </div>
          `;
        })
        .join("");

      pageInfo.textContent = `${page} / ${totalPages}`;
      prevBtn.disabled = page === 1;
      nextBtn.disabled = page === totalPages;
      prevBtn.classList.toggle("opacity-40", page === 1);
      nextBtn.classList.toggle("opacity-40", page === totalPages);
    }

    renderPage(currentPage);

    nextBtn.addEventListener("click", () => {
      if (currentPage < totalPages) {
        currentPage++;
        renderPage(currentPage);
        document.getElementById("porto")?.scrollIntoView({ behavior: "smooth" });
      }
    });

    prevBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage--;
        renderPage(currentPage);
        document.getElementById("porto")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  })
  .catch((err) => {
    console.error("Gagal memuat data porto:", err);
  });

// === LOGIKA KERANJANG KUNING AFFILIATE ===
document.addEventListener("DOMContentLoaded", () => {
  const btnKeranjang = document.getElementById("btnKeranjangAffiliate");
  const modalAffiliate = document.getElementById("modalAffiliate");
  const closeModal = document.getElementById("closeModalAffiliate");
  const listContainer = document.getElementById("affiliateListContainer");
  const badge = document.getElementById("affiliateBadge");

  if (!btnKeranjang || !modalAffiliate) return;

  fetch("data/affiliate.json")
    .then((res) => res.json())
    .then((data) => {
      const items = Array.isArray(data) ? data : [];
      if (badge) badge.textContent = items.length;

      if (listContainer) {
        listContainer.innerHTML = items
          .map(
            (item) => `
            <div class="affiliate-item">
              <img src="${item.gambar}" alt="${item.nama}" loading="lazy">
              <div class="affiliate-info">
                <div class="affiliate-platform">${item.platform || "Rekomendasi"}</div>
                <div class="affiliate-title">${item.nama}</div>
                <div class="affiliate-price">${item.harga || ""}</div>
              </div>
              <a href="${item.link}" target="_blank" rel="noopener noreferrer" class="affiliate-buy-btn">
                Cek Produk
              </a>
            </div>
          `
          )
          .join("");
      }
    })
    .catch((err) => {
      console.error("Gagal memuat data affiliate:", err);
      btnKeranjang.style.display = "none";
    });

  btnKeranjang.addEventListener("click", () => {
    modalAffiliate.style.display = "flex";
  });

  closeModal?.addEventListener("click", () => {
    modalAffiliate.style.display = "none";
  });

  window.addEventListener("click", (e) => {
    if (e.target === modalAffiliate) {
      modalAffiliate.style.display = "none";
    }
  });
});
