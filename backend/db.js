import { readFile, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, "data", "expenses.json");

export async function getExpenses() {
  try {
    const raw = await readFile(dataPath, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") {
      await saveExpenses([]);
      return [];
    }
    throw error;
  }
}

export async function saveExpenses(expenses) {
  await writeFile(dataPath, JSON.stringify(expenses, null, 2), "utf-8");
}
