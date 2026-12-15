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