const jwt = require('jsonwebtoken');
const secret_key = 'abcd#$%@12345678';
const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

//-------------------------------------------------------------------

function AuthorizeUser(req, res, next) {
    // console.log(req.cookies.UserToken);
    const token = req.cookies.UserToken;
    if (!token) //agar token nahi hai toh seedha login page pe lae jao
    {
        //console.log("NO TOKEN");
        res.redirect('/user/login');
    } else {
        try //token manually change hua hai yaa nahi verify krna hai
        {
            req.user = jwt.verify(token, process.env.JWT_SECRET_KEY); //data nikalo payload wala
            next();
        } catch (e) {
            res.redirect('/user/login');
        }
    }
}

function AuthorizeUser_HTTP(req, res, next) {
    // console.log(req.cookies.UserToken);
     const token = req.headers.authorization.split(" ")[1]

    if (!token) //agar token nahi hai toh seedha login page pe lae jao
    {
        res.json({error: true, message: 'Login Required',isLogin:false});
    } else {
        try //token manually change hua hai yaa nahi verify krna hai
        {
            req.user = jwt.verify(token,process.env.JWT_SECRET_KEY); //data nikalo payload wala
            next();
        } catch (e) {
            res.json({error: true, message: 'Unautherized Access'});
        }
    }
}

//-------------------------------------------------------------------

// ✅ signup
router.get('/signup',userController.renderSignUpPage);
router.post('/register', userController.registerUser);

//-------------------------------------------------------------------

// ✅ login
router.get('/login',userController.renderLoginPage);
router.post('/login', userController.loginUser);

//-------------------------------------------------------------------

// ✅ change password
router.get('/changePassword', AuthorizeUser, userController.changePassword);
router.put('/changePassword', AuthorizeUser_HTTP, userController.updatePassword);

//-------------------------------------------------------------------

//dashboard
router.get('/dashboard',AuthorizeUser,userController.renderDashboard);

//check token
router.get('/token',userController.checkToken);

//logout
router.get('/logout', AuthorizeUser_HTTP, userController.logoutUser);

//render profile page
router.get('/profile', AuthorizeUser, userController.renderProfile);
router.get('/showProfile', AuthorizeUser_HTTP, userController.showProfile);
router.put('/updateProfile/:id', AuthorizeUser_HTTP, userController.updateProfile);
router.put('/update_profile/:id', AuthorizeUser_HTTP, userController.updateProfile2);

//-------------------------------------------------------------------

//add car req
router.post('/addCarRequest',AuthorizeUser_HTTP,userController.addCarRequest);
router.put('/updateCar/:id',AuthorizeUser_HTTP,userController.updateCarStatus);

//thankyou
router.get('/thankyou',AuthorizeUser_HTTP,userController.thankyou);

//my cars
router.get('/mycars',AuthorizeUser,userController.renderMyCarPage);
router.get('/fetchMycars',AuthorizeUser_HTTP,userController.fetchMyCars);

//review
router.post('/addreview',AuthorizeUser_HTTP,userController.addReview);

//route
router.get('/verify-token', userController.verifyToken)
module.exports = router;