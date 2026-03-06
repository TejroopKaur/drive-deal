const express = require('express');
const router = express.Router();

const indexcontroller = require('../controllers/indexcontroller');

//-------------------------------------------------------------------

router.get('/', indexcontroller.RenderIndexPage);

//-------------------------------------------------------------------

// cars
router.get('/cars', indexcontroller.renderCarpage);

// ✅ category
router.get('/fetchCategories', indexcontroller.fetchCategories);

// ✅ cars
router.get('/fetchcars/:id', indexcontroller.fetchCars);

//-------------------------------------------------------------------

// single car page
router.get('/single_car/:id', indexcontroller.renderSingleCar);

// ✅ car details
router.get('/fetchSingleCar/:id', indexcontroller.fetchSingleCar);

//-------------------------------------------------------------------

//compare cars
router.get('/compareCar', indexcontroller.renderCompareCar);

//about and contact
router.get('/about', indexcontroller.renderAboutPage);
router.get('/contact', indexcontroller.renderContactPage);
router.get('/fetchreviews', indexcontroller.fetchReviews);

module.exports = router;