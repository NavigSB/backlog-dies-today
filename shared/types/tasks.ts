export interface Task {
    id: string
    name: string
    createdAt?: string
    records?: TaskRecord[]
    timeBlocks?: WorkBlock[]
}

export interface TaskRecord {
    id: string
    createdAt: string
    message?: string
    stage?: string
    feedback?: boolean
    highPriority?: boolean
    attentionRateGoal?: number
}

export interface WorkBlock {
    id: string
    startedAt: string
    endedAt?: string | null
    durationSeconds?: number
}

export interface RunningTask {
    task: Task
    startedAt: string
}