const Listing = require("./models/listings.js");
const ExpressError = require("./utils/ExpressError.js");

module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.originalUrl = req.originalUrl;
        req.flash("error","You are not logged in"); 
        return res.redirect("/login");
    }
    next();
} 

module.exports.saveRedirectedUrl = (req,res,next)=>{ 
    if(req.session.originalUrl){
        res.locals.redirectUrl = req.session.originalUrl;
    }
    next();

}

module.exports.isOwner = async(req,res,next)=>{
    const id = req.params.id; 
    const listing = await Listing.findById(id); 

    if(!listing){
        throw new ExpressError(404,"Listing not found");
    }

    if(!listing.owner._id.equals(req.user._id)){
        req.flash("error","You are not the owner of this listing");
        return res.redirect("/listings");
    }
    next();

}