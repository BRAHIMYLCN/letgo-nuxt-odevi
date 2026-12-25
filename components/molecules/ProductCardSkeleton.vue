<template>
  <div class="card">
    <div class="photo"><SkeletonBox height="100%" /></div>
    <div class="info">
      <SkeletonBox width="55%" height="18px" />
      <SkeletonBox width="90%" />
      <SkeletonBox width="70%" height="12px" />
    </div>
  </div>
</template>

<style scoped>
.card {
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.photo {
  aspect-ratio: 4 / 3;
}

.info {
  display: grid;
  gap: 10px;
  padding: 12px;
}
</style>
