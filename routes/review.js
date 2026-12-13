const express = require("express"); 
const router = express.Router({mergeParams:true});

const ExpressError = require("../utils/ExpressError.js"); 
const {reviewSchema} = require("../schema.js"); 
const Listing = require("../models/listings.js");
const Review = require("../models/reviews.js");
const { isLoggedIn,isAuthor } = require("../middleware.js");


const validateReview = (req,res,next) =>{
    const {error} = reviewSchema.validate(req.body); 
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        throw new ExpressError(400,msg);
    }
    next();
}

// review route - add review
router.post("/reviews",isLoggedIn,validateReview, async(req,res)=>{
    const id = req.params.id; 
    const currentListing = await(Listing.findById(id));

    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    }
    const newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    currentListing.reviews.push(newReview);
    await newReview.save();
    await currentListing.save();

    req.flash("success","Review added");
    res.redirect(`/listings/${currentListing._id}`);
})

// delete review 
router.delete("/reviews/:rId",isLoggedIn,isAuthor,async(req,res)=>{
    const id = req.params.id; 
    const currentListing = await Listing.findById(id);
    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    }
    const rId = req.params.rId;
    const currentReview = await Review.findById(rId);
    if(!currentReview){
        throw new ExpressError(404,"Review not found");
    }

    if(!currentListing.reviews.includes(rId)){
        throw new ExpressError(404,"Review not found");
    }

    await Listing.findByIdAndUpdate(id, {$pull:{reviews:rId}});
    await Review.findByIdAndDelete(rId);

    req.flash("success","Review deleted");
    res.redirect(`/listings/${id}`);
})

module.exports = router;