import express from 'express'
import { getDashboard } from '../Controllers/deshboardController.js'

let app = express()
let deshbordRouter = express.Router()

deshbordRouter.get("/",getDashboard)

export default deshbordRouter