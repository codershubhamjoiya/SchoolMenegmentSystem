import express from 'express'
import { getSetting, updateSetting } from '../Controllers/settingsController.js'

let app = express()
let settingsRouter = express.Router()

settingsRouter.get("/",getSetting)
settingsRouter.put("/",updateSetting)

export default settingsRouter