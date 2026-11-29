export const STATUS = { IN_PROGRESS: 'Pågående', DONE: 'Slutförd' }

export function createTask(title, description = '') {
    if (!title || !title.trim()) {
        throw new Error('Title is required')
    }
    return {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2),
        title: title.trim(),
        description: description.trim(),
        status: STATUS.IN_PROGRESS,
        createdAt: new Date().toISOString()
    }
}

export function completeTask(tasks, id) {
    return tasks.map((t) => (t.id === id ? { ...t, status: STATUS.DONE } : t))
}

export function deleteTask(tasks, id) {
    return tasks.filter((t) => t.id !== id)
}

export function countCompleted(tasks) {
    return tasks.filter((t) => t.status === STATUS.DONE).length
}
