import express from 'express'
import { createFees, deleteFees, editFees, feesSummary, getFees } from '../Controllers/feesController.js'

let app = express()

let feesRouter = express.Router()

feesRouter.get("/",getFees)
feesRouter.post("/",createFees)
feesRouter.put("/:id",editFees)
feesRouter.delete("/:id",deleteFees)
feesRouter.get("/summary",feesSummary)

export default feesRouter