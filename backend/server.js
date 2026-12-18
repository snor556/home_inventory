require('dotenv').config();
const express = require("express")
const connect_DB = require('./src/config/db')
const app = express()
const port = process.env.PORT

app.get('/',(req,res) => {
    res.send("backend working")
})


connect_DB().then(() => {
app.listen(port , () => {
    console.log(`running on ${port}`)
})
})
