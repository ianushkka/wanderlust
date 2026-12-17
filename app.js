require("dotenv").config();
const express = require("express"); 
const mongoose = require("mongoose"); 
const path = require("path");
const ejsMate = require("ejs-mate");
const methodOverride = require("method-override");
const ExpressError = require("./utils/ExpressError.js"); 

const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local"); 
const User = require("./models/users.js");


const listings = require("./routes/listing.js");
const reviews = require("./routes/review.js");
const usersRouter = require("./routes/user.js");


const app = express(); 

const MONGO_URL = process.env.MONGO_URL;  

main()
    .then(()=>{
        console.log("mongoose connected successfully");
    })
    .catch((err)=>{
        console.log(err);
    })

async function main() {
    await mongoose.connect(MONGO_URL); 
}

app.set("view engine","ejs"); 
app.set("views",path.join(__dirname,"views")); 
app.use(express.urlencoded({extended:true})); 
app.use(methodOverride("_method")); 
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname, 'public')));


const store = MongoStore.create({
    mongoUrl : MONGO_URL,
    crypto:{
        secret:process.env.SECRET
    },
    touchAfter:24*3600
});

store.on("error",(err)=>{
    console.log("ERROR IN MONGO SESSION",err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET ,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days from now (in ms)
        maxAge: 7 * 24 * 60 * 60 * 1000,               // 7 days (in ms)
        httpOnly: true
    }
};


app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error"); 
    res.locals.currUser = req.user;
    next();
})

// // ROOT Route
// app.get("/",(req,res)=>{
//     res.send("Hi, i am root .");
// })  


app.use("/listings", listings);
app.use("/listings/:id", reviews);
app.use("/", usersRouter);



// 404 for any URL that matched no route
app.use((req,res,next)=>{
    next(new ExpressError(404, "Page not found"));
})

// error handler
app.use((err,req,res,next)=>{
    if(err.name ==="CastError"){    // malformed listing ID like /listings/abc
        err.statusCode = 404;
        err.message = "Listing not found";
    }
    const statusCode = err.statusCode || 500;
    if (statusCode === 500) console.error(err);
    const message = statusCode === 500 ? "Something went wrong" : err.message;
    res.status(statusCode).render("error.ejs", { statusCode, message });
})

app.listen(8080,()=>{
    console.log("app listening to port 8080."); 
})


// TODO
// PATCH route crashes if image is missing from the body
// Mongoose ValidationError currently shows as a generic 500
// Trace one bad request through validation, 404 and the error handler
