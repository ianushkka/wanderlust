const Listing = require("../models/listings.js");
const {listingSchema} = require("../schema.js");
const Review = require("../models/reviews.js");
const ExpressError = require("../utils/ExpressError.js"); 

const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });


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
    let originalImgUrl = currentListing.image.url;

    originalImgUrl = originalImgUrl.replace("/upload","/upload/h_300,w_250");

    res.render("listings/edit.ejs",{currentListing,originalImgUrl});
};

module.exports.patchEditForm = async(req,res)=>{
    const id = req.params.id;
    const { image, ...rest } = req.body.listing;

    if (req.file) {
        rest.image = { url: req.file.path, filename: req.file.filename };
    }

    const response = await geocodingClient.forwardGeocode({
    query: `${rest.location}, ${rest.country}`,
    limit: 1
    }).send();

    if (response.body.features.length) {
    rest.geometry = response.body.features[0].geometry;
    }

    const listing = await Listing.findByIdAndUpdate(
        id,
        { ...rest,},
        {runValidators:true}
    );
    if(!listing){
        throw new ExpressError(404,"Listing not found");
    }
    
    req.flash("success","Listing updated");
    res.redirect("/listings");

};

module.exports.postNewListing = async(req,res)=>{
   const response = await geocodingClient.forwardGeocode({
    query: `${req.body.listing.location}, ${req.body.listing.country}`,
    limit: 1
    }).send();

    if (response.body.features.length === 0) {
        throw new ExpressError(400, "Location not found, try a more specific place");
    }

    if(!(req.file)){
        throw new ExpressError(400,"Please upload image");
    }



    const newListing = req.body.listing; 
    newListing.owner = req.user._id;

    newListing.geometry = response.body.features[0].geometry;

    newListing.image = {url:req.file.path,filename:req.file.filename}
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