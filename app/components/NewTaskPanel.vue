<script setup lang="ts">
import { DEFAULT_STAGE } from '~~/shared/constants';

const props = defineProps<{ tasks: Task[] }>()

const emit = defineEmits<{
  (event: 'create-task', payload: CreateTaskPayload): void
}>()

const taskName = ref('')
const taskStage = ref(DEFAULT_STAGE)
const taskPriority = ref(false)

function submitTask() {
  const name = taskName.value.trim()
  if (!name)
    return

  emit('create-task', {
    name,
    stage: taskStage.value.trim() || DEFAULT_STAGE,
    highPriority: taskPriority.value,
  })

  taskName.value = ''
  taskStage.value = DEFAULT_STAGE
  taskPriority.value = false
}
</script>

<template>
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
        <div class="options">
          <label class="inline-gap">
            <input v-model="taskPriority" type="checkbox" class="check-input">
            High priority
          </label>
        </div>
        <div class="actions">
          <button class="button primary" type="submit">Create task</button>
        </div>
      </div>
    </form>
  </section>
</template>
