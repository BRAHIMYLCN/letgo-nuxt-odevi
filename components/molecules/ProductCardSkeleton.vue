<template>
  <div class="card">
    <div class="photo"><SkeletonBox height="100%" /></div>
    <div class="info">
      <SkeletonBox width="90%" height="18px" />
      <SkeletonBox width="70%" />
      <SkeletonBox width="50%" height="12px" />
      <SkeletonBox width="55%" height="20px" />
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
  height: var(--card-photo);
}

.info {
  display: grid;
  gap: 10px;
  padding: 36px 12px 16px;
}
</style>
