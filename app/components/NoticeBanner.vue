<script setup lang="ts">
defineProps<{
  message: string
}>()
</script>

<template>
  <div class="notice" role="status" aria-live="polite">
    {{ message }}
  </div>
</template>

<style scoped>
.notice {
  padding: 10px 12px;
  border-radius: 8px;
  background: #edf6f0;
  color: var(--green);
  font-size: 13px;
  margin: 0 0 12px;
}
</style>
