<script setup lang="ts">
import { computed } from 'vue'
import TaskRow from './TaskRow.vue';

const props = defineProps<{
  tasks: Task[]
  runningTaskId: string | null
  averageWorkPerDay: WorkMetric
  workSinceFeedback: WorkMetric
}>()

const emit = defineEmits<{
  (event: 'open-history', taskId: string): void
  (event: 'select-task', taskId: string): void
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
          <th scope="col">Attention rate</th>
          <th scope="col">Target rate</th>
          <th scope="col">Work since feedback</th>
          <th scope="col">
            <span class="sr-only">Task actions</span>
          </th>
        </tr>
      </thead>
      <tbody v-if="hasTasks">
        <TaskRow
          v-for="task in tasks"
          :task="task"
          :is-running="runningTaskId === task.id"
          :average-work-per-day="props.averageWorkPerDay(task) ?? 0"
          :work-since-feedback="props.workSinceFeedback(task) ?? null"
          :key="task.id"
          @select-task="() => emit('select-task', task.id)"
          @open-history="() => emit('open-history', task.id)"
        />
      </tbody>
    </table>

    <div v-if="!hasTasks" class="empty">No tasks match these filters.</div>
  </div>
</template>

<style scoped>
.task-meta {
  font-size: 12px;
}
</style>
