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

export function formatMinutesString(
    minutes: number,
    {
        includeSeconds = true,
        includeHours = true
    }: {
        includeSeconds?: boolean;
        includeHours?: boolean;
    } = {}
) {
    const hours = Math.floor(minutes / 60)
    const minutesRounded = Math.floor(minutes - hours * 60)
    const seconds = Math.round((minutes - Math.floor(minutes)) * 60)
    if (minutes < 0)
        return
    if (minutes < 60) {
        if (includeSeconds)
            return `${minutesRounded} m ${seconds}s`
        else
            return `${minutes} mins`
    }
    if (minutes) {
        if (includeHours) {
            if (includeSeconds)
                return `${hours}h ${minutesRounded}m ${seconds}s`
            else
                return `${hours}h ${minutes - hours * 60}m`
        } else {
            if (includeSeconds)
                return `${Math.floor(minutes)}m ${seconds}s`
            else
                return `${minutes} mins`
        }
    }
}

export function dateValue(value?: string | null): number | null {
    if (!value)
        return null
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? parsed : null
}