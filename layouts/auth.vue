<template>
  <div class="auth-layout">
    <a href="#icerik" class="skip">İçeriğe geç</a>
    <header class="auth-header">
      <div class="container inner">
        <AppLogo />
        <NuxtLink to="/" class="back">
          <BaseIcon name="chevron-left" :size="16" />
          <span>Ana sayfaya dön</span>
        </NuxtLink>
      </div>
    </header>

    <main id="icerik" class="main" tabindex="-1">
      <div class="card">
        <slot />
      </div>
    </main>

    <footer class="auth-footer">
      <span>{{ SITE_NAME }} · Web Programlama dönem projesi</span>
    </footer>
    <ToastList />
  </div>
</template>

<style scoped>
.auth-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: linear-gradient(160deg, var(--primary-soft) 0%, var(--page) 45%);
}

.auth-header {
  border-bottom: 1px solid var(--line);
  background: var(--surface);
}

.inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 68px;
}

.back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--muted);
  font-size: 14px;
  font-weight: 600;
}

.back:hover {
  color: var(--primary-dark);
}

.main {
  display: grid;
  flex: 1;
  place-items: center;
  padding: 28px 16px;
  outline: none;
}

.card {
  width: min(460px, 100%);
  padding: 28px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}

.auth-footer {
  padding: 16px;
  color: var(--muted);
  font-size: 13px;
  text-align: center;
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

@media (max-width: 600px) {
  .card {
    padding: 22px 18px;
  }
}
</style>
