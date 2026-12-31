import { DEFAULT_ATTENTION_RATE_GOAL } from '~~/shared/constants'
import { createId, isObject, stringValue } from '~~/shared/utils/typing'

const STORAGE_KEY = 'tdm-prototype-v1'
const DEFAULT_STAGE = 'Initializing'
const DEFAULT_ATTENTION_RATE = 30

interface ImportData {
    tasks: unknown[]
}

/**
 * Shared local task state and task CRUD/import/export operations.
 */
export function useTasks() {
    const tasks = useState<Task[]>('tdm-tasks', () => [])
    const hydrated = useState<boolean>('tdm-tasks-hydrated', () => false)

    onMounted(() => {
        if (hydrated.value) return

        tasks.value = loadTasks()
        hydrated.value = true
    })

    watch(tasks, (value) => {
        if (!hydrated.value || !import.meta.client) return

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ tasks: value }))
        }
        catch (error) {
            console.error('Could not save task data.', error)
        }
    }, { deep: true })

    function createTask(payload: CreateTaskPayload): Task {
        const name = payload.name.trim()
        if (!name)
            throw new Error('Task name is required.')

        const now = new Date().toISOString()
        const task: Task = {
            id: createId(),
            name,
            createdAt: now,
            records: [{
                id: createId(),
                createdAt: now,
                message: '',
                stage: payload.stage?.trim() || DEFAULT_STAGE,
                feedback: false,
                highPriority: Boolean(payload.highPriority),
                attentionRateGoal: DEFAULT_ATTENTION_RATE_GOAL
            }],
            timeBlocks: [],
        }

        tasks.value = [...tasks.value, task]
        return task
    }

    function addRecord(payload: AddRecordPayload): TaskRecord {
        const task = tasks.value.find(item => item.id === payload.taskId)
        if (!task) throw new Error('Choose a task before saving a record.')

        const records = task.records ?? (task.records = [])
        const latest = [...records].sort((a, b) => {
            const aDate = dateValue(a.createdAt)
            const bDate = dateValue(b.createdAt)
            if (aDate && bDate)
                return bDate - aDate
            return 0
        })[0]
        const record: TaskRecord = {
            id: createId(),
            createdAt: new Date().toISOString(),
            message: payload.message?.trim() ?? '',
            stage: payload.stage?.trim() || latest?.stage || DEFAULT_STAGE,
            feedback: Boolean(payload.feedback),
            highPriority: Boolean(payload.highPriority),
            attentionRateGoal: payload.attentionRateGoal ?? latest?.attentionRateGoal ?? DEFAULT_ATTENTION_RATE,
        }

        records.push(record)
        return record
    }

    async function importTasks(file: File): Promise<void> {
        try {
            const data = JSON.parse(await file.text()) as ImportData
            if (!data || !Array.isArray(data.tasks)) {
                throw new Error('Invalid JSON structure: expected a tasks array.')
            }

            const imported = data.tasks.map(normalizeTask)
            if (!window.confirm(`Replace local data with ${imported.length} imported task(s)? Export your current data first if you want a backup.`)) {
                return
            }

            tasks.value = imported
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error)
            window.alert(`Could not import this file: ${message}`)
        }
    }

    function exportTasks(): void {
        const blob = new Blob([
            JSON.stringify({ tasks: tasks.value, exportedAt: new Date().toISOString() }, null, 2),
        ], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'tdm-export.json'
        link.click()
        URL.revokeObjectURL(url)
    }

    function clearTasks(): void {
        tasks.value = []
    }

    return { tasks, createTask, addRecord, importTasks, exportTasks, clearTasks }
}

function loadTasks(): Task[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return []

        const data = JSON.parse(raw) as ImportData
        if (!Array.isArray(data.tasks)) return []
        return data.tasks.map(normalizeTask)
    }
    catch (error) {
        console.error('Could not load saved task data.', error)
        return []
    }
}

function normalizeTask(value: unknown): Task {
    if (!isObject(value) || typeof value.id !== 'string' || typeof value.name !== 'string') {
        throw new Error('Invalid task: each task needs a string id and name.')
    }

    const rawRecords = value.records ?? []
    const rawBlocks = value.timeBlocks ?? []
    if (!Array.isArray(rawRecords) || !Array.isArray(rawBlocks)) {
        throw new Error(`Invalid task data for “${value.name}”: records and time blocks must be arrays.`)
    }

    const records: TaskRecord[] = rawRecords.map((item) => {
        if (!isObject(item)) throw new Error(`Invalid record in task “${value.name}”.`)
        return {
            id: stringValue(item.id) || createId(),
            createdAt: stringValue(item.createdAt) || new Date().toISOString(),
            message: stringValue(item.message),
            stage: stringValue(item.stage),
            feedback: Boolean(item.feedback),
            highPriority: Boolean(item.highPriority),
            attentionRateGoal: Number(item.attentionRateGoal)
        }
    })

    const timeBlocks: WorkBlock[] = rawBlocks.map((item) => {
        if (!isObject(item)) throw new Error(`Invalid work block in task “${value.name}”.`)
        const block: WorkBlock = {
            id: stringValue(item.id) || createId(),
            startedAt: stringValue(item.startedAt),
        }
        const endedAt = item.endedAt
        const duration = item.durationSeconds
        if (typeof endedAt === 'string' || endedAt === null)
            block.endedAt = endedAt
        if (typeof duration === 'number' && Number.isFinite(duration))
            block.durationSeconds = duration
        return block
    })

    const task: Task = {
        id: value.id,
        name: value.name,
        records,
        timeBlocks,
    }
    const createdAt = value.createdAt
    if (typeof createdAt === 'string') task.createdAt = createdAt
    return task
}