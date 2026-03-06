require('dotenv').config();

const express = require('express');
const cookieParser = require('cookie-parser');
const fileUpload = require('express-fileupload');
const cors=require('cors');
const db = require('./db.config');

// ---------------------------------------------------

const app = express();

app.set("view engine", "ejs");

app.use(cors());
app.use(fileUpload());
app.use(cookieParser());
app.use(express.json());
app.use(express.static('public'));
app.use(express.urlencoded({extended: true}));

// ---------------------------------------------------

const indexRouter = require('./routes/index');
const userRouter = require('./routes/user');
const adminRouter = require('./routes/admin');
const dealerRouter = require('./routes/dealer');

app.use("/", indexRouter);
app.use("/user", userRouter);
app.use("/admin", adminRouter);
app.use('/dealer', dealerRouter);

// ---------------------------------------------------

//it is used to build connection with database
db.sequelize.sync();

const port = 3001;
app.listen(port, (error) => {
    if (error) {
        console.log(error.message);
    } else {
        console.log("Server is running on port " + port);
    }
});


