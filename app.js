require("dotenv").config();
const express = require("express"); 
const mongoose = require("mongoose"); 
const path = require("path");
const ejsMate = require("ejs-mate");
const methodOverride = require("method-override");
const ExpressError = require("./utils/ExpressError.js"); 
const {reviewSchema} = require("./schema.js"); 

const Listing = require("./models/listings.js");
const Review = require("./models/reviews.js");



const listings = require("./routes/listing.js");

const app = express(); 

const MONGO_URL = process.env.MONGO_URL;  

main()
    .then(()=>{
        console.log("mongoose connected successfully");
    })
    .catch((err)=>{
        console.log(err);
    })

async function main() {
    await mongoose.connect(MONGO_URL); 
}

app.set("view engine","ejs"); 
app.set("views",path.join(__dirname,"views")); 
app.use(express.urlencoded({extended:true})); 
app.use(methodOverride("_method")); 
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname, 'public')));


const validateReview = (req,res,next) =>{
    const {error} = reviewSchema.validate(req.body); 
    if(error){
        const msg = error.details.map(el=>el.message).join(", "); 
        throw new ExpressError(400,msg);
    }
    next();
}


// ROOT Route
app.get("/",(req,res)=>{
    res.send("Hi, i am root .");
})  


app.use("/listings", listings);

// review route - add review
app.post("/listings/:id/reviews", validateReview, async(req,res)=>{
    const id = req.params.id; 
    const currentListing = await(Listing.findById(id));

    if(!currentListing){
        throw new ExpressError(404,"Listing not found");
    }
    const newReview = new Review(req.body.review);
    currentListing.reviews.push(newReview);
    await newReview.save();
    await currentListing.save();

    res.redirect(`/listings/${currentListing._id}`);

})

// delete review 
app.delete("/listings/:id/reviews/:rId", async(req,res)=>{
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

    res.redirect(`/listings/${id}`);

    

})

// 404 for any URL that matched no route
app.use((req,res,next)=>{
    next(new ExpressError(404, "Page not found"));
})

// error handler
app.use((err,req,res,next)=>{
    if(err.name ==="CastError"){    // malformed listing ID like /listings/abc
        err.statusCode = 404;
        err.message = "Listing not found";
    }
    const statusCode = err.statusCode || 500;
    if (statusCode === 500) console.error(err);
    const message = statusCode === 500 ? "Something went wrong" : err.message;
    res.status(statusCode).render("error.ejs", { statusCode, message });
})


app.listen(8080,()=>{
    console.log("app listening to port 8080."); 
})



// TODO
// PATCH route crashes if image is missing from the body
// Mongoose ValidationError currently shows as a generic 500
// Trace one bad request through validation, 404 and the error handler
