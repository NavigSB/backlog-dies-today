<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTasks } from '~/composables/useTasks'
import { useTaskClock } from '~/composables/useTaskClock'
import {
  averageWorkPerDay,
  filterAndSortTasks,
  taskStages,
  workSinceFeedback,
} from '~/utils/taskMetrics'

const { tasks, createTask, addRecord, importTasks, exportTasks } = useTasks()
const { running, elapsedSeconds, start, stop } = useTaskClock(tasks)

const notice = ref('')
const search = ref('')
const stageFilter = ref('')
const priorityFilter = ref('')
const sortBy = ref<'feedback' | 'priority' | 'stage' | 'speed' | 'name'>('feedback')
const selectedHistoryId = ref('')
let noticeTimer: ReturnType<typeof setTimeout> | undefined

const stages = computed(() => taskStages(tasks.value))
const filteredTasks = computed(() => {
  elapsedSeconds.value
  return filterAndSortTasks(tasks.value, {
    search: search.value,
    stage: stageFilter.value,
    priority: priorityFilter.value,
    sortBy: sortBy.value,
  })
})
const selectedHistoryTask = computed(() => tasks.value.find(task => task.id === selectedHistoryId.value) ?? null)

function showNotice(message: string) {
  notice.value = message
  if (noticeTimer) clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => { notice.value = '' }, 3500)
}

function handleCreateTask(payload: Parameters<typeof createTask>[0]) {
  createTask(payload)
  showNotice('Task created.')
}

function handleAddRecord(payload: Parameters<typeof addRecord>[0]) {
  addRecord(payload)
  showNotice('Record saved.')
}

function startTask(taskId: string) {
  if (!taskId) {
    showNotice('Choose a task before starting.')
    return
  }
  start(taskId)
}

function stopTask() {
  if (!running.value) return
  stop()
  showNotice('Work block saved. You are now inactive.')
}

function resetFilters() {
  search.value = ''
  stageFilter.value = ''
  priorityFilter.value = ''
  sortBy.value = 'feedback'
}

function selectHistory(taskId: string) {
  selectedHistoryId.value = taskId
  document.querySelector('#task-history')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function handleImport(file: File) {
  importTasks(file)
}
</script>

<template>
  <div class="app-shell">
    <AppHeader
      title="Task Decision Matrix"
      subtitle="Clear task history and signals. You choose what to work on."
    >
      <template #actions>
        <ImportExportControls
          :tasks="tasks"
          @export="exportTasks"
          @import="handleImport"
        />
      </template>
    </AppHeader>

    <main class="wrap">
      <NoticeBanner v-if="notice" :message="notice" />

      <ClockingPanel
        :tasks="tasks"
        :running="running"
        :elapsed-seconds="elapsedSeconds"
        @start="startTask"
        @stop="stopTask"
      />

      <TaskForms
        :tasks="tasks"
        @create-task="handleCreateTask"
        @add-record="handleAddRecord"
      />

      <section class="card">
        <div class="rowend">
          <h2>Task matrix</h2>
          <button class="btn small" type="button" @click="resetFilters">Reset filters</button>
        </div>
        <TaskFilters
          v-model:search="search"
          v-model:stage="stageFilter"
          v-model:priority="priorityFilter"
          v-model:sort-by="sortBy"
          :stages="stages"
        />
        <TaskMatrix
          :tasks="filteredTasks"
          :running-task-id="running?.task_id ?? null"
          :average-work-per-day="averageWorkPerDay"
          :work-since-feedback="workSinceFeedback"
          @open-history="selectHistory"
        />
      </section>

      <section id="task-history" class="card">
        <TaskHistoryPanel
          :tasks="tasks"
          :task="selectedHistoryTask"
          @update:task-id="selectedHistoryId = $event"
        />
      </section>

      <AppFooter />
    </main>
  </div>
</template>
