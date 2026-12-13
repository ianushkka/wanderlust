const Listing = require("./models/listings.js");
const Review = require("./models/reviews.js");
const ExpressError = require("./utils/ExpressError.js");



module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        if(req.method==="GET"){
            req.session.originalUrl = req.originalUrl;
        }
        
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

module.exports.isAuthor = async(req,res,next)=>{
    const id = req.params.id;
    const rId = await req.params.rId; 

    const currentListing = await Listing.findById(id); 
    
    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    }

    if(!currentListing.reviews.includes(rId)){
        req.flash("error","Review doesn't exist with provided listing");
        return res.redirect(`/listings/${id}`);
    }

    const currentReview = await Review.findById(rId) ;

    if(!currentReview){
        throw new ExpressError(404,"Review not found");
    }

    const reviewAuthorId = await currentReview.author;

    if(!req.user._id.equals(reviewAuthorId)){
        req.flash("error","You are not the author of this review");
        return res.redirect(`/listings/${id}`);
    }
    next()
}