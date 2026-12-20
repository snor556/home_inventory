require('dotenv').config();
const express = require("express")
const connect_DB = require('./config/db')
const app = express()
const port = process.env.PORT

const itemRoutes = require('./routes/itemRoutes.js')

app.use(express.json())

app.get('/',(req,res) => {
    res.send("backend working")
})
app.use("/api/items",itemRoutes);



connect_DB().then(() => {
app.listen(port , () => {
    console.log(`running on ${port}`)
})
})
