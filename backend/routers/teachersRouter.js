import express from 'express'
import { createTeacher, deleteTeacher, editTeacher, getTeacher } from '../Controllers/teachersController.js'

let app = express()
let teachersRouter = express.Router()

teachersRouter.get('/',getTeacher)
teachersRouter.post("/",createTeacher)
teachersRouter.put("/:id",editTeacher)
teachersRouter.delete("/:id",deleteTeacher)

export default teachersRouter