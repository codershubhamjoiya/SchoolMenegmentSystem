import express from 'express'
import { createClass, dltClass, editClass, getClass } from '../Controllers/classController.js'

let app = express()
let classRouter = express.Router()

classRouter.get("/",getClass)
classRouter.post("/",createClass)
classRouter.put("/:id",editClass)
classRouter.delete("/:id",dltClass)


export default classRouter