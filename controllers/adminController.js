const {ObjectId} = require('mongodb');
const jwt = require('jsonwebtoken');
const {Op} = require("sequelize");
const nodemailer = require('nodemailer');

const db = require("../db.config");
const conn = require("../connectionMongoDB");

//-------------------------------------------------------------------

const AdminModel = db.admin;
const DealerModel = db.dealer;
const categoryModel = db.category;
const carRequestModel = db.car_request;
const carModel = db.car;
const userModel = db.user;
const dealerModel = db.dealer;

const secret_key = 'abcd#$%@12345678';

const adminController = {};

//-------------------------------------------------------------------

adminController.renderAdminPage = (req, res) => {
    res.render('admin/login');
}

//-------------------------------------------------------------------

adminController.loginAdmin = async (req, res) => {
    try {
        const collection = "admin";

        const filter = {email: req.body.email};
        const document = await conn.collection(collection).find(filter).toArray();

        if (document.length === 0) {
            return res.json({error: true, message: 'Invalid email or password'});
        }

        if (document[0].password !== req.body.password) {
            return res.json({error: true, message: 'Invalid email or password'});
        }

        const payload = {id: document[0]._id, email: document[0].email, fullName: document[0].fullName};
        const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, {expiresIn: '1d'});

        res.cookie('AdminToken', token);
        res.json({error: false, message: 'Login success.', token});
    } catch (error) {
        res.json({error: true, messages: error.message});
    }
}

