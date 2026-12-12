<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  tasks: Task[]
  runningTaskId: string | null
  averageWorkPerDay: WorkMetric
  workSinceFeedback: WorkMetric
}>()

const emit = defineEmits<{
  (event: 'open-history', taskId: string): void
}>()

const hasTasks = computed(() => props.tasks.length > 0)
</script>

<template>
  <div class="tablewrap">
    <table>
      <thead>
        <tr>
          <th scope="col">Task</th>
          <th scope="col">Priority</th>
          <th scope="col">Current stage</th>
          <th scope="col">Avg. attention/day</th>
          <th scope="col">Work since feedback</th>
          <th scope="col"><span class="sr-only">Task actions</span></th>
        </tr>
      </thead>
      <tbody v-if="hasTasks">
        <tr v-for="task in tasks" :key="task.id">
          <td>
            <div class="taskname">
              {{ task.name }}
              <span v-if="runningTaskId === task.id" class="pill">Working now</span>
            </div>
            <div class="muted task-meta">
              {{ task.records?.length ?? 0 }} records · {{ workBlockCount(task) }} work blocks
            </div>
          </td>
          <td>
            <span v-if="isHighPriority(task)" class="priority">★ Priority</span>
            <span v-else class="muted">—</span>
          </td>
          <td>{{ currentStage(task) }}</td>
          <td class="signal">{{ formatDuration(averageWorkPerDay(task) ?? null) }}/day</td>
          <td class="signal">
            <span v-if="workSinceFeedback(task) == null" class="muted">No feedback yet</span>
            <template v-else>{{ formatDuration(workSinceFeedback(task) ?? null) }}</template>
          </td>
          <td>
            <button class="btn small" type="button" @click="emit('open-history', task.id)">
              History
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="!hasTasks" class="empty">No tasks match these filters.</div>
  </div>
</template>

<style scoped>
.task-meta {
  font-size: 12px;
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
</style>
