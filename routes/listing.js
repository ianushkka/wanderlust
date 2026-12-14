const express = require("express"); 
const router = express.Router(); 

const {listingSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js"); 



const {isLoggedIn,isOwner} = require("../middleware.js");

const listingController = require("../controller/listings.js");


const validateListing = (req,res,next) =>{
    const {error} = listingSchema.validate(req.body);
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        throw new ExpressError(400,msg);
    }
    next();
}

// Listings
router.get("/",listingController.showIndex);

// get for new listing form
router.get("/new", isLoggedIn, listingController.newListingForm);

// show route
router.get("/:id", listingController.showListing);

// edit route (get req for edit form)
router.get("/:id/edit",isLoggedIn,isOwner, listingController.getEditForm);

// edit form patch req 
router.patch("/:id",isLoggedIn,isOwner,validateListing,listingController.patchEditForm);

// post for new listing
router.post("/",isLoggedIn,validateListing, listingController.postNewListing);

// delete req
router.delete("/:id",isLoggedIn,isOwner, listingController.destroyListing);


module.exports = router;