<script setup lang="ts">

const props = defineProps<{
  task: Task
  isRunning: boolean
  averageWorkPerDay: number
  workSinceFeedback: number | null
}>()

const emit = defineEmits<{
  'open-history': [taskId: string]
  'select-task': [taskId: string]
}>()

const progressFillDiv = ref<HTMLElement>()

const latestRecord = computed(() => {
  return [...(props.task.records ?? [])].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )[0]
})
const targetAttentionRatePerc = computed(() => {
  if (latestRecord.value?.attentionRateGoal !== undefined)
    return (props.averageWorkPerDay / latestRecord.value.attentionRateGoal) * 100
})
const attentionGoalString = computed(() => {
  return `${formatMinutesString(latestRecord.value?.attentionRateGoal ?? 0, { includeSeconds: false })}/day`
})

onMounted(() => {
  updateProgressBar()
})
watch(targetAttentionRatePerc, updateProgressBar)

function updateProgressBar() {
  const progressPerc = Math.min(100, Math.max(0, targetAttentionRatePerc.value ?? 0))
  const progressHue = (progressPerc / 100) * 120
  if (progressFillDiv.value) {
    progressFillDiv.value.style.width = `${progressPerc}%`
    progressFillDiv.value.style.background = `hsl(${progressHue}, 68%, 43%)`
  }
}
</script>

<template>
  <tr>
    <td>
      <div class="task-name">
        {{ props.task.name }}
        <span v-if="props.isRunning" class="pill">Working now</span>
      </div>
      <div class="units">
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
        <strong class="current-label">{{ formatMinutesString(props.averageWorkPerDay) }}/day</strong>
        <span
          v-if="targetAttentionRatePerc !== undefined"
          class="attainment-label"
        >
          {{ targetAttentionRatePerc.toFixed(2) }}% of target
        </span>
      </div>
      <div
        class="progress-track"
        role="progressbar"
        :aria-label="`Attention rate progress for ${props.task.name}`"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div ref="progressFillDiv" class="progress-fill"></div>
      </div>
    </td>
    <td class="signal"><strong>{{ attentionGoalString }}</strong></td>
    <td class="signal">
      <span v-if="props.workSinceFeedback === null" class="muted">No feedback yet</span>
      <template v-else>{{ formatMinutesString(props.workSinceFeedback) }}</template>
    </td>
    <td>
      <div style="display: flex; flex-direction: column; gap: 5px;">
        <button class="button small" type="button" @click="emit('select-task', props.task.id)">
          Select
        </button>
        <button class="button small" type="button" @click="emit('open-history', props.task.id)">
          History
        </button>
      </div>
    </td>
  </tr>
</template>

<style scoped>
.task-name {
  font-weight: 650;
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

.progress-fill {
  height: 100%;
  border-radius: inherit;
  transition: width .2s ease, background-color .2s ease;
}
</style>
