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

let app = express()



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
    host: "localhost",
    user: "root",
    password: "Shubham@123",
    database: "schema_sql"
});


app.listen(4001,function(){
    console.log("Server Started!")
});

export default connection