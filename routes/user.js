const express = require("express"); 
const router = express.Router();

const User = require("../models/users.js");

const {signupSchema} = require("../schema.js"); 
const passport = require("passport");
const { saveRedirectedUrl } = require("../middleware.js");




const validateSignup = (req,res,next) =>{
    const {error} = signupSchema.validate(req.body); 
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        req.flash("error",msg);
        return res.redirect("/signup");
    }
    next();
}

// get signup form
router.get("/signup",(req,res)=>{
    res.render("users/signup.ejs");
})

// post signup form
router.post("/signup", validateSignup, async(req,res,next)=>{
    try{
        const {username, email, password} =  req.body;
        const newUser = new User({email,username}); 

        const registeredUser = await User.register(newUser,password);

        req.login(registeredUser,(err)=>{
            if(err){
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust"); 
            res.redirect("/listings");

        })
    }catch(e){
        req.flash("error", e.message);
        res.redirect("/signup");
    }  
})

// get login form
router.get("/login",(req,res)=>{
    res.render("users/login.ejs");
})

// post login 
router.post("/login",
    saveRedirectedUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    (req, res) => {
        req.flash("success", "Welcome back to Wanderlust!");
        const redirectUrl = res.locals.redirectUrl || "/listings";
        res.redirect(redirectUrl);
    }
);

// get logout form
router.get("/logout",(req,res,next)=>{
    req.logout((err)=>{
        if(err){
            return next(err);
        } 
        req.flash("success","Logged out");
        return res.redirect("/listings");
    })
})

module.exports = router;