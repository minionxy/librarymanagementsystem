const Express = require("express")
const Mongoose = require("mongoose")
const Dotenv = require("dotenv")
const Cors = require("cors")

let app=Express()

app.get("/",(req,res)=>{
    res.send("hello")
})

app.listen(3000,()=>{
    console.log("Server is running on port 3000")
})