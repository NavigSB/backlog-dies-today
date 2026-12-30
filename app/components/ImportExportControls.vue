<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (event: 'export'): void
  (event: 'import', file: File): void
  (event: 'clear'): void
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

function handleClearTasks() {
  if (!window.confirm(`Are you sure you want to clear ALL tasks? Export your current data first if you want a backup.`)) {
      return
  }
  emit('clear')
}
</script>

<template>
  <div class="actions">
    <button class="button" type="button" @click="emit('export')">
      Export JSON
    </button>
    <button class="button" type="button" @click="openFilePicker">
      Import JSON
    </button>
    <button class="button danger" type="button" @click="handleClearTasks">
      Clear All Tasks
    </button>
    <input
      ref="fileInput"
      style="display: none;"
      type="file"
      accept="application/json,.json"
      aria-label="Choose a TDM JSON file to import"
      @change="handleFileChange"
    >
  </div>
</template>
