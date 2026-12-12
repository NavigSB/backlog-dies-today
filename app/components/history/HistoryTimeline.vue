<script setup lang="ts">
import { computed } from 'vue'

type TimelineEvent =
  | { type: 'record'; at: string; record: TaskRecord }
  | { type: 'work'; at: string; block: WorkBlock }

const props = defineProps<{
  task: Task | null
}>()

const events = computed<TimelineEvent[]>(() => {
  if (!props.task)
    return []

  return [
    ...(props.task.records ?? []).map(record => ({
      type: 'record' as const,
      at: record.createdAt,
      record,
    })),
    ...(props.task.timeBlocks ?? []).map(block => ({
      type: 'work' as const,
      at: block.endedAt || block.startedAt,
      block,
    })),
  ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
})
</script>

<template>
  <div v-if="!task" class="emptyhint">
    Select a task to inspect its records and work sessions.
  </div>
  <div v-else-if="events.length" class="loglist">
    <article v-for="event in events" :key="`${event.type}-${event.type === 'record' ? event.record.id : event.block.id}`" class="log">
      <template v-if="event.type === 'record'">
        <div class="logtop">
          <time :datetime="event.record.createdAt">{{ formatDate(event.record.createdAt) }}</time>
          <span>
            <span v-if="event.record.feedback" class="pill">Confirmed feedback</span>
            <span v-if="event.record.highPriority" class="pill gold">★ Priority</span>
          </span>
        </div>
        <div class="stage">Stage: <strong>{{ event.record.stage || '—' }}</strong></div>
        <p v-if="event.record.message" class="message">{{ event.record.message }}</p>
      </template>

      <template v-else>
        <div class="logtop">
          <span>
            Work session ·
            <time :datetime="event.block.startedAt">{{ formatDate(event.block.startedAt) }}</time>
            – {{ event.block.endedAt ? formatTime(event.block.endedAt) : 'in progress' }}
          </span>
          <strong>{{ formatDuration(event.block.durationSeconds ?? null) }}</strong>
        </div>
      </template>
    </article>
  </div>
  <div v-else class="emptyhint">
    No records or work sessions yet.
  </div>
</template>

<style scoped>
.loglist {
  display: grid;
  gap: 10px;
}

.log {
  padding: 12px;
  border: 1px solid var(--line, #dce2ea);
  border-radius: 8px;
}

.logtop {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--muted, #687386);
  font-size: 13px;
}

.stage {
  margin-top: 6px;
}

.message {
  margin: 8px 0 0;
  white-space: pre-wrap;
}

.pill {
  display: inline-block;
  margin-right: 5px;
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--blue2, #eaf1fc);
  color: var(--blue, #2357a5);
  font-size: 12px;
}

.pill.gold {
  background: var(--goldbg, #fff4d8);
  color: var(--gold, #a46800);
}

.emptyhint {
  padding: 16px;
  color: var(--muted, #687386);
  font-size: 14px;
}
</style>
