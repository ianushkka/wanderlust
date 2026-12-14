const Listing = require("../models/listings.js");
const {listingSchema} = require("../schema.js");
const Review = require("../models/reviews.js");
const ExpressError = require("../utils/ExpressError.js"); 

module.exports.showIndex = async(req,res)=>{
    const allListings = await Listing.find({}); 
    res.render("listings/index.ejs",{allListings});
};

module.exports.newListingForm = (req,res)=>{
    res.render("listings/new.ejs");
};

module.exports.showListing = async(req,res)=>{
    const id = req.params.id; 
    const currentListing = await(Listing.findById(id).populate({path:"reviews",populate:{path:"author"} }).populate("owner"));
    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    } 
    res.render("listings/show.ejs",{currentListing});

};

module.exports.getEditForm = async(req,res)=>{
    const id = req.params.id;  
    const currentListing = await Listing.findById(id);
    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    } 
    res.render("listings/edit.ejs",{currentListing});
};

module.exports.patchEditForm = async(req,res)=>{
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

};

module.exports.postNewListing = async(req,res)=>{
    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = req.body.listing; 
    newListing.owner = req.user._id;

    newListing.image = {url,filename}
    await Listing.insertOne(newListing);
    req.flash("success","New listing created"); 
    res.redirect("/listings");
    
};

module.exports.destroyListing = async(req,res)=>{
    const id = req.params.id;
    
    const currentListing = await Listing.findById(id); 

    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    }

    await Review.deleteMany({_id : {$in: currentListing.reviews }});

    await Listing.deleteOne({_id:id});

    req.flash("success","Listing deleted");
    res.redirect("/listings");

};