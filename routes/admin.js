const express = require('express');
const jwt = require('jsonwebtoken');

const adminRouter = express.Router();
const secret_key = 'abcd#$%@12345678';

const adminController = require("../controllers/adminController");

//-------------------------------------------------------------------

function AuthorizeAdmin(req, res, next) {
    //console.log(req.cookies);
    const token = req.cookies.AdminToken;
    if (!token) //agar token nahi hai toh seedha login page pe lae jao
    {
        res.redirect('/admin/login');
    } else {
        try //token manually change hua hai yaa nahi verify krna hai
        {
            req.admin = jwt.verify(token, process.env.JWT_SECRET_KEY); //data nikalo payload wala
            next();
        } catch (e) {
            res.redirect('/admin/login');
        }
    }
}

// json value k liye middleware
function AuthorizeAdmin_HTTP(req, res, next) {
    //console.log(req.cookies);
     const token = req.headers.authorization.split(" ")[1]
    if (!token) //agar token nahi hai toh seedha login page pe lae jao
    {
        res.json({error: true, message: 'Unautherized Access'});
    } else {
        try //token manually change hua hai yaa nahi verify krna hai
        {
            req.admin = jwt.verify(token, process.env.JWT_SECRET_KEY); //data nikalo payload wala
            next();
        } catch (e) {
            res.json({error: true, message: 'Unautherized Access'});
        }
    }
}

//-------------------------------------------------------------------

// ✅ admin login
adminRouter.get('/login', adminController.renderAdminPage)
adminRouter.post('/login', adminController.loginAdmin);

//-------------------------------------------------------------------

// dashboard
adminRouter.get('/dashboard', AuthorizeAdmin, adminController.renderDashboard);

// ✅ manage dealer
adminRouter.get('/manage_dealer', AuthorizeAdmin, adminController.renderManageDealer);
adminRouter.get('/fetchDealer', AuthorizeAdmin_HTTP, adminController.fetchDealers);
adminRouter.put('/update_dealerstatus/:id', AuthorizeAdmin_HTTP, adminController.updateDealerStatus);
adminRouter.delete('/delete_dealer/:id', AuthorizeAdmin_HTTP, adminController.deleteDealer);

// send email
adminRouter.post('/send-email', AuthorizeAdmin_HTTP, adminController.sendEmail);

//-------------------------------------------------------------------

// manage category
adminRouter.get('/manage_category', AuthorizeAdmin, adminController.renderManageCategory);

// ✅ category
adminRouter.delete('/delete_category/:id', AuthorizeAdmin_HTTP, adminController.deleteCategory);
adminRouter.get('/viewcategory', AuthorizeAdmin_HTTP, adminController.viewCategory);
adminRouter.post('/add_category', AuthorizeAdmin_HTTP, adminController.addCategory);

//-------------------------------------------------------------------

// ✅ change password
adminRouter.get('/changePassword', AuthorizeAdmin_HTTP, adminController.changePassword);
adminRouter.put('/changePassword', AuthorizeAdmin_HTTP, adminController.updatePassword);

//-------------------------------------------------------------------

// logout
adminRouter.get('/logout', AuthorizeAdmin_HTTP, adminController.logout);

// view bookings
adminRouter.get('/view_booking', AuthorizeAdmin, adminController.renderBooking);
adminRouter.get('/fetchbooking', AuthorizeAdmin_HTTP, adminController.fetchBookings);

//route
adminRouter.get('/verify-token', adminController.verifyToken);

module.exports = adminRouter;