<script setup lang="ts">
import { DEFAULT_ATTENTION_RATE_GOAL } from '~~/shared/constants';

const props = defineProps<{ tasks: Task[] }>()

const emit = defineEmits<{
  (event: 'create-record', payload: AddRecordPayload): void
}>()

const taskId = defineModel<string>()
const stage = ref('')
const targetRate = ref<number | ''>(DEFAULT_ATTENTION_RATE_GOAL)
const priority = ref(false)
const message = ref('')
const feedback = ref(false)

const taskOptions = computed(() => props.tasks)

// If the current taskId doesn't match any of the tasks we received, just
// set it to the first one by default
watch(taskOptions, (tasks) => {
  if (!tasks.some(task => task.id === taskId.value))
    taskId.value = tasks[0]?.id ?? ''
}, { immediate: true })

function submitRecord() {
  if (!taskId.value)
    return

  emit('create-record', {
    taskId: taskId.value,
    message: message.value.trim(),
    // An empty stage means keep the task's current stage.
    stage: stage.value.trim(),
    feedback: feedback.value,
    highPriority: priority.value,
    attentionRateGoal: targetRate.value || undefined,
  })

  stage.value = ''
  priority.value = false
  message.value = ''
  feedback.value = false
  targetRate.value = ''
}
</script>

<template>
  <section class="card" aria-labelledby="record-title">
    <h2>Add a record</h2>
    <form @submit.prevent="submitRecord">
      <div class="fields">
        <div class="field">
          <label for="recordTask">Task</label>
          <select
            id="recordTask"
            name="task"
            v-model="taskId"
            required
            :disabled="!tasks.length"
          >
            <option value="">Choose a task…</option>
            <option v-for="task in taskOptions" :key="task.id" :value="task.id">
              {{ task.name }}
            </option>
          </select>
        </div>
        <div class="field">
          <label for="stage">Stage after this record</label>
          <input
            id="stage"
            name="stage"
            v-model="stage"
            maxlength="80"
            placeholder="Leave blank for same"
          />
        </div>
        <div class="field">
          <label for="target-rate">Target attention rate</label>
          <div class="inline-gap">
            <input
              type="number"
              id="target-rate"
              name="rate"
              v-model="targetRate"
              min="0"
              step="1"
              placeholder="Leave blank for same"
            />
            <span class="units">mins/day</span>
          </div>
        </div>
        <div class="field wide">
          <label for="message">Progress / decision note</label>
          <textarea
            id="message"
            name="message"
            v-model="message"
            placeholder="Short, commit-message-like note (optional)"
          />
        </div>
        <div class="options" aria-label="Record options">
          <label class="inline-gap">
            <input
              v-model="priority"
              type="checkbox"
              name="highPriority"
              class="check-input"
            />
            High priority
          </label>
          <label class="inline-gap">
            <input
              v-model="feedback"
              type="checkbox"
              name="confirmedDirection"
              class="check-input"
            />
            Confirmed direction / meaningful feedback
          </label>
        </div>
        <div class="actions">
          <button class="button primary" type="submit" :disabled="!tasks.length">Save record</button>
        </div>
      </div>
    </form>
    <p class="foot">Feedback means you have a confirmed direction for the next step. Prompts are optional.</p>
  </section>
</template>
