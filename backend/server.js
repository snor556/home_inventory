require('dotenv').config();
const express = require("express")
const cors = require('cors')
const connect_DB = require('./config/db')
const app = express()
const port = process.env.PORT

const itemRoutes = require('./routes/itemRoutes.js')
const {notFound , errorHandler} = require('./middleware/errorHandler.js')
app.use(express.json())
app.use(cors())


app.get('/',(req,res) => {
    res.send("backend working")
})

//routes
app.use("/api/items",itemRoutes);


//middleware
app.use(notFound)
app.use(errorHandler)

connect_DB().then(() => {
app.listen(port , () => {
    console.log(`running on ${port}`)
})
})
