const KEY = 'taskManager.metrics'
const empty = () => ({ tasksCreated: 0, errors: 0 })

export function getMetrics() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) ?? empty()
    } catch {
        return empty()
    }
}

function save(m) {
    localStorage.setItem(KEY, JSON.stringify(m))
    return m
}

export const recordTaskCreated = () => {
    const m = getMetrics()
    m.tasksCreated++
    return save(m)
}
export const recordError = () => {
    const m = getMetrics()
    m.errors++
    return save(m)
}
export const resetMetrics = () => save(empty())
