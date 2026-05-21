import app from './index.js'
import net from 'net'

function findFreePort(startPort) {
  return new Promise((resolve, reject) => {
    const server = net.createServer()
    server.unref()
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        resolve(findFreePort(startPort + 1))
      } else {
        reject(err)
      }
    })
    server.listen(startPort, () => {
      const port = server.address().port
      server.close(() => resolve(port))
    })
  })
}

const initialPort = Number(process.env.PORT) || 8080
const port = await findFreePort(initialPort)
app.listen(port, () => {
  console.log(`Expense Tracker backend running on http://localhost:${port}`)
})
