import express from 'express'
import cors from 'cors'
import { readFile, writeFile } from 'fs/promises'
import { existsSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import crypto from 'crypto'

const __dirname = dirname(fileURLToPath(import.meta.url))
const DB_PATH = join(__dirname, 'db.json')
const PORT = process.env.PORT || 8080

const app = express()
app.use(
  cors({ origin: [/^http:\/\/localhost(:\d+)?$/] })
)
app.use(express.json())

async function readDb() {
  try {
    const data = await readFile(DB_PATH, 'utf-8')
    return JSON.parse(data)
  } catch (err) {
    if (err.code === 'ENOENT') {
      const initial = { expenses: [] }
      await writeFile(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8')
      return initial
    }
    throw err
  }
}

async function writeDb(db) {
  await writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf-8')
}

function validateExpense(payload) {
  const { amount, description, category, date } = payload
  if (amount === undefined || description === undefined) {
    return 'amount and description are required'
  }
  if (typeof amount !== 'number' || Number.isNaN(amount) || amount < 0) {
    return 'amount must be a valid number'
  }
  if (!description || typeof description !== 'string') {
    return 'description must be a non-empty string'
  }
  if (category && typeof category !== 'string') {
    return 'category must be a string'
  }
  if (date && isNaN(new Date(date).getTime())) {
    return 'date must be a valid date string'
  }
  return null
}

app.get('/', (req, res) => {
  res.json({ message: 'Expense Tracker API is running' })
})

app.get('/expenses/getExpense', async (req, res) => {
  try {
    const db = await readDb()
    res.json(db.expenses)
  } catch (error) {
    res.status(500).json({ error: 'Failed to load expenses' })
  }
})

app.post('/expenses/createExpense', async (req, res) => {
  const validationError = validateExpense(req.body)
  if (validationError) {
    return res.status(400).json({ error: validationError })
  }

  try {
    const db = await readDb()
    const newExpense = {
      _id: crypto.randomUUID(),
      amount: Number(req.body.amount),
      description: req.body.description,
      category: req.body.category || 'Other',
      date: req.body.date || new Date().toISOString().slice(0, 10),
    }
    db.expenses.push(newExpense)
    await writeDb(db)
    res.status(201).json(newExpense)
  } catch (error) {
    res.status(500).json({ error: 'Failed to create expense' })
  }
})

app.put('/expenses/updateExpense/:id', async (req, res) => {
  const validationError = validateExpense(req.body)
  if (validationError) {
    return res.status(400).json({ error: validationError })
  }

  try {
    const db = await readDb()
    const index = db.expenses.findIndex((item) => item._id === req.params.id)
    if (index === -1) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    db.expenses[index] = {
      ...db.expenses[index],
      amount: Number(req.body.amount),
      description: req.body.description,
      category: req.body.category || 'Other',
      date: req.body.date || db.expenses[index].date,
    }

    await writeDb(db)
    res.json(db.expenses[index])
  } catch (error) {
    res.status(500).json({ error: 'Failed to update expense' })
  }
})

app.delete('/expenses/deleteExpense/:id', async (req, res) => {
  try {
    const db = await readDb()
    const index = db.expenses.findIndex((item) => item._id === req.params.id)
    if (index === -1) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    const deleted = db.expenses.splice(index, 1)[0]
    await writeDb(db)
    res.json({ message: 'Expense deleted', deleted })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete expense' })
  }
})

// If a built frontend exists, serve it
const clientDist = join(__dirname, '..', 'dist')
if (existsSync(clientDist)) {
  app.use(express.static(clientDist))
  app.get('*', (req, res) => res.sendFile(join(clientDist, 'index.html')))
}

export default app
