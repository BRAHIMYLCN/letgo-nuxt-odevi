<template>
  <div class="layout">
    <a href="#icerik" class="skip">İçeriğe geç</a>
    <AppHeader />
    <CategoryBar />
    <div class="container account-grid">
      <AccountSidebar class="aside" />
      <main id="icerik" class="content" tabindex="-1"><slot /></main>
    </div>
    <AppFooter />
    <MobileMenu />
    <MiniCart />
    <QuickViewModal />
    <LoginModal />
    <ToastList />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.account-grid {
  display: grid;
  flex: 1;
  grid-template-columns: 270px minmax(0, 1fr);
  align-items: start;
  gap: 24px;
  padding-block: 24px;
}

.aside {
  position: sticky;
  top: 90px;
}

.content {
  min-width: 0;
  outline: none;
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

@media (max-width: 1200px) {
  .account-grid {
    grid-template-columns: 230px minmax(0, 1fr);
    gap: 18px;
  }
}

@media (max-width: 900px) {
  .account-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .aside {
    position: static;
  }
}
</style>
