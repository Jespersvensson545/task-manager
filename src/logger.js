const logs = []

function write(level, message) {
    const time = new Date().toLocaleTimeString('sv-SE')
    const entry = `[${level}] ${time} - ${message}`
    logs.push(entry)
    level === 'ERROR' ? console.error(entry) : console.log(entry)
    return entry
}

export const logger = {
    info: (msg) => write('INFO', msg),
    warn: (msg) => write('WARN', msg),
    error: (msg) => write('ERROR', msg),
    getLogs: () => [...logs]
}
