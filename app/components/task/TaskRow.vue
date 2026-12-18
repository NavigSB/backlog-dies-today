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

const latestRecord = computed(() => {
  return [...(props.task.records ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )[0]
})
const targetAttentionRatePerc = computed(() => {
  if (latestRecord.value?.attentionRateGoal !== undefined)
    return (props.averageWorkPerDay / latestRecord.value.attentionRateGoal) * 100
})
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
      <span v-if="latestRecord?.highPriority" class="priority">★ Priority</span>
      <span v-else class="muted">—</span>
    </td>
    <td>{{ latestRecord?.stage || '—' }}</td>
    <td class="signal">
      <div class="rate-values">
        <strong class="current-label">{{ formatDuration(props.averageWorkPerDay) }}/day</strong>
        <span
          v-if="targetAttentionRatePerc !== undefined"
          class="attainment-label"
        >
          {{ targetAttentionRatePerc }}% of target
        </span>
      </div>
      <div
        class="progress-track"
        role="progressbar"
        :aria-label="`Attention rate progress for ${props.task.name}`"
        aria-valuemin="0"
      >
        <div class="progress-fill"></div>
      </div>
    </td>
    <td class="signal">{{ latestRecord?.attentionRateGoal }}</td>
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

.rate-values {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 7px;
  font-variant-numeric: tabular-nums;
}

.current-label {
  font-size: 14px;
}

.attainment-label {
  color: var(--muted);
  font-size: 13px;
  white-space: no-wrap;
}

.progress-track {
  height: 10px;
  overflow: hidden;
  border-radius: 99px;
  background: #edf0f4;
}
</style>
