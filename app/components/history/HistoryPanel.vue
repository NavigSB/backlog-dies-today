<script setup lang="ts">
import HistoryTimeline from './HistoryTimeline.vue'
import type { Task } from '~~/shared/types/tasks'

defineProps<{
  tasks: Task[]
  selectedTask: Task | null
}>()

const emit = defineEmits<{
  'update:task-id': [taskId: string]
}>()

function updateTask(event: Event) {
  const select = event.target as HTMLSelectElement
  emit('update:task-id', select.value)
}
</script>

<template>
  <section class="task-history" aria-labelledby="task-history-title">
    <div class="rowend">
      <div>
        <h2 id="task-history-title">Task history</h2>
        <p v-if="selectedTask" class="selected-task">{{ selectedTask.name }}</p>
      </div>

      <div class="task-picker">
        <label class="sr-only" for="history-task">Choose a task to inspect</label>
        <select id="history-task" :value="selectedTask?.id ?? ''" @change="updateTask">
          <option value="">Choose a task to inspect…</option>
          <option v-for="task in tasks" :key="task.id" :value="task.id">
            {{ task.name }}
          </option>
        </select>
      </div>
    </div>

    <HistoryTimeline :task="selectedTask" />
  </section>
</template>

<style scoped>
.task-history h2 {
  margin: 0;
  font-size: 16px;
}

.selected-task {
  margin: 4px 0 0;
  color: var(--muted, #687386);
  font-size: 13px;
}

.task-picker {
  min-width: min(280px, 100%);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 600px) {
  .rowend {
    align-items: stretch;
    flex-direction: column;
  }

  .task-picker {
    width: 100%;
  }
}
</style>
