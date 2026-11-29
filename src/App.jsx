import { useState } from 'react'
import {
    createTask,
    completeTask,
    deleteTask,
    countCompleted,
    STATUS
} from './taskService'
import { loadTasks, saveTasks, setFailureMode } from './storage'
import { logger } from './logger'
import {
    getMetrics,
    recordTaskCreated,
    recordError,
    resetMetrics
} from './monitor'
import './App.css'

export default function App() {
    const [tasks, setTasks] = useState(loadTasks)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [error, setError] = useState('')
    const [metrics, setMetrics] = useState(getMetrics)
    const [logs, setLogs] = useState(logger.getLogs)
    const [incident, setIncident] = useState(false)

    function fail(message) {
        logger.error(message)
        setMetrics(recordError())
        setError(message)
    }

    function run(action) {
        try {
            action()
            setError('')
        } catch (err) {
            fail(err.message)
        }
        setLogs(logger.getLogs())
    }

    function handleAdd(e) {
        e.preventDefault()
        run(() => {
            let task
            try {
                task = createTask(title, description)
            } catch {
                throw new Error('Failed to create task: title is required')
            }
            try {
                saveTasks([...tasks, task])
            } catch (err) {
                throw new Error(
                    `Failed to save task: "${task.title}" (${err.message})`
                )
            }
            setTasks([...tasks, task])
            logger.info(`Task created: "${task.title}"`)
            setMetrics(recordTaskCreated())
            setTitle('')
            setDescription('')
        })
    }

    function handleComplete(task) {
        run(() => {
            const next = completeTask(tasks, task.id)
            saveTasks(next)
            setTasks(next)
            logger.info(`Task completed: "${task.title}"`)
        })
    }

    function handleDelete(task) {
        run(() => {
            const next = deleteTask(tasks, task.id)
            saveTasks(next)
            setTasks(next)
            logger.info(`Task deleted: "${task.title}"`)
        })
    }

    function toggleIncident() {
        const on = !incident
        setFailureMode(on)
        setIncident(on)
        on
            ? logger.warn('Incident simulation STARTED – saving is disabled')
            : logger.info('Incident simulation ENDED – normal mode restored')
        setLogs(logger.getLogs())
    }

    function handleResetMetrics() {
        setMetrics(resetMetrics())
    }

    return (
        <main className="app">
            <h1>Task Manager</h1>

            <form onSubmit={handleAdd} className="card">
                <label htmlFor="title">Titel</label>
                <input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />
                <label htmlFor="description">Beskrivning</label>
                <textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <button type="submit">Skapa uppgift</button>
                {error && (
                    <p role="alert" className="error">
                        {error}
                    </p>
                )}
            </form>

            <section className="card">
                <h2>
                    Uppgifter ({countCompleted(tasks)} av {tasks.length}{' '}
                    slutförda)
                </h2>
                {tasks.length === 0 && <p>Inga uppgifter ännu.</p>}
                <ul className="tasks">
                    {tasks.map((task) => (
                        <li key={task.id} className="task">
                            <div>
                                <strong>{task.title}</strong>
                                <p>{task.description}</p>
                                <span className="status">
                                    Status: {task.status}
                                </span>
                            </div>
                            <div>
                                {task.status !== STATUS.DONE && (
                                    <button
                                        onClick={() => handleComplete(task)}
                                    >
                                        Markera som slutförd
                                    </button>
                                )}
                                <button onClick={() => handleDelete(task)}>
                                    Ta bort
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="card">
                <h2>Monitorering</h2>
                <p>
                    Skapade uppgifter:{' '}
                    <span data-testid="metric-created">
                        {metrics.tasksCreated}
                    </span>
                </p>
                <p>
                    Antal fel:{' '}
                    <span data-testid="metric-errors">{metrics.errors}</span>
                </p>
                <p>
                    Läge:{' '}
                    <strong>
                        {incident ? 'INCIDENT – sparning avstängd' : 'Normalt'}
                    </strong>
                </p>
                <button onClick={toggleIncident}>
                    {incident
                        ? 'Avsluta incident (återställ)'
                        : 'Simulera incident'}
                </button>
                <button onClick={handleResetMetrics}>
                    Nollställ statistik
                </button>

                <h3>Logg</h3>
                <pre data-testid="log">{logs.join('\n')}</pre>
            </section>
        </main>
    )
}
