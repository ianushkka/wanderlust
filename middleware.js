module.exports.isLoggedIn = (req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.originalUrl = req.originalUrl;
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