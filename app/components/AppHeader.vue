<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
}>()
</script>

<template>
  <header class="app-header">
    <div class="app-header__copy">
      <h1>{{ title }}</h1>
      <p>{{ subtitle }}</p>
    </div>

    <div v-if="$slots.actions" class="app-header__actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 22px max(24px, calc((100vw - 1240px) / 2));
  background: #17283f;
  color: #fff;
}

.app-header h1 {
  margin: 0;
  font-size: 22px;
}

.app-header p {
  margin: 4px 0 0;
  color: #cad5e3;
  font-size: 13px;
}

.app-header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 760px) {
  .app-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
