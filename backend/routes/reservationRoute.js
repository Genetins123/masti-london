import express from "express"
import {
  createReservation,
  getTableStatus,
} from "../controller/reservationController.js"

const router = express.Router()

router.post("/reserve", createReservation)
router.get("/admin/tables", getTableStatus)

export default router
