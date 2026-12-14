import express from "express"
import { createStudent, deleteStudent, editStudent, getStudent } from "../Controllers/studentController.js"

let app = express()
let studentRouter = express.Router()

studentRouter.get("/",getStudent)
studentRouter.post("/",createStudent)
studentRouter.put("/:id",editStudent)
studentRouter.delete("/:id",deleteStudent)


export default studentRouter
