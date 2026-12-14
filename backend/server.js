import express from "express"
import cors from "cors"
import mysql from "mysql2"
import studentRouter from "./routers/studentRouter.js"
import teachersRouter from "./routers/teachersRouter.js"
import classRouter from "./routers/classRouter.js"
import attendRouter from "./routers/attendanceRouter.js"
import examRouter from "./routers/examsRouter.js"
import feesRouter from "./routers/feesRouter.js"
import deshbordRouter from "./routers/deshbordRouter.js"
import settingsRouter from "./routers/settingsRouter.js"
import authRouter from "./routers/authRouter.js"
import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";

let app = express()

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "../frontend")));

app.use(cors())
app.use(express.json())
app.use("/api/student",studentRouter)
app.use("/api/teacher",teachersRouter)
app.use("/api/class",classRouter)
app.use("/api/attendance",attendRouter)
app.use("/api/exam",examRouter)
app.use("/api/fees",feesRouter)
app.use("/api/deshboard",deshbordRouter)
app.use("/api/setting",settingsRouter)
app.use("/api/auth",authRouter)


let connection = mysql.createConnection({
    host: process.env.DB_HOST || process.env.MYSQLHOST,
    user: process.env.DB_USER || process.env.MYSQLUSER,
    password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD,
    database: process.env.DB_NAME || process.env.MYSQLDATABASE,
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306)
});


let PORT = process.env.PORT || 4001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

export default connection