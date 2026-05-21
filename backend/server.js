import express from "express";
import cors from "cors";
import { getExpenses, saveExpenses } from "./db.js";
import { randomUUID } from "crypto";

const app = express();
const PORT = process.env.PORT || 8080;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/expenses/getExpense", async (req, res) => {
  try {
    const expenses = await getExpenses();
    res.json(expenses);
  } catch (error) {
    console.error("GET /expenses/getExpense error", error);
    res.status(500).json({ message: "Unable to load expenses" });
  }
});

app.post("/expenses/createExpense", async (req, res) => {
  try {
    const { amount, description, category, date } = req.body;

    if (amount == null || description == null) {
      return res.status(400).json({ message: "Amount and description are required." });
    }

    const newExpense = {
      _id: randomUUID(),
      amount: Number(amount),
      description: String(description),
      category: category ? String(category) : "Uncategorized",
      date: date ? String(date) : new Date().toISOString(),
    };

    const expenses = await getExpenses();
    expenses.unshift(newExpense);
    await saveExpenses(expenses);

    res.status(201).json(newExpense);
  } catch (error) {
    console.error("POST /expenses/createExpense error", error);
    res.status(500).json({ message: "Unable to create expense." });
  }
});

app.put("/expenses/updateExpense/:id", async (req, res) => {
  try {
    const expenseId = req.params.id;
    const { amount, description, category, date } = req.body;
    const expenses = await getExpenses();
    const index = expenses.findIndex((item) => item._id === expenseId);

    if (index === -1) {
      return res.status(404).json({ message: "Expense not found." });
    }

    expenses[index] = {
      ...expenses[index],
      amount: amount != null ? Number(amount) : expenses[index].amount,
      description: description != null ? String(description) : expenses[index].description,
      category: category != null ? String(category) : expenses[index].category,
      date: date != null ? String(date) : expenses[index].date,
    };

    await saveExpenses(expenses);
    res.json(expenses[index]);
  } catch (error) {
    console.error("PUT /expenses/updateExpense/:id error", error);
    res.status(500).json({ message: "Unable to update expense." });
  }
});

app.delete("/expenses/deleteExpense/:id", async (req, res) => {
  try {
    const expenseId = req.params.id;
    const expenses = await getExpenses();
    const filtered = expenses.filter((item) => item._id !== expenseId);

    if (filtered.length === expenses.length) {
      return res.status(404).json({ message: "Expense not found." });
    }

    await saveExpenses(filtered);
    res.json({ message: "Expense deleted." });
  } catch (error) {
    console.error("DELETE /expenses/deleteExpense/:id error", error);
    res.status(500).json({ message: "Unable to delete expense." });
  }
});

app.use((req, res) => {
  res.status(404).json({ message: "Endpoint not found." });
});

app.listen(PORT, () => {
  console.log(`Expense backend running on http://localhost:${PORT}`);
});
