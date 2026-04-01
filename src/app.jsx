import { useState, useEffect } from "react";
import {
  LineChart, Line, PieChart, Pie, Tooltip, ResponsiveContainer
} from "recharts";

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [role, setRole] = useState("viewer");
  const [search, setSearch] = useState("");
  const [dark, setDark] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("transactions")) || [];
    setTransactions(
      saved.length
        ? saved
        : [
            { id: 1, date: "2026-03-01", amount: 5000, category: "Swiggy", type: "expense" },
            { id: 2, date: "2026-03-02", amount: 20000, category: "Salary", type: "income" },
            { id: 3, date: "2026-03-03", amount: 1500, category: "Bus", type: "expense" }
          ]
    );
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Add Transaction
  const addTransaction = () => {
    const newTx = {
      id: Date.now(),
      date: new Date().toISOString().split("T")[0],
      amount: Math.floor(Math.random() * 5000) + 500,
      category: "Misc",
      type: Math.random() > 0.5 ? "income" : "expense"
    };
    setTransactions([...transactions, newTx]);
  };

  // Delete
  const deleteTx = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  // Edit
  const editTx = (tx) => {
    const newAmount = prompt("Enter new amount:", tx.amount);
    const newCategory = prompt("Enter new category:", tx.category);

    if (!newAmount || !newCategory) return;

    setTransactions(
      transactions.map(t =>
        t.id === tx.id
          ? { ...t, amount: Number(newAmount), category: newCategory }
          : t
      )
    );
  };

  // Calculations
  const income = transactions.filter(t => t.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((a, b) => a + b.amount, 0);
  const balance = income - expense;

  // Filter
  const filtered = transactions.filter(t =>
    t.category.toLowerCase().includes(search.toLowerCase())
  );

  // Chart Data
  const categoryData = Object.values(
    transactions.reduce((acc, curr) => {
      if (!acc[curr.category]) acc[curr.category] = { name: curr.category, value: 0 };
      acc[curr.category].value += curr.amount;
      return acc;
    }, {})
  );

  return (
    <div className={dark ? "bg-gray-900 text-white min-h-screen p-4" : "bg-gray-100 min-h-screen p-4"}>

      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
        <h1 className="text-2xl font-bold">💰 Finance Dashboard</h1>

        <div className="flex gap-2">
          <select value={role} onChange={(e) => setRole(e.target.value)} className="p-2 border rounded">
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>

          <button onClick={() => setDark(!dark)} className="px-3 py-2 bg-black text-white rounded">
            {dark ? "Light" : "Dark"}
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card title="Balance" value={balance} />
        <Card title="Income" value={income} color="text-green-500" />
        <Card title="Expense" value={expense} color="text-red-500" />
      </div>

      {/* CHARTS */}
      <div className="grid md:grid-cols-2 gap-6 mt-6">
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={transactions}>
            <Line type="monotone" dataKey="amount" stroke="#6366f1" />
            <Tooltip />
          </LineChart>
        </ResponsiveContainer>

        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie data={categoryData} dataKey="value" nameKey="name" fill="#22c55e" />
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* ADMIN BUTTON */}
      {role === "admin" && (
        <button onClick={addTransaction} className="bg-blue-500 text-white px-4 py-2 mt-4 rounded hover:bg-blue-600">
          + Add Transaction
        </button>
      )}

      {/* SEARCH */}
      <input
        type="text"
        placeholder="🔍 Search category..."
        className="border p-2 mt-4 w-full md:w-1/3 rounded"
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* TABLE */}
      <div className="overflow-x-auto mt-4">
        <table className="w-full border bg-white text-black rounded">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2">Date</th>
              <th>Amount</th>
              <th>Category</th>
              <th>Type</th>
              {role === "admin" && <th>Actions</th>}
            </tr>
          </thead>

          <tbody>
            {filtered.map(t => (
              <tr key={t.id} className="text-center border-t hover:bg-gray-100">
                <td className="p-2">{t.date}</td>
                <td>₹{t.amount}</td>
                <td>{t.category}</td>
                <td className={t.type === "income" ? "text-green-500" : "text-red-500"}>
                  {t.type}
                </td>

                {role === "admin" && (
                  <td>
                    <button onClick={() => editTx(t)} className="text-blue-500 mr-2 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => deleteTx(t.id)} className="text-red-500 hover:underline">
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <p className="mt-2 text-gray-500">No transactions found</p>
        )}
      </div>

      {/* INSIGHTS */}
      <div className="mt-6 p-4 bg-white text-black rounded shadow">
        <h2 className="font-bold mb-2">📊 Insights</h2>
        <p>💸 Highest spending: {categoryData.sort((a,b)=>b.value-a.value)[0]?.name || "N/A"}</p>
        <p>📈 Total Transactions: {transactions.length}</p>
        <p>💰 Savings: ₹{balance}</p>
      </div>
    </div>
  );
}

function Card({ title, value, color }) {
  return (
    <div className="bg-white text-black shadow p-4 rounded-xl hover:shadow-md transition">
      <h2 className="text-gray-500">{title}</h2>
      <p className={`text-xl font-bold ${color}`}>₹{value}</p>
    </div>
  );
}
