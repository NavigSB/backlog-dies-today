<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  search: string
  stage: string
  priority: string
  sortBy: SortBy
  stages: string[]
}>()

const emit = defineEmits<{
  'update:search': [value: string]
  'update:stage': [value: string]
  'update:priority': [value: string]
  'update:sortBy': [value: SortBy]
}>()

const searchModel = computed({
  get: () => props.search,
  set: (value: string) => emit('update:search', value),
})

const stageModel = computed({
  get: () => props.stage,
  set: (value: string) => emit('update:stage', value),
})

const priorityModel = computed({
  get: () => props.priority,
  set: (value: string) => emit('update:priority', value),
})

const sortByModel = computed({
  get: () => props.sortBy,
  set: (value: SortBy) => emit('update:sortBy', value),
})
</script>

<template>
  <div class="toolbar">
    <div class="grow">
      <label for="task-filter-search">Find task</label>
      <input
        id="task-filter-search"
        v-model="searchModel"
        type="search"
        placeholder="Search names"
      >
    </div>

    <div>
      <label for="task-filter-stage">Stage</label>
      <select id="task-filter-stage" v-model="stageModel">
        <option value="">All stages</option>
        <option v-for="taskStage in stages" :key="taskStage" :value="taskStage">
          {{ taskStage }}
        </option>
      </select>
    </div>

    <div>
      <label for="task-filter-priority">Priority</label>
      <select id="task-filter-priority" v-model="priorityModel">
        <option value="">All tasks</option>
        <option value="yes">High priority</option>
        <option value="no">Not high priority</option>
      </select>
    </div>

    <div>
      <label for="task-filter-sort">Sort by</label>
      <select id="task-filter-sort" v-model="sortByModel">
        <option value="feedback">Time since feedback</option>
        <option value="priority">Priority</option>
        <option value="stage">Stage</option>
        <option value="speed">Avg. attention/day</option>
        <option value="targetSpeed">Target attention/day</option>
        <option value="name">Task name</option>
      </select>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  gap: 10px;
  align-items: end;
  flex-wrap: wrap;
  margin: 14px 0 12px;
}

.toolbar > div {
  min-width: 160px;
}

.toolbar .grow {
  flex: 1;
  min-width: 220px;
}
</style>
