const express = require("express"); 
const router = express.Router({mergeParams:true});

const ExpressError = require("../utils/ExpressError.js"); 
const {reviewSchema} = require("../schema.js"); 
const { isLoggedIn,isAuthor } = require("../middleware.js");

const reviewController = require("../controller/reviews.js");

const validateReview = (req,res,next) =>{
    const {error} = reviewSchema.validate(req.body); 
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        throw new ExpressError(400,msg);
    }
    next();
}

// review route - add review
router.post("/reviews",isLoggedIn,validateReview, reviewController.postReview);

// delete review 
router.delete("/reviews/:rId",isLoggedIn,isAuthor, reviewController.destroyReview);

module.exports = router;