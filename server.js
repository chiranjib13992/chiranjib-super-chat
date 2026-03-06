require('./config/passportConfig');
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');
const connectDB = require('./config/db');
const app = express();
app.set("view engine", "ejs");
app.set('views', path.resolve("./views"));
app.use(express.static(path.join(__dirname, 'public')));
const passport = require('passport');
const userRoutes = require('./routes/user.routes');
const viewRoutes = require('./routes/views.routes');
// const passwordRoutes = require('./routes/passwordKeeper');

const corsOptions = {
    origin: "http://localhost:3000", // no trailing slash
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true // if you plan to send cookies or auth headers
};

app.use(cors(corsOptions));


app.use(bodyParser.json());

app.use(express.json({
    limit: '400kb'
}));

app.use(express.urlencoded({
    limit: '400kb',
    extended: true
}));

// app.use('/cron', dailyUpdate)
app.use('/api', userRoutes);
app.use('/', viewRoutes);
app.use(passport.initialize());

app.use(function (req, res, next) {
    //Website you wish to allow to connect
    res.setHeader('Access-Control-Allow-Origin', '*');

    // Request Method You want to allow
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, PUT, PATCH, DELETE');

    // Request header yo want to allow
    res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With,content-type');

    // Pass to next layer of middleware
    next();
})

connectDB()
  .then(() => {
    app.listen(process.env.PORT || 3000, () => {
      console.log('✅ Server is listening on port ' + process.env.PORT);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to start server because DB connection failed.');
    process.exit(1); // optional: exit process if DB fails
  });