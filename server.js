import "dotenv/config"
import express from "express"
import requestLogger from "./src/middleware/logger.middleware.js";

//create express app
const app = express()

//requests logger
app.use(requestLogger);

//server port
const port = process.env.PORT || 3000;

//express json middleware
app.use(express.json())

// Example route
app.get('/', (req, res) => { 
    res.send('Hello World!'); 
});

//server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
})

