import express from "express"
import { createExam, deleteExam, editExam, getExams } from "../Controllers/examsController.js"

let app = express()

let examRouter = express.Router()

examRouter.get("/",getExams)
examRouter.post("/",createExam)
examRouter.put("/:id",editExam)
examRouter.delete("/:id",deleteExam)
export default examRouter