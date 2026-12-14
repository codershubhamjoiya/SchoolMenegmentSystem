import express from 'express'
import { login } from '../Controllers/authController.js'

let app = express()
let authRouter = express.Router()

authRouter.post("/login",login)

export default authRouter