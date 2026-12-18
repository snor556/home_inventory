require('dotenv').config()
const mongoose = require('mongoose')

async function connect_DB(){
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI)
        console.log(`Mongodb connected ${conn.connection.host}`)
    } catch (error) {
        console.log("mongodb connection failed ",error.message)   
        process.exit(1)
    }
}

mongoose.connection.on('error', (err) => {
  console.error('MongoDB runtime error:', err);
});

module.exports = connect_DB;