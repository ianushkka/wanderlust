const express = require("express"); 
const router = express.Router(); 


const Listing = require("../models/listings.js");
const {listingSchema} = require("../schema.js");
const Review = require("../models/reviews.js");
const ExpressError = require("../utils/ExpressError.js"); 

const {isLoggedIn,isOwner} = require("../middleware.js");


const validateListing = (req,res,next) =>{
    const {error} = listingSchema.validate(req.body);
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        throw new ExpressError(400,msg);
    }
    next();
}

// Listings
router.get("/",async(req,res)=>{
    const allListings = await Listing.find({}); 
    res.render("listings/index.ejs",{allListings});
})

// get for new listing form
router.get("/new", isLoggedIn, (req,res)=>{
    res.render("listings/new.ejs");

})

// show route
router.get("/:id",async(req,res)=>{
    const id = req.params.id; 
    const currentListing = await(Listing.findById(id).populate({path:"reviews",populate:{path:"author"} }).populate("owner"));
    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    } 
    res.render("listings/show.ejs",{currentListing});

})

// edit route (get req for edit form)
router.get("/:id/edit",isLoggedIn,isOwner,async(req,res)=>{
    const id = req.params.id;  
    const currentListing = await Listing.findById(id);
    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    } 
    res.render("listings/edit.ejs",{currentListing});
})

// edit form patch req 
router.patch("/:id",isLoggedIn,isOwner,validateListing,async(req,res)=>{
    const id = req.params.id;
    const { image, ...rest } = req.body.listing;
    const update = await Listing.findByIdAndUpdate(
        id,
        { ...rest, "image.url": image.url },
        {runValidators:true}
    );
    if(!update){
        throw new ExpressError(404,"Listing not found");
    }
    req.flash("success","Listing updated");
    res.redirect("/listings");

})

// post for new listing
router.post("/",isLoggedIn,validateListing,async(req,res)=>{
    const newListing = req.body.listing; 
    newListing.owner = req.user._id;
    await Listing.insertOne(newListing);
    req.flash("success","New listing created"); 
    res.redirect("/listings");
    
})

// delete req
router.delete("/:id",isLoggedIn,isOwner,async(req,res)=>{
    const id = req.params.id;
    
    const currentListing = await Listing.findById(id); 

    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    }

    await Review.deleteMany({_id : {$in: currentListing.reviews }});

    await Listing.deleteOne({_id:id});

    req.flash("success","Listing deleted");
    res.redirect("/listings");

})


module.exports = router;