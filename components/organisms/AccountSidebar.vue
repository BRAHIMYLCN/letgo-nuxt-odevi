<script setup lang="ts">
/** Hesap düzeninin sol yan menüsü (mobilde yatay kayan sekmeler). */
const { auth, logout } = useAuth()
const favorites = useFavoritesStore()
const ui = useUiStore()

const links = computed(() => [
  { label: 'Profilim', to: '/hesabim', icon: 'user' as const, count: 0 },
  { label: 'Siparişlerim', to: '/hesabim/siparisler', icon: 'box' as const, count: 0 },
  { label: 'Adreslerim', to: '/hesabim/adresler', icon: 'pin' as const, count: 0 },
  {
    label: 'Favorilerim',
    to: '/favoriler',
    icon: 'heart' as const,
    count: favorites.ids.length,
  },
  { label: 'Yorumlarım', to: '/hesabim/yorumlar', icon: 'edit' as const, count: 0 },
])

async function handleLogout() {
  await logout()
  return navigateTo('/')
}
</script>

<template>
  <aside class="sidebar" aria-label="Hesap menüsü">
    <div v-if="auth.user" class="profile">
      <UserAvatar :name="auth.user.displayName || auth.user.email" />
      <div class="identity">
        <p class="name">{{ auth.user.displayName }}</p>
        <p class="email">{{ auth.user.email }}</p>
        <BaseBadge v-if="auth.isDemo" tone="info" class="demo-badge">Demo test</BaseBadge>
      </div>
    </div>
    <div v-else class="guest">
      <p class="guest-title">Misafir olarak geziyorsun</p>
      <p class="guest-text">Siparişlerin ve adreslerin için giriş yapabilirsin.</p>
      <BaseButton variant="soft" block @click="ui.loginOpen = true">Giriş yap</BaseButton>
    </div>

    <nav class="nav" aria-label="Hesap sayfaları">
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="nav-link">
        <BaseIcon :name="link.icon" :size="18" />
        <span>{{ link.label }}</span>
        <span v-if="link.count" class="count">{{ link.count }}</span>
      </NuxtLink>

      <button v-if="auth.user" type="button" class="nav-link logout" @click="handleLogout">
        <BaseIcon name="logout" :size="18" />
        <span>Çıkış yap</span>
      </button>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  display: grid;
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.profile {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
}

.identity {
  display: grid;
  gap: 2px;
  min-width: 0;
}

.name {
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.email {
  overflow: hidden;
  color: var(--muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.identity .demo-badge {
  justify-self: start;
  margin-top: 4px;
}

.guest {
  display: grid;
  gap: 8px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--line);
}

.guest-title {
  font-size: 14px;
  font-weight: 700;
}

.guest-text {
  color: var(--muted);
  font-size: 13px;
}

.nav {
  display: grid;
  gap: 4px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 0;
  border-radius: var(--radius-small);
  background: transparent;
  color: var(--text);
  font-size: 14px;
  font-weight: 500;
  text-align: left;
  white-space: nowrap;
  transition: background 0.15s, color 0.15s;
}

.nav-link:hover,
.nav-link.router-link-exact-active {
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 600;
}

.count {
  min-width: 20px;
  margin-left: auto;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--primary-dark);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
}

.logout {
  margin-top: 6px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
  border-radius: 0 0 var(--radius-small) var(--radius-small);
  color: var(--muted);
}

@media (max-width: 900px) {
  .sidebar {
    padding: 12px;
  }

  .nav {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
  }

  .logout {
    margin-top: 0;
    padding-top: 10px;
    border-top: 0;
  }
}
</style>
