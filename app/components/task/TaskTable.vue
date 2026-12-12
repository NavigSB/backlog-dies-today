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
          :average-work-per-day="props.averageWorkPerDay(task)"
          :work-since-feedback="props.workSinceFeedback(task)"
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

table {
  border-collapse: collapse;
  width: 100%;
  min-width: 780px;
  background: var(--white, #fff);
}

:deep(th),
:deep(td) {
  text-align: left;
  padding: 11px 12px;
  border-bottom: 1px solid #e8ecf1;
  vertical-align: middle;
}

th {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .045em;
  color: #596579;
  background: #f7f9fb;
}

tbody tr:last-child td {
  border-bottom: 0;
}

.task-name {
  font-weight: 650;
}

.task-counts {
  font-size: 12px;
}

.priority {
  color: var(--gold, #a46800);
  font-weight: 700;
}

.muted {
  color: var(--muted, #687386);
}

.signal {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.pill {
  display: inline-block;
  background: var(--blue2, #eaf1fc);
  color: var(--blue, #2357a5);
  border-radius: 99px;
  padding: 2px 8px;
  font-size: 12px;
  margin-left: 5px;
  white-space: nowrap;
}

.btn {
  border: 1px solid var(--line, #dce2ea);
  background: white;
  color: var(--ink, #18212f);
  padding: 9px 13px;
  border-radius: 8px;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
}

.btn:hover {
  background: #f2f5f9;
}

.btn.small {
  padding: 5px 9px;
  font-size: 13px;
}

.empty-state {
  text-align: center;
  padding: 28px;
  color: var(--muted, #687386);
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
