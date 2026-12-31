<script setup lang="ts">
import { computed, ref } from 'vue'
import { useTasks } from '~/composables/useTasks'
import { useTaskClock } from '~/composables/useTaskClock'
import {
  avgAttentionPerDay,
  filterAndSortTasks,
  taskStages,
  workSinceFeedback,
} from '~~/shared/utils/tasks'

import type { AddRecordPayload, CreateTaskPayload } from '~~/shared/types'
const { tasks, createTask, addRecord, importTasks, exportTasks, clearTasks } = useTasks()
const { running, elapsedSeconds, start, stop } = useTaskClock(tasks)
import { NOTICE_TIMEOUT_MS } from '~~/shared/constants'

// Serves as a message banner for user feedback, e.g. "Task created."
const notice = ref('')
// Filters for the task matrix, which are bound to the TaskFilters component and used to compute the filteredTasks list
const searchFilter = ref('')
const stageFilter = ref('')
const priorityFilter = ref('')
const sortByFilter = ref<'feedback' | 'priority' | 'stage' | 'speed' | 'name'>('feedback')
// Values for the task selectors for ClockingPanel and NewRecordPanel to connect it to TaskMatrix's select-task event so
// that users can change those input values from the task table
const clockingSelectedTask = ref<string | undefined>()
const newRecordSelectedTask = ref<string | undefined>()
// ID of the task selected in the HistoryPanel, which is used to compute the selectedHistoryTask object
const selectedHistoryId = ref('')
// Timer for clearing the notice message after a few seconds
let noticeTimer: ReturnType<typeof setTimeout> | undefined

// Dynamic list of strings representing the stages of tasks in the current task list, which is needed because the
// user can create tasks with arbitrary stage names
const stages = computed(() => taskStages(tasks.value))
// List of tasks filtered and sorted for the TaskMatrix according to the current filter values
const filteredTasks = computed(() => filterAndSortTasks(tasks.value, {
  search: searchFilter.value,
  stage: stageFilter.value,
  priority: priorityFilter.value,
  sortBy: sortByFilter.value,
}))
// Task object representing the task selected in the HistoryPanel
const selectedHistoryTask = computed(() => tasks.value.find(task => task.id === selectedHistoryId.value) ?? null)

useHead({
  title: "Backlog Dies Today"
})

/**
 * Shows a notice message to the user for a few seconds
 * @param message The message to show
 */
function showNotice(message: string) {
  notice.value = message
  if (noticeTimer)
    clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => {
    notice.value = ''
  }, NOTICE_TIMEOUT_MS)
}

/**
 * Handles the creation of a new task and show a notice message
 * @param taskParams The parameters for the new task
 */
function handleCreateTask(taskParams: CreateTaskPayload) {
  try {
    createTask(taskParams)
    showNotice('Task created.')
  } catch (err) {
    showNotice(String(err))
  }
}

/**
 * Handles the addition of a new record and show a notice message
 * @param recordParams The parameters for the new record
 */
function handleAddRecord(recordParams: AddRecordPayload) {
  try {
    addRecord(recordParams)
    showNotice('Record saved.')
  } catch (err) {
    showNotice(String(err))
  }
}

/**
 * Starts a task. Show a notice message if no task is selected
 * @param taskId The ID of the task to start
 */
function startTask(taskId: string) {
  if (!taskId) {
    showNotice('Choose a task before starting.')
    return
  }
  start(taskId)
}

/**
 * Stops the currently running task. Show a notice message if no task is running
 */
function stopTask() {
  if (!running.value)
    return
  stop()
  showNotice('Work block saved. You are now inactive.')
}

/**
 * Resets all filters to their default values
 */
function resetFilters() {
  searchFilter.value = ''
  stageFilter.value = ''
  priorityFilter.value = ''
  sortByFilter.value = 'feedback'
}

function selectTask(taskId: string) {
  clockingSelectedTask.value = taskId
  newRecordSelectedTask.value = taskId
  document.querySelector('#clocking-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

/**
 * Selects a task in the HistoryPanel and scrolls to it
 * @param taskId The ID of the task to select
 */
function selectHistory(taskId: string) {
  selectedHistoryId.value = taskId
  document.querySelector('#task-history')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

/**
 * Handles the import of tasks from a file
 * @param file The file to import tasks from
 */
function handleImport(file: File) {
  importTasks(file)
}
</script>

<template>
  <div>
    <AppHeader
      title="Backlog Dies Today"
      subtitle="Clear task history and signals. You choose what to work on."
    >
      <template #actions>
        <ImportExportControls
          :tasks="tasks"
          @export="exportTasks"
          @import="handleImport"
          @clear="clearTasks"
        />
      </template>
    </AppHeader>
    <main class="wrap">
      <NoticeBanner v-if="notice" :message="notice" />
      <ClockingPanel
        v-model="clockingSelectedTask"
        :tasks="tasks"
        :running="running?.task"
        :elapsed-seconds="elapsedSeconds"
        @start="startTask"
        @stop="stopTask"
      />
      <div class="grid">
        <NewTaskPanel
          :tasks="tasks"
          @create-task="handleCreateTask"
        />
        <NewRecordPanel
          v-model="newRecordSelectedTask"
          :tasks="tasks"
          @create-record="handleAddRecord"
        />
      </div>
      <section class="card">
        <div class="rowend">
          <h2>Task matrix</h2>
          <button class="button small" type="button" @click="resetFilters">Reset filters</button>
        </div>
        <TaskFilters
          v-model:search="searchFilter"
          v-model:stage="stageFilter"
          v-model:priority="priorityFilter"
          v-model:sort-by="sortByFilter"
          :stages="stages"
        />
        <TaskMatrix
          :tasks="filteredTasks"
          :running-task-id="running?.task?.id ?? null"
          :average-work-per-day="avgAttentionPerDay"
          :work-since-feedback="workSinceFeedback"
          @open-history="selectHistory"
          @select-task="selectTask"
        />
      </section>
      <section id="task-history" class="card">
        <HistoryPanel
          :tasks="tasks"
          :selected-task="selectedHistoryTask"
          @update:task-id="selectedHistoryId = $event"
        />
      </section>
      <AppFooter />
    </main>
  </div>
</template>
