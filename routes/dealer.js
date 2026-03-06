const express = require('express');
const jwt = require("jsonwebtoken");

const router = express.Router();

//-------------------------------------------------------------------

const secret_key = 'abcd#$%@12345678';
const dealerController = require('../controllers/dealerController');

//-------------------------------------------------------------------

function AuthorizeDealer(req, res, next) {
    // console.log(req.cookies.UserToken);
    var token = req.cookies.DealerToken;
    if (!token) //agar token nahi hai toh seedha login page pe lae jao
    {
        //console.log("NO TOKEN");
        res.redirect('/dealer/login');
    } else {
        try //token manually change hua hai yaa nahi verify krna hai
        {
            req.dealer = jwt.verify(token, process.env.JWT_SECRET_KEY); //data nikalo payload wala
            next();
        } catch (e) {
            res.redirect('/dealer/login');
        }
    }
}

function AuthorizeDealer_HTTP(req, res, next) {
    // console.log(req.cookies.UserToken);
     const token = req.headers.authorization.split(" ")[1];

    if (!token) //agar token nahi hai toh seedha login page pe lae jao
    {
        res.json({error: true, message: 'Login Required'});
    } else {
        try //token manually change hua hai yaa nahi verify krna hai
        {
            req.dealer = jwt.verify(token, process.env.JWT_SECRET_KEY); //data nikalo payload wala
            next();
        } catch (e) {
            res.json({error: true, message: 'Unautherized Access'});
        }
    }
}

//-------------------------------------------------------------------

router.get('/token', dealerController.CheckToken);

//-------------------------------------------------------------------

// ✅ signup
router.get('/signup', dealerController.RenderSignup);
router.post('/register', dealerController.registerDealer);

//-------------------------------------------------------------------

// ✅ login
router.get('/login', dealerController.RenderLogin);
router.post('/login', dealerController.loginDealer);

//-------------------------------------------------------------------

router.get('/dashboard', AuthorizeDealer, dealerController.renderDashBoard);

//-------------------------------------------------------------------

// ✅ change password
router.get('/changePassword', AuthorizeDealer, dealerController.changePassword);
router.put('/changePassword', AuthorizeDealer_HTTP, dealerController.updatePassword);

//-------------------------------------------------------------------

//logout
router.get('/logout', AuthorizeDealer_HTTP, dealerController.logoutUser);

//-------------------------------------------------------------------

//render profile page
router.get('/profile', AuthorizeDealer, dealerController.renderProfile);
router.get('/showProfile', AuthorizeDealer_HTTP, dealerController.showProfile);

//update profile
router.put('/updateProfile/:id', AuthorizeDealer_HTTP, dealerController.updateProfile);
router.put('/update_profile/:id', AuthorizeDealer_HTTP, dealerController.updateProfile2);

//-------------------------------------------------------------------

router.get('/fetchcategories', AuthorizeDealer_HTTP, dealerController.fetchCategories);

//-------------------------------------------------------------------

// manage cars
router.get('/manage_car', AuthorizeDealer, dealerController.renderManageCar);

// ✅ cars
router.delete('/deletecar/:id', AuthorizeDealer_HTTP, dealerController.deleteCar);
router.get('/fetchcars', AuthorizeDealer_HTTP, dealerController.fetchcars);
router.post('/addcar', AuthorizeDealer_HTTP, dealerController.addCar);

//-------------------------------------------------------------------

//pending car req
router.get('/car_req', AuthorizeDealer, dealerController.renderManageCarReq);
router.get('/fetchcarreq', AuthorizeDealer_HTTP, dealerController.fetchCarReq);
router.put('/updatereq/:id', AuthorizeDealer_HTTP, dealerController.UpdateCarReq);
router.put('/updateCar/:id', AuthorizeDealer_HTTP, dealerController.updateCarStatus);

//manage approved req
router.get('/view_approved_req', AuthorizeDealer, dealerController.renderApprovedReq);
router.get('/fetchapprovedbooking', AuthorizeDealer_HTTP, dealerController.fetchApprovedReq);

//manage cancelled booking
router.get('/view_cancelled_req', AuthorizeDealer, dealerController.renderCancelledReq);
router.get('/fetchcancelledbooking', AuthorizeDealer_HTTP, dealerController.fetchCancelledReq);

//completed
router.get('/view_completed_req', AuthorizeDealer, dealerController.renderCompletedReq);
router.get('/fetchcompletedbooking', AuthorizeDealer_HTTP, dealerController.fetchCompletedReq);

//send email
router.post('/send-email', AuthorizeDealer_HTTP, dealerController.sendEmail);
//route
router.get('/verify-token', dealerController.verifyToken)
module.exports = router;