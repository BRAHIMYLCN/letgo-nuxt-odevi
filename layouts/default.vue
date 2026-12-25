<template>
  <div class="layout">
    <a href="#icerik" class="skip">İçeriğe geç</a>
    <AppHeader />
    <CategoryBar />
    <main id="icerik" class="container main" tabindex="-1"><slot /></main>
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

.main {
  flex: 1;
  padding-block: 20px;
  outline: none;
}

/* Klavye ile gezenler için; odaklanınca görünür */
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
