const express = require("express"); 
const router = express.Router();


const {signupSchema} = require("../schema.js"); 
const passport = require("passport");
const { saveRedirectedUrl } = require("../middleware.js");

const userController = require("../controller/users.js");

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
router.get("/signup",userController.renderSignupForm); 

// post signup form
router.post("/signup", validateSignup, userController.postSignupForm);

// get login form
router.get("/login", userController.getLoginForm);

// post login 
router.post("/login",
    saveRedirectedUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),
    userController.postLoginForm
);

// get logout
router.get("/logout", userController.logout);

module.exports = router;