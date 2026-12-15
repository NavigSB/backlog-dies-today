<script setup lang="ts">

const props = defineProps<{
  tasks: Task[]
  runningTaskId?: string | null
  averageWorkPerDay: WorkMetric
  workSinceFeedback: WorkMetric
}>()

const emit = defineEmits<{
  'open-history': [taskId: string]
}>()
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Task</th>
          <th>Priority</th>
          <th>Current stage</th>
          <th>Avg. attention/day</th>
          <th>Work since feedback</th>
          <th><span class="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody v-if="props.tasks.length">
        <TaskRow
          v-for="task in props.tasks"
          :key="task.id"
          :task="task"
          :is-running="props.runningTaskId === task.id"
          :average-work-per-day="props.averageWorkPerDay(task) ?? 0"
          :work-since-feedback="props.workSinceFeedback(task) ?? null"
          @open-history="emit('open-history', $event)"
        />
      </tbody>
    </table>

    <div v-if="!props.tasks.length" class="empty-state">
      No tasks match these filters.
    </div>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow: auto;
  border: 1px solid var(--line, #dce2ea);
  border-radius: 9px;
}

.empty-state {
  text-align: center;
  padding: 28px;
  color: var(--muted, #687386);
}
</style>
