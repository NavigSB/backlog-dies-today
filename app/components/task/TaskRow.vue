<script setup lang="ts">

const props = defineProps<{
  task: Task
  isRunning: boolean
  averageWorkPerDay: number
  workSinceFeedback: number | null
}>()

const emit = defineEmits<{
  'open-history': [taskId: string]
}>()

function latestRecord(): TaskRecord | undefined {
  return [...(props.task.records ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )[0]
}
</script>

<template>
  <tr>
    <td>
      <div class="task-name">
        {{ props.task.name }}
        <span v-if="props.isRunning" class="pill">Working now</span>
      </div>
      <div class="muted task-counts">
        {{ props.task.records?.length ?? 0 }} records · {{ props.task.timeBlocks?.length ?? 0 }} work blocks
      </div>
    </td>
    <td>
      <span v-if="latestRecord()?.highPriority" class="priority">★ Priority</span>
      <span v-else class="muted">—</span>
    </td>
    <td>{{ latestRecord()?.stage || '—' }}</td>
    <td class="signal">{{ formatDuration(props.averageWorkPerDay) }}/day</td>
    <td class="signal">
      <span v-if="props.workSinceFeedback === null" class="muted">No feedback yet</span>
      <template v-else>{{ formatDuration(props.workSinceFeedback) }}</template>
    </td>
    <td>
      <button class="btn small" type="button" @click="emit('open-history', props.task.id)">
        History
      </button>
    </td>
  </tr>
</template>

<style scoped>
.task-name {
  font-weight: 650;
}
.task-counts {
  font-size: 12px;
}
</style>
