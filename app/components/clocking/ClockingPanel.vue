<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{
  tasks: Task[]
  running: Task | undefined
  elapsedSeconds: number
}>()

const emit = defineEmits<{
  start: [taskId: string]
  stop: []
}>()

const selectedTaskId = ref(props.running?.id ?? '')

watch(() => props.running?.id, (taskId) => {
  selectedTaskId.value = taskId ?? ''
})

const activeTask = computed(() =>
  props.tasks.find(task => task.id === props.running?.id) ?? null,
)

const formattedTime = computed(() => {
  const total = Math.max(0, Math.floor(props.elapsedSeconds || 0))
  const hours = String(Math.floor(total / 3600)).padStart(2, '0')
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
  const seconds = String(total % 60).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
})

function startTask() {
  if (selectedTaskId.value)
    emit('start', selectedTaskId.value)
}
</script>

<template>
  <section class="clocking-panel">
    <h2>Clocking</h2>
    <div class="clocking-controls">
      <select v-model="selectedTaskId" aria-label="Select task to work on">
        <option value="">Choose a task…</option>
        <option v-for="task in tasks" :key="task.id" :value="task.id">
          {{ task.name }}
        </option>
      </select>
      <button class="button primary" type="button" :disabled="!selectedTaskId || !!running" @click="startTask">
        Start task
      </button>
      <button class="button danger" type="button" :disabled="!running" @click="emit('stop')">
        Stop / inactive
      </button>
      <div class="clocking-time" role="timer" aria-live="off">
        {{ formattedTime }}
      </div>
    </div>
    <p class="clocking-status" aria-live="polite">
      <template v-if="activeTask">
        Active: {{ activeTask.name }}. Switching tasks or going inactive saves this work block.
      </template>
      <template v-else>
        No active task. The timer records work blocks only while a task is selected.
      </template>
    </p>
  </section>
</template>

<style scoped>
.clocking-panel {
  margin-bottom: 18px;
  padding: 18px;
  border: 1px solid #dce2ea;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 8px 28px #22334a12;
  color: #18212f;
}

.clocking-panel h2 {
  margin: 0 0 12px;
  font-size: 16px;
}

.clocking-controls {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.clocking-controls select {
  width: auto;
  min-width: 240px;
  padding: 9px 10px;
  border: 1px solid #cbd3de;
  border-radius: 7px;
  background: #fff;
  color: inherit;
  font: inherit;
}

.button {
  padding: 9px 13px;
  border: 1px solid #dce2ea;
  border-radius: 8px;
  background: #fff;
  color: #18212f;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.button.primary {
  border-color: #2357a5;
  background: #2357a5;
  color: #fff;
}

.button.danger {
  color: #a33c3c;
}

.clocking-time {
  margin-left: auto;
  font-size: 22px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.clocking-status {
  margin: 8px 0 0;
  color: #687386;
  font-size: 13px;
}

@media (max-width: 760px) {
  .clocking-panel {
    padding: 14px;
  }

  .clocking-time {
    margin-left: 0;
  }
}
</style>
