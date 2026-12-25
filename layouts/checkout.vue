<template>
  <div class="checkout-layout">
    <a href="#icerik" class="skip">İçeriğe geç</a>
    <CheckoutHeader />
    <main id="icerik" class="container main" tabindex="-1"><slot /></main>
    <footer class="checkout-footer">
      <div class="container foot-inner">
        <span><BaseIcon name="shield" :size="15" /> Güvenli ödeme simülasyonu</span>
        <span>{{ SITE_NAME }} · Web Programlama dönem projesi</span>
      </div>
    </footer>
    <ToastList />
  </div>
</template>

<style scoped>
.checkout-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main {
  flex: 1;
  padding-block: 24px;
  outline: none;
}

.checkout-footer {
  margin-top: 32px;
  border-top: 1px solid var(--line);
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
}

.foot-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-block: 16px;
}

.foot-inner span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.skip {
  position: absolute;
  top: -60px;
  left: 16px;
  z-index: 30;
  padding: 10px 16px;
  border-radius: var(--radius-small);
  background: var(--primary-dark);
  color: #fff;
}

.skip:focus {
  top: 10px;
}
</style>
