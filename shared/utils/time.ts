export function formatDuration(value: number | null): string {
    if (value == null || !Number.isFinite(value) || value < 0)
        return '—'
    const seconds = Math.max(0, Math.floor(value || 0))
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60
    return hours ? `${hours}h ${minutes}m` : `${minutes}m ${remainingSeconds}s`
}

export function formatDate(value: string) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export function formatTime(value: string) {
    const date = new Date(value)
    return Number.isNaN(date.getTime())
        ? value
        : date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export function dateValue(value?: string | null): number | null {
    if (!value)
        return null
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? parsed : null
}