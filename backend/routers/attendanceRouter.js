import express from "express"
import { attendSummary, createAttendance, getAttendance } from "../Controllers/attendanceController.js"

let app = express()
let attendRouter = express.Router()


attendRouter.get("/",getAttendance)
attendRouter.post("/",createAttendance)
attendRouter.get("/summary",attendSummary)

export default(attendRouter)