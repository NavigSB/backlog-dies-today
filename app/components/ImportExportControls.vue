<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (event: 'export'): void
  (event: 'import', file: File): void
}>()

const fileInput = ref<HTMLInputElement | null>(null)

function openFilePicker() {
  fileInput.value?.click()
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file)
    emit('import', file)

  // Clear the input so the same file can be selected again.
  input.value = ''
}
</script>

<template>
  <div class="actions">
    <button class="btn" type="button" @click="emit('export')">
      Export JSON
    </button>
    <button class="btn" type="button" @click="openFilePicker">
      Import JSON
    </button>
    <input
      ref="fileInput"
      class="file-input"
      type="file"
      accept="application/json,.json"
      aria-label="Choose a TDM JSON file to import"
      @change="handleFileChange"
    >
  </div>
</template>

<style scoped>
.file-input {
  display: none;
}
</style>
