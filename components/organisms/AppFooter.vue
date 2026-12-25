<script setup lang="ts">
const catalog = useCatalogStore()

// Gerçek letgo 5 sütunlu footer düzeni: Popüler Kategoriler, Popüler Sayfalar, letgo, Güven Damgası/Ödeme, Hızlı Erişim
const columns = computed(() =>
  [
    {
      title: 'Popüler Kategoriler',
      links: [
        { label: 'İkinci El Cep Telefonu', to: '/kategori/telefon' },
        { label: 'İkinci El Bilgisayar', to: '/kategori/elektronik' },
        { label: 'İkinci El Araba', to: '/kategori/araba' },
        { label: 'İkinci El Motosiklet', to: '/kategori/motosiklet' },
      ],
    },
    {
      title: 'Popüler Sayfalar',
      links: [
        { label: 'İkinci El Elektronik Ürünler', to: '/kategori/elektronik' },
        { label: 'İkinci El Ev & Yaşam', to: '/kategori/ev-yasam' },
        { label: 'Anne & Bebek & Oyuncak', to: '/kategori/anne-bebek-oyuncak' },
        { label: 'Giyim & Aksesuar', to: '/kategori/giyim-aksesuar' },
      ],
    },
    {
      title: SITE_NAME,
      links: [
        { label: 'Hakkımızda', to: '/hakkimizda' },
        { label: 'Yardım ve Destek', to: '/sss' },
        { label: 'İletişim', to: '/iletisim' },
        { label: 'Güvenlik ve İade', to: '/iade' },
      ],
    },
  ].filter((column) => column.links.length > 0 && catalog.categories.length >= 0),
)
</script>

<template>
  <footer class="footer">
    <div class="container inner">
      <FooterColumn
        v-for="column in columns"
        :key="column.title"
        :title="column.title"
        :links="column.links"
      />

      <div class="trust-col">
        <div class="trust-block">
          <SectionTitle :level="3" class="col-title">Güven Damgası</SectionTitle>
          <NuxtLink to="/iade" class="seal-link" aria-label="Güvenli alışveriş ve iade koşulları">
            <span class="seal">
              <BaseIcon name="shield" :size="18" />
              <span>GÜVEN</span>
            </span>
            <small>Alıcı korumalı ilanlar</small>
          </NuxtLink>
        </div>

        <div class="trust-block">
          <SectionTitle :level="3" class="col-title">Güvenli Alışveriş</SectionTitle>
          <div class="pay-badges" aria-label="Desteklenen ödeme simülasyonu yöntemleri">
            <span class="pay-chip mc">MC</span>
            <span class="pay-chip visa">VISA</span>
            <span class="pay-chip troy">troy</span>
            <span class="pay-chip ssl">
              <BaseIcon name="shield" :size="12" /> SSL
            </span>
          </div>
        </div>
      </div>

      <div class="quick-col">
        <SectionTitle :level="3" class="col-title">Hızlı Erişim</SectionTitle>
        <div class="circle-links">
          <NuxtLink to="/ara" class="circle-btn" aria-label="Tüm ilanları keşfet">
            <BaseIcon name="search" :size="16" />
          </NuxtLink>
          <NuxtLink to="/favoriler" class="circle-btn" aria-label="Favorilerim">
            <BaseIcon name="heart" :size="16" />
          </NuxtLink>
          <NuxtLink to="/sepet" class="circle-btn" aria-label="Sepetim">
            <BaseIcon name="cart" :size="16" />
          </NuxtLink>
          <NuxtLink to="/hesabim" class="circle-btn" aria-label="Hesabım">
            <BaseIcon name="user" :size="16" />
          </NuxtLink>
          <NuxtLink to="/ilan-ver" class="circle-btn" aria-label="İlan ver">
            <BaseIcon name="camera" :size="16" />
          </NuxtLink>
        </div>

        <div class="dark-badges">
          <NuxtLink to="/ilan-ver" class="dark-badge">
            <BaseIcon name="camera" :size="16" />
            <span>
              <small>Ücretsiz</small>
              <strong>Hemen İlan Ver</strong>
            </span>
          </NuxtLink>
          <NuxtLink to="/kampanya/telefon-firsatlari" class="dark-badge">
            <BaseIcon name="bolt" :size="16" filled />
            <span>
              <small>Keşfet</small>
              <strong>Günün Fırsatları</strong>
            </span>
          </NuxtLink>
        </div>
      </div>
    </div>

    <div class="bottom">
      <div class="container bottom-inner">
        <span>Türkiye'de ikinci el eşya al ve sat. © 2026 {{ SITE_NAME }} · Eğitim projesi</span>
        <nav aria-label="Yasal ve kurumsal bağlantılar">
          <NuxtLink to="/kullanim-kosullari">Kullanım Koşulları</NuxtLink>
          <NuxtLink to="/gizlilik">Gizlilik Bildirimi</NuxtLink>
          <NuxtLink to="/iade">İade ve Değişim</NuxtLink>
          <NuxtLink to="/sss">SSS</NuxtLink>
          <NuxtLink to="/iletisim">İletişim</NuxtLink>
          <NuxtLink to="/hakkimizda">Hakkımızda</NuxtLink>
        </nav>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  margin-top: 44px;
  border-top: 1px solid var(--line);
  background: var(--surface);
}

.inner {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(0, 1.05fr) minmax(0, 1.15fr);
  gap: 28px 32px;
  padding-block: 36px 32px;
}

.col-title {
  margin-bottom: 10px;
  font-size: 14.5px;
  font-weight: 700;
}

.trust-col,
.quick-col {
  display: grid;
  align-content: start;
  gap: 18px;
}

.seal-link {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 12.5px;
}

.seal {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border: 2px solid #2aa9e0;
  border-radius: 50%;
  color: #0c74a8;
  font-size: 8.5px;
  font-weight: 800;
  line-height: 1.1;
}

.pay-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.pay-chip {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 26px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--surface);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.3px;
}

.mc {
  color: #eb001b;
}

.visa {
  color: #1a1f71;
}

.troy {
  color: #0095b6;
}

.ssl {
  color: var(--text);
}

.circle-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.circle-btn {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--field);
  color: var(--text);
  transition: background 0.15s, color 0.15s;
}

.circle-btn:hover {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.dark-badges {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.dark-badge {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: var(--radius-small);
  background: var(--text);
  color: #fff;
  line-height: 1.15;
  transition: filter 0.15s;
}

.dark-badge:hover {
  filter: brightness(1.15);
}

.dark-badge svg {
  flex: none;
  color: var(--accent);
}

.dark-badge small {
  display: block;
  color: rgb(255 255 255 / 72%);
  font-size: 10px;
}

.dark-badge strong {
  font-size: 11.5px;
  font-weight: 700;
}

.bottom {
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 12.5px;
}

.bottom-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-block: 16px;
}

.bottom-inner nav {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.bottom-inner nav a:hover {
  color: var(--primary-dark);
}

@media (max-width: 1200px) {
  .inner {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .inner {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .inner {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }

  .dark-badges {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
