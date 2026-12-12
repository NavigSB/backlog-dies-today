import type { RunningTask } from "~~/shared/types"

export function useTaskClock(tasks: Ref<Task[]>) {
    const running = ref<RunningTask | null>(null)
    const now = ref(Date.now())
    let interval: ReturnType<typeof setInterval> | undefined

    const elapsedSeconds = computed(() => {
        if (!running.value)
            return 0

        const startedAt = Date.parse(running.value.startedAt)
        return Number.isFinite(startedAt)
            ? Math.max(0, Math.floor((now.value - startedAt) / 1000))
            : 0
    })

    function closeRunningBlock() {
        const active = running.value
        if (!active)
            return

        const task = tasks.value.find(item => item.id === active.task?.id)
        const startMs = Date.parse(active.startedAt)
        const endMs = Date.now()

        if (task && Number.isFinite(startMs)) {
            const block: WorkBlock = {
                id: createId(),
                startedAt: active.startedAt,
                endedAt: new Date(endMs).toISOString(),
                durationSeconds: Math.max(0, Math.round((endMs - startMs) / 1000)),
            }
            task.timeBlocks ??= []
            task.timeBlocks.push(block)
        }

        running.value = null
        now.value = endMs
    }

    function start(taskId: string) {
        if (!taskId)
            return

        const taskToStart = tasks.value.find(item => item.id === taskId)
        if (!taskToStart?.id || running.value?.task?.id === taskToStart?.id)
            return

        closeRunningBlock()
        const startedAt = new Date().toISOString()
        running.value = {
            task: taskToStart,
            startedAt
        }
        now.value = Date.now()
    }

    function stop() {
        closeRunningBlock()
    }

    onMounted(() => {
        now.value = Date.now()
        interval = setInterval(() => {
            now.value = Date.now()

            // Clear a stale timer if its task was removed from the task list.
            if (running.value && !tasks.value.some(task => task.id === running.value?.task?.id))
                running.value = null
        }, 1000)
    })

    onUnmounted(() => {
        if (interval)
            clearInterval(interval)
    })

    return { running, elapsedSeconds, start, stop }
}
