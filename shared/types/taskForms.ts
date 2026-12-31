export interface CreateTaskPayload {
    name: string
    stage: string
    highPriority: boolean
}

export interface AddRecordPayload {
    taskId: string
    message: string
    stage: string
    feedback: boolean
    highPriority: boolean
    attentionRateGoal?: number
}