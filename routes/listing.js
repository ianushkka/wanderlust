const express = require("express"); 
const router = express.Router(); 

const {listingSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js"); 



const {isLoggedIn,isOwner} = require("../middleware.js");

const listingController = require("../controller/listings.js");


const multer  = require('multer');
const {storage} = require("../cloudConfig.js")
const upload = multer({storage});



const validateListing = (req,res,next) =>{
    const {error} = listingSchema.validate(req.body);
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        throw new ExpressError(400,msg);
    }
    next();
}

router.route("/") 
    // Listings
    .get(listingController.showIndex)
    // post for new listing
    .post(isLoggedIn,upload.single("listing[image]"),validateListing, listingController.postNewListing);
    


    
// get for new listing form
router.get("/new", isLoggedIn, listingController.newListingForm);



// edit route (get req for edit form)
router.get("/:id/edit",isLoggedIn,isOwner, listingController.getEditForm);


router.route("/:id")
    // show route
    .get(listingController.showListing)
    // edit form patch req 
    .patch(isLoggedIn,isOwner,upload.single("listing[image]"),validateListing,listingController.patchEditForm)
    // delete req
    .delete(isLoggedIn,isOwner, listingController.destroyListing);



module.exports = router;