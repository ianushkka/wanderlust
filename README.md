# Wanderlust 🏕️

An Airbnb-inspired full-stack web application where users can explore stays, create listings, upload images, leave reviews, and view locations on an interactive map.

**Live Demo:** https://wanderlust-he0s.onrender.com/listings

*Hosted on Render's free tier. Initial loading may take 30–60 seconds if the server has been inactive.*

## Screenshots

| All Listings | Listing Details |
|:---:|:---:|
| ![All Listings](screenshots/all-listings.png) | ![Listing Details](screenshots/listing-details.png) |

| Create Listing | Authentication |
|:---:|:---:|
| ![Create Listing](screenshots/create-listing.png) | ![Authentication](screenshots/auth.png) |

| Interactive Map | Mobile View |
|:---:|:---:|
| ![Map](screenshots/map.png) | ![Mobile View](screenshots/mobile.png) |

## Features

- Browse and explore listings.
- Full CRUD operations for listings.
- User authentication using Passport.js.
- Owner-based authorization.
- Image uploads through Cloudinary.
- Reviews and ratings.
- Interactive maps for listing locations.
- Flash messages and centralized error handling.
- Server-side validation using Joi.

## Tech Stack

- **Backend:** Node.js, Express.js
- **Frontend:** EJS, Bootstrap, CSS, JavaScript
- **Database:** MongoDB Atlas, Mongoose
- **Authentication:** Passport.js, Express-session
- **Validation:** Joi
- **Image Storage:** Cloudinary, Multer
- **Maps:** Mapbox
- **Deployment:** Render

## Project Structure
```text
├── models/          # Mongoose models
├── routes/          # Application routes
├── controller/      # Route handlers
├── views/           # EJS templates
├── public/          # CSS and client-side JS
├── utils/           # Error handling utilities
├── init/            # Database initialization
├── schema.js        # Joi validation schemas
├── middleware.js    # Authentication & validation
├── cloudConfig.js   # Cloudinary configuration
└── app.js           # Application entry point
```

## Run Locally

```bash
git clone https://github.com/ianushkka/wanderlust.git
cd wanderlust
npm install
```

Create a `.env` file in the root directory:

```env
MONGO_URL=your_mongodb_connection_string
SECRET=your_session_secret

CLOUD_NAME=your_cloudinary_name
CLOUD_API_KEY=your_cloudinary_key
CLOUD_API_SECRET=your_cloudinary_secret

MAP_TOKEN=your_mapbox_token
```

Start the application:

```bash
node app.js
```

Visit http://localhost:8080

**Note:** Never commit your `.env` file or expose your API credentials.

## What I Learned

- Building full-stack applications using the MVC architecture.
- Structuring applications with separate routes, controllers and models.
- Implementing authentication, sessions and authorization.
- Working with MongoDB and Mongoose.
- Handling image uploads using Cloudinary.
- Implementing middleware and centralized error handling.
- Deploying applications and managing environment variables.

## Future Improvements

- Add search and filtering.
- Improve responsive design.
- Add automated testing.

## Acknowledgements

Built while learning from the **Apna College Full Stack Web Development course**, with additional modifications and implementation along the way.

---

**Anushka Tripathi**  
[GitHub](https://github.com/ianushkka) · [LinkedIn](https://www.linkedin.com/in/anushka-tripathi-aa7b8a377/)