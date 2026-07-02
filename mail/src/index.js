require('dotenv').config();

const express = require('express');
const { startSendOtpConsumer } = require('./consumer');

const app = express();

startSendOtpConsumer();

const PORT = process.env.PORT;

app.listen(PORT , () =>{
    console.log(`server is running on port ${PORT}!!!`);
});