adminController.loginAdmin2 = async (req, res) => {
    try {
        var {email, password} = req.body;
        var result = await AdminModel.findAll({
            where:
                {
                    email: email,
                    password: password
                }
        });
        //console.log(result.length);
        if (result.length > 0) {
            var payload = {
                id: result[0].id,
                email: result[0].email,
                name: result[0].name,
                type: result[0].type
            }
            var token = jwt.sign(payload, secret_key, {expiresIn: '1D'});
            res.cookie('AdminToken', token);
            res.json({error: false, message: "Login Successful"});
        } else {
            res.json({error: true, message: "Wrong Email or Password"});
        }
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

//-------------------------------------------------------------------

adminController.renderDashboard = (req, res) => {
    res.render('admin/dashboard');
}
adminController.renderManageDealer = (req, res) => {
    res.render('admin/manage_dealer');
}
adminController.fetchDealers = async (req, res) => {
    try {

        var collection="dealers";
        var records=await conn.collection(collection).find().toArray();
        // var records = await DealerModel.findAll();
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}
adminController.updateDealerStatus = async (req, res) => {
    try {
        var {id} = req.params;
        var collection="dealers";
        let filter={_id:new ObjectId(id)};
        await conn.collection(collection).updateOne(filter,{$set: req.body});
        // await DealerModel.update(req.body, {where: {id: id}});
        res.json({error: false, message: "Data Updated SuccessFully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
adminController.deleteDealer = async (req, res) => {
    try {
        var {id} = req.params;
        let filter={_id:new ObjectId(id)};
        var collection="dealers";
        await conn.collection(collection).deleteOne(filter);
        // var record = await DealerModel.destroy({where: {id: id}});
        res.json({error: false, message: "Data Deleted SuccessFully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
adminController.sendEmail = async (req, res) => {
    try {
        var {email, status, name} = req.body;
        var transporter = nodemailer.createTransport({
            service: 'gmail', // You can use other services like Outlook, Yahoo, etc.
            auth: {
                user: 'dummymail2003s@gmail.com', // Your email address
                pass: 'uevludqlpergxtje', // uevludqlpergxtje
            },
        });
        // Email options
        const mailOptions = {
            from: 'dummymail2003s@gmail.com', // Sender's email
            to: email, // Receiver's email
            subject: 'Subject: Your KYC Verification Request Has Been ' + status,
            // text: 'This is a test email sent using Nodemailer.',
            html: `<h1>Dear ${name}</h1>
This is to inform you that Your KYC Verification Status For DealerShip has been ${status} If you have any questions or need further assistance, feel free to contact our support team. Thank you for shopping with us—we appreciate your trust and look forward to serving you again!
<h4>
Best regards,</h4>
<h4>
Dealaro
</h4>`, // HTML body

        };
        // Send the email
        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                //console.log('Error occurred:', error);
                res.json({error: true, message: error.message});
            } else {
                //console.log('Email sent:', info.response);
                res.json({error: false, message: "E-Mail Sent Successfully"});
            }
        });
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
adminController.renderManageCategory = (req, res) => {
    res.render("admin/manage_category");
}

//-------------------------------------------------------------------

adminController.addCategory = async (req, res) => {
    try {
        const {name} = req.body;
        const collection = "categories";

        const document = await conn.collection(collection).find({name}).toArray();
        if (document.length > 0) {
            return res.json({error: true, message: "Category Already Exists"});
        }

        const {photo} = req.files;
        const server_path = `public/categoryPic/${photo.name}`;

        photo.mv(server_path, async (error) => {
            if (error) {
                return res.json({error: true, message: error.message});
            }

            req.body.photo = `/categoryPic/${photo.name}`;
            await conn.collection(collection).insertOne(req.body);
            res.json({error: false, message: 'Category Created Successfully.'});
        });
    } catch (error) {
        res.json({error: true, message: error.message});
    }
}

adminController.addCategory2 = async (req, res) => {
    var {name} = req.body;
    var result = await categoryModel.findAll({where: {name: name}});
    if (result.length == 0) {
        var {photo} = req.files;
        var server_path = `public/categoryPic/${photo.name}`;
        var db_path = `/categoryPic/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                res.json({error: true, message: error.message});
            } else {
                try {
                    req.body.photo = db_path;
                    await categoryModel.create(req.body);
                    res.json({error: false, message: "Category Created Successfully"});
                } catch (e) {
                    res.json({error: true, message: e.message});
                }
            }
        });
    } else {
        res.json({error: true, message: "Category Already Exists"});
    }
}

//-------------------------------------------------------------------

adminController.viewCategory = async (req, res) => {
    try {
        const collection = "categories";
        const records = await conn.collection(collection).find().sort({name: 1}).toArray();
        res.json({error: false, message: 'Chef data fetched.', records});
    } catch (error) {
        res.json({error: true, message: error.message, records: []});
    }
}

adminController.viewCategory2 = async (req, res) => {
    try {
        var records = await categoryModel.findAll();
        //console.log(records);
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, records: []});
    }
}

//-------------------------------------------------------------------

adminController.deleteCategory = async (req, res) => {
    try {
        const collection = "categories";
        const filter = {_id: new ObjectId(req.params.id)};
        await conn.collection(collection).deleteOne(filter);
        res.json({error: false, message: 'Data Deleted Successfully'});
    } catch (error) {
        res.json({error: true, message: error.message});
    }
}

adminController.deleteCategory2 = async (req, res) => {
    try {
        var {id} = req.params;
        var record = await categoryModel.destroy({where: {id: id}});
        res.json({error: false, message: "Data Deleted SuccessFully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

//-------------------------------------------------------------------

//change password
adminController.changePassword = async (req, res) => {
    res.render('admin/changePassword');
}

//-------------------------------------------------------------------

adminController.updatePassword = async (req, res) => {
    try {
        // console.log(req.body)
        const {id} = req.admin;
        const collection = "admin";
        const filter = {_id: new ObjectId(id)};

        const document = await conn.collection(collection).find(filter).toArray();

        if (document[0].password !== req.body.password) {
            return res.json({error: true, message: 'Invalid old password.'});
        }

        const updateStatus = {password: req.body.new_password};
        await conn.collection(collection).updateOne(filter, {$set: updateStatus});
        res.json({error: false, message: 'Password updated successfully.'});
    } catch (error) {
        res.json({error: true, message: error.message});
    }
}

adminController.updatePassword2 = async (req, res) => {
    try {
        var {id} = req.admin;
        var {password, new_password} = req.body;
        var records = await AdminModel.findAll({where: {id: id, password: password}});
        if (records.length > 0) {
            await AdminModel.update({password: new_password}, {where: {id: id}});
            //console.log(records);
            res.json({error: false, message: "Password Updated SuccessFully"});
        } else {
            res.json({error: true, message: "Invalid Password"});
        }
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

//-------------------------------------------------------------------

adminController.logout = (req, res) => {
    res.clearCookie('AdminToken');
    res.redirect('/admin/login');
}
adminController.renderBooking = (req, res) => {
    res.render("admin/view_bookings");
}
adminController.fetchBookings = async (req, res) => {
    try {
        const records = await conn.collection('car_req').aggregate([
            // {
            //     $match: {
            //         dealerId: new ObjectId(req.dealer.id),
            //         status: 'Approved',
            //     }
            // },
            {
                $lookup: {
                    from: "cars", // collection to join with
                    localField: "carId", // field in recipe_ingredients
                    foreignField: "_id", // field in ingredients
                    as: "car"
                }
            },
            {
                $unwind: "$car" // optional, flattens the joined array
            },
            {
                $lookup: {
                    from: "users", // collection to join with
                    localField: "userId", // field in recipe_ingredients
                    foreignField: "_id", // field in ingredients
                    as: "user"
                }
            },
            {
                $unwind: "$user" // optional, flattens the joined array
            },
            {
                $lookup: {
                    from: "dealers", // collection to join with
                    localField: "dealerId", // field in recipe_ingredients
                    foreignField: "_id", // field in ingredients
                    as: "dealer"
                }
            },
            {
                $unwind: "$dealer" // optional, flattens the joined array
            },

        ]).toArray();

        // var records = await carRequestModel.findAll({
        //     include: [
        //         {
        //             model: carModel,
        //             attributes: ['brand', 'model', 'name', 'mileage', 'photo', 'price']
        //         },
        //         {
        //             model: userModel,
        //             attributes: ['first_name', 'last_name', 'email', 'mobile']
        //         },
        //         {
        //             model: dealerModel,
        //             attributes: ['name', 'email']
        //         }
        //     ]
        // });
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}
adminController.verifyToken = (req, res) => {
    const token = req.headers.authorization.split(" ")[1]

    if (token) {
        try {
            let AdminData = jwt.verify(token, process.env.JWT_SECRET_KEY); // Verify Token
            res.json({error: false, message: 'Authorized', AdminData: AdminData});
        } catch (error) {
            res.json({error: true, message: 'Unauthorized'});
        }
    } else 
    {
        res.json({error: true, message: 'Unauthorized'});
    }
}
module.exports = adminController;
