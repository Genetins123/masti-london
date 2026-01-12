import { db } from "../config/db.js"

// CREATE RESERVATION
export const createReservation = async (req, res) => {
  const { name, email, phone, persons, date } = req.body

  try {
    const [booked] = await db.query(
      "SELECT table_id FROM reservations WHERE date = ?",
      [date]
    )

    const bookedIds = booked.map(b => b.table_id)

    const [tables] = await db.query(
      "SELECT * FROM tables WHERE seats >= ?",
      [persons]
    )

    const availableTables = tables
      .filter(t => !bookedIds.includes(t.id))
      .sort((a, b) => a.seats - b.seats)

    if (!availableTables.length) {
      return res
        .status(400)
        .json({ message: "No tables available" })
    }

    const assignedTable = availableTables[0]

    await db.query(
      `INSERT INTO reservations
       (name, email, phone, persons, date, table_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, email, phone, persons, date, assignedTable.id]
    )

    res.json({
      success: true,
      table: assignedTable,
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
}

// ✅ PASTE YOUR CODE HERE (Admin table status)
export const getTableStatus = async (req, res) => {
  const { date } = req.query

  try {
    const [tables] = await db.query("SELECT * FROM tables")

    const [booked] = await db.query(
      "SELECT table_id FROM reservations WHERE date = ?",
      [date]
    )

    const bookedIds = booked.map(b => b.table_id)

    const result = tables.map(table => ({
      ...table,
      isBooked: bookedIds.includes(table.id),
    }))

    res.json(result)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: "Server error" })
  }
}
