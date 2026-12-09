const express = require("express"); 
const router = express.Router();

const User = require("../models/users.js");

const {signupSchema} = require("../schema.js"); 


const validateSignup = (req,res,next) =>{
    const {error} = signupSchema.validate(req.body); 
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        req.flash("error",msg);
        return res.redirect("/signup");
    }
    next();
}


router.get("/signup",(req,res)=>{
    res.render("users/signup.ejs");
})

router.post("/signup", validateSignup, async(req,res)=>{
    try{
        const {username, email, password} =  req.body;
        const newUser = new User({email,username}); 

        await User.register(newUser,password);

        req.flash("success", "Welcome to Wanderlust");
        res.redirect("/listings");
    }catch(e){
        req.flash("error", e.message);
        res.redirect("/signup");
    }
    
    
})

module.exports = router;