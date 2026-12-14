const Listing = require("../models/listings.js");
const Review = require("../models/reviews.js");
const ExpressError = require("../utils/ExpressError.js"); 

module.exports.postReview = async(req,res)=>{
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
};

module.exports.destroyReview = async(req,res)=>{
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
};