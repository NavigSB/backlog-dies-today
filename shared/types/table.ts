import type { Task } from "./tasks";

export type WorkMetric = (task: Task) => number | null | undefined

export interface TaskFilters {
    search?: string
    stage?: string
    priority?: string
    sortBy?: SortBy
}