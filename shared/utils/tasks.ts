import type { Task, TaskFilters, TaskRecord } from "../types"
import { dateValue } from "./time"

export function latestRecord(task: Task): TaskRecord | undefined {
    return [...(task.records ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )[0]
}

export function currentStage(task: Task): string {
    return latestRecord(task)?.stage || '—'
}

export function currentTargetRate(task: Task): number {
    return latestRecord(task)?.attentionRateGoal ?? 0
}

export function isHighPriority(task: Task) {
    return Boolean(latestRecord(task)?.highPriority)
}

export function workBlockCount(task: Task) {
    return (task.timeBlocks ?? []).length
}

/** Returns the sorted, unique stages currently represented by the tasks. */
export function taskStages(tasks: Task[]): string[] {
    return [...new Set(tasks.map(currentStage).filter(stage => stage && stage !== '—'))]
        .sort((a, b) => a.localeCompare(b))
}

/**
 * Work-block seconds after the latest feedback record. Returns null when the
 * task has no feedback record. `now` makes active-block calculations testable.
 */
export function workSinceFeedback(task: Task, now = Date.now()): number | null {
    const feedbackAt = (task.records ?? [])
        .filter(record => record.feedback)
        .reduce<number | null>((latest, record) => {
            const at = dateValue(record.createdAt)
            return at !== null && (latest === null || at > latest) ? at : latest
        }, null)

    if (feedbackAt === null) return null

    return (task.timeBlocks ?? []).reduce((total, block) => {
        const start = dateValue(block.startedAt)
        if (start === null) return total
        const end = dateValue(block.endedAt) ?? now
        const overlapMs = Math.max(0, end - Math.max(start, feedbackAt))
        return total + overlapMs / 1000
    }, 0)
}

/** Total recorded work-block minutes, including an active block through `now`. */
export function totalTaskWork(task: Task, now = Date.now()): number {
    return (task.timeBlocks ?? []).reduce((total, block) => {
        if (typeof block.durationSeconds === 'number' && Number.isFinite(block.durationSeconds)) {
            return total + Math.max(0, block.durationSeconds) / 60
        }

        const start = dateValue(block.startedAt)
        const end = dateValue(block.endedAt) ?? now
        return total + (start === null ? 0 : Math.max(0, end - start) / (1000 * 60))
    }, 0)
}

/** Average recorded work per elapsed day since task creation (minimum one day). */
export function avgAttentionPerDay(task: Task, now = Date.now()): number {
    const createdAt = dateValue(task.createdAt)
    const elapsedDays = createdAt === null
        ? 1
        : Math.max((now - createdAt) / (24 * 60 * 60 * 1000), 1)

    return totalTaskWork(task, now) / elapsedDays
}

/** Filters and sorts tasks for the task matrix without mutating the input array. */
export function filterAndSortTasks(tasks: Task[], filters: TaskFilters = {}): Task[] {
    const query = filters.search?.trim().toLocaleLowerCase() ?? ''
    const filtered = tasks.filter((task) => {
        if (query && !task.name.toLocaleLowerCase().includes(query)) return false
        if (filters.stage && currentStage(task) !== filters.stage) return false
        if (filters.priority === 'yes' && !isHighPriority(task)) return false
        if (filters.priority === 'no' && isHighPriority(task)) return false
        return true
    })

    const sortBy = filters.sortBy ?? 'feedback'
    return filtered.sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name)
        if (sortBy === 'priority') {
            return Number(isHighPriority(b)) - Number(isHighPriority(a)) || a.name.localeCompare(b.name)
        }
        if (sortBy === 'stage') return currentStage(a).localeCompare(currentStage(b))
        if (sortBy === 'speed') return avgAttentionPerDay(b) - avgAttentionPerDay(a)
        if (sortBy === 'targetSpeed') return currentTargetRate(b) - currentTargetRate(a)

        const aWork = workSinceFeedback(a)
        const bWork = workSinceFeedback(b)
        // Match the prototype: tasks without feedback appear before tasks with it.
        if (aWork === null) return bWork === null ? 0 : -1
        if (bWork === null) return 1
        return bWork - aWork
    })
}
