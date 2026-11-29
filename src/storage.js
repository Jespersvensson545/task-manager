const KEY = 'taskManager.tasks'
let failureMode = false

export function setFailureMode(on) {
    failureMode = on
}

export function loadTasks() {
    try {
        return JSON.parse(localStorage.getItem(KEY)) ?? []
    } catch {
        return []
    }
}

export function saveTasks(tasks) {
    if (failureMode) {
        throw new Error('Simulated storage failure')
    }
    localStorage.setItem(KEY, JSON.stringify(tasks))
}
