import { describe, it, expect, beforeEach } from 'vitest'
import {
    createTask,
    completeTask,
    deleteTask,
    countCompleted,
    STATUS
} from '../../src/taskService'
import { saveTasks, loadTasks, setFailureMode } from '../../src/storage'
import { getMetrics, recordError, resetMetrics } from '../../src/monitor'

describe('taskService', () => {
    it('skapar en uppgift med korrekt information', () => {
        const task = createTask('Learn Vitest', 'Skriv tester')
        expect(task.title).toBe('Learn Vitest')
        expect(task.description).toBe('Skriv tester')
        expect(task.status).toBe(STATUS.IN_PROGRESS)
        expect(task.id).toBeDefined()
    })

    it('kan inte skapa en uppgift utan titel', () => {
        expect(() => createTask('')).toThrow('Title is required')
        expect(() => createTask('   ')).toThrow('Title is required')
    })

    it('kan ändra status till Slutförd', () => {
        const task = createTask('A')
        const result = completeTask([task], task.id)
        expect(result[0].status).toBe(STATUS.DONE)
    })

    it('kan ta bort en uppgift', () => {
        const a = createTask('A')
        const b = createTask('B')
        const result = deleteTask([a, b], a.id)
        expect(result).toHaveLength(1)
        expect(result[0].title).toBe('B')
    })

    it('räknar antalet slutförda uppgifter korrekt', () => {
        const a = createTask('A')
        const b = createTask('B')
        const c = createTask('C')
        let tasks = completeTask([a, b, c], a.id)
        tasks = completeTask(tasks, c.id)
        expect(countCompleted(tasks)).toBe(2)
    })
})

describe('storage och monitorering', () => {
    beforeEach(() => {
        localStorage.clear()
        setFailureMode(false)
    })

    it('sparar och läser uppgifter från localStorage', () => {
        saveTasks([createTask('Sparad')])
        expect(loadTasks()[0].title).toBe('Sparad')
    })

    it('kastar fel när incidentläget är aktivt', () => {
        setFailureMode(true)
        expect(() => saveTasks([createTask('X')])).toThrow(
            'Simulated storage failure'
        )
    })

    it('räknar fel i monitoreringen', () => {
        resetMetrics()
        recordError()
        recordError()
        expect(getMetrics().errors).toBe(2)
    })
})
