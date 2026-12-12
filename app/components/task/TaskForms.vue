<script setup lang="ts">
import { computed, ref, watch } from 'vue'

const props = defineProps<{ tasks: Task[] }>()

const emit = defineEmits<{
  (event: 'create-task', payload: CreateTaskPayload): void
  (event: 'add-record', payload: AddRecordPayload): void
}>()

const taskName = ref('')
const taskStage = ref('Initializing')
const taskPriority = ref(false)

const recordTaskId = ref('')
const recordStage = ref('')
const recordPriority = ref(false)
const recordMessage = ref('')
const recordFeedback = ref(false)

const taskOptions = computed(() => props.tasks)

watch(taskOptions, (tasks) => {
  if (!tasks.some(task => task.id === recordTaskId.value))
    recordTaskId.value = tasks[0]?.id ?? ''
}, { immediate: true })

function submitTask() {
  const name = taskName.value.trim()
  if (!name)
    return

  emit('create-task', {
    name,
    stage: taskStage.value.trim() || 'Initializing',
    highPriority: taskPriority.value,
  })

  taskName.value = ''
  taskStage.value = 'Initializing'
  taskPriority.value = false
}

function submitRecord() {
  if (!recordTaskId.value)
    return

  emit('add-record', {
    taskId: recordTaskId.value,
    message: recordMessage.value.trim(),
    // An empty stage means keep the task's current stage.
    stage: recordStage.value.trim(),
    feedback: recordFeedback.value,
    highPriority: recordPriority.value,
  })

  recordStage.value = ''
  recordPriority.value = false
  recordMessage.value = ''
  recordFeedback.value = false
}
</script>

<template>
  <div class="grid">
    <section class="card">
      <h2>Add a task</h2>
      <form @submit.prevent="submitTask">
        <div class="fields">
          <div class="field wide">
            <label for="taskName">Task name</label>
            <input
              id="taskName"
              v-model="taskName"
              required
              maxlength="180"
              placeholder="What needs to be done?"
            >
          </div>
          <div>
            <label for="taskStage">Current stage</label>
            <input id="taskStage" v-model="taskStage" maxlength="80">
          </div>
          <label class="check">
            <input v-model="taskPriority" type="checkbox">
            High priority
          </label>
          <div class="actions form-submit">
            <button class="btn primary" type="submit">Create task</button>
          </div>
        </div>
      </form>
    </section>

    <section class="card">
      <h2>Add a record</h2>
      <form @submit.prevent="submitRecord">
        <div class="fields">
          <div>
            <label for="recordTask">Task</label>
            <select id="recordTask" v-model="recordTaskId" required :disabled="!tasks.length">
              <option value="">Choose a task…</option>
              <option v-for="task in taskOptions" :key="task.id" :value="task.id">
                {{ task.name }}
              </option>
            </select>
          </div>
          <div>
            <label for="recordStage">Stage after this record</label>
            <input
              id="recordStage"
              v-model="recordStage"
              maxlength="80"
              placeholder="Leave blank to keep current"
            >
          </div>
          <label class="check">
            <input v-model="recordPriority" type="checkbox">
            High priority
          </label>
          <div class="field wide">
            <label for="recordMessage">Progress / decision note</label>
            <textarea
              id="recordMessage"
              v-model="recordMessage"
              placeholder="Short, commit-message-like note (optional)"
            />
          </div>
          <label class="check">
            <input v-model="recordFeedback" type="checkbox">
            Confirmed direction / meaningful feedback
          </label>
          <div class="actions form-submit">
            <button class="btn primary" type="submit" :disabled="!tasks.length">Save record</button>
          </div>
        </div>
      </form>
      <p class="foot">Feedback means you have a confirmed direction for the next step. Prompts are optional.</p>
    </section>
  </div>
</template>

<style scoped>
.form-submit {
  align-items: end;
}

button:disabled,
select:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
</style>
