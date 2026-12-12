<script setup lang="ts">
withDefaults(defineProps<{
  message?: string
}>(), {
  message: 'No tasks match these filters.',
})
</script>

<template>
  <div class="empty">
    {{ message }}
  </div>
</template>

<style scoped>
.empty {
  padding: 28px;
  color: var(--muted, #687386);
  text-align: center;
}
</style>
