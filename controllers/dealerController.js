const {ObjectId} = require("mongodb");
const jwt = require("jsonwebtoken");
const nodemailer = require('nodemailer');

const db = require("../db.config");
const conn = require("../connectionMongoDB");

//-------------------------------------------------------------------

const carModel = db.car;
const dealerModel = db.dealer;
const categoryModel = db.category;
const carRequestModel = db.car_request;
const userModel = db.user;

const dealerController = {};
const secret_key = 'abcd#$%@12345678';

//-------------------------------------------------------------------

dealerController.RenderSignup = (req, res) => {
    res.render("dealer/signup");
}
dealerController.RenderLogin = (req, res) => {
    res.render("dealer/login");
}

//-------------------------------------------------------------------

dealerController.registerDealer = async (req, res) => {
    try {
        const collection = 'dealers';

        const filter = {email: req.body.email};
        const document = await conn.collection(collection).find(filter).toArray();

        if (document.length > 0) {
            return res.json({error: true, message: "Dealer Already Exists"});
        }

        const {photo} = req.files;
        const server_path = `public/usersPic/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                return res.json({error: true, message: error.message});
            }

            req.body.status = 'Inactive';
            req.body.photo = `/usersPic/${photo.name}`;
            await conn.collection(collection).insertOne(req.body);
            res.json({error: false, message: "Account created Successfully."});
        });
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

dealerController.registerDealer2 = async (req, res) => {
    const {email} = req.body;
    const result = await dealerModel.findAll({where: {email: email}});

    if (result.length === 0) {
        const {photo} = req.files;
        const server_path = `public/dealersPic/${photo.name}`;
        const db_path = `/dealersPic/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                res.json({error: true, message: error.message});
            } else {
                try {
                    req.body.photo = db_path;
                    await dealerModel.create(req.body);
                    res.json({error: false, message: "Dealer added Successfully"});
                } catch (e) {
                    res.json({error: true, message: e.message});
                }
            }
        });
    } else {
        res.json({error: true, message: "Dealer Already Exists"});
    }
}

//-------------------------------------------------------------------

dealerController.loginDealer = async (req, res) => {
    try {
        const collection = "dealers";

        const filter = {email: req.body.email};
        const document = await conn.collection(collection).find(filter).toArray();

        if (document.length === 0) {
            return res.json({error: true, message: 'Invalid email or password'});
        }

        if (document[0].password !== req.body.password) {
            return res.json({error: true, message: 'Invalid email or password'});
        }

        if (document[0].status !== 'Active') {
            return res.json({error: true, message: "KYC DETAILS ARE UNDER PROCESS, PLEASE TRY AGAIN AFTER SOME TIME"});
        }

        const payload = {id: document[0]._id, email: document[0].email, name: document[0].first_name};
        const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, {expiresIn: '1d'});

        res.cookie('DealerToken', token);
        res.json({error: false, message: 'Login success.', token});
    } catch (error) {
        res.json({error: true, message: error.message});
    }
}

dealerController.loginDealer2 = async (req, res) => {
    try {
        var {email, password} = req.body;
        var result = await dealerModel.findAll({
            where:
                {
                    email: email,
                    password: password
                }
        });
        //console.log(result.length);
        if (result.length == 1) {
            //agar status active hai toh hi usersPic login  kr skta hai
            var result2 = await dealerModel.findAll({where: {email: email, status: 'Active'}});
            //seedha result se status bhi nikal skte hai result[0].status krke
            if (result2.length > 0) {
                //console.log(result[0].email);
                var payload = {
                    id: result[0].id,
                    email: result[0].email,
                    name: result[0].name
                }
                var token = jwt.sign(payload, secret_key, {expiresIn: '1D'});
                res.cookie('DealerToken', token);
                res.json({error: false, message: "Login Successfull"});
            } else {
                res.json({error: true, message: "KYC DETAILS ARE UNDER PROCESS ,PLEASE TRY AGAIN AFTER SOME TIME"});
            }
        } else {
            res.json({error: true, message: "Invalid Cridentails"});
        }
        // res.json({error:true,message:""});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

//-------------------------------------------------------------------

dealerController.renderDashBoard = (req, res) => {
    res.render("dealer/dashboard");
}
dealerController.CheckToken = (req, res) => {
    // console.log(req.cookies);
    if (req.cookies.DealerToken) {
        res.json({error: false});
    } else {
        res.json({error: true});
    }
}
dealerController.logoutUser = (req, res) => {
    res.clearCookie('DealerToken');
    res.redirect('/dealer/login');
}
dealerController.renderProfile = (req, res) => {
    res.render('dealer/profile');
}
dealerController.showProfile = async (req, res) => {
    var {id} = req.dealer;
    let collection="dealers";
    var filter={_id:new ObjectId(id)};
    let records=await conn.collection(collection).find(filter).toArray();
    // var records = await dealerModel.findAll({where: {id: id}});
    if (records.length > 0) {
        res.json({error: false, records: records});
    } else {
        res.json({error: true, records: []});
    }
}
dealerController.updateProfile = async (req, res) => {
    try {
        var {id} = req.params;

        let collection="dealers";
        var filter={_id:new ObjectId(id)};

        var {photo} = req.files;
        var server_path = `public/dealersPic/${photo.name}`;
        var db_path = `/dealersPic/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                res.json({error: true, message: error.message});
            } else {
                try {
                    req.body.photo = db_path;
                    delete req.body._id;
                    await conn.collection(collection).updateOne(filter,{$set :req.body});
                    // await dealerModel.update(req.body, {where: {id: id}});
                    res.json({error: false, message: "Details Updated Successfully"});
                } catch (e) {
                    res.json({error: true, message: e.message});
                }
            }
        });
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
dealerController.updateProfile2 = async (req, res) => {
    try {
        var {id} = req.params;
        let collection="dealers";
        var filter={_id:new ObjectId(id)};

         delete req.body._id;
        await conn.collection(collection).updateOne(filter,{$set :req.body});
        // await dealerModel.update(req.body, {where: {id: id}});
        res.json({error: false, message: "Details Updated SuccessFully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
dealerController.changePassword = async (req, res) => {
    res.render('dealer/changePassword');
}

//-------------------------------------------------------------------

dealerController.updatePassword = async (req, res) => {
    try {
        // console.log(req.body)
        const {id} = req.dealer;
        const collection = "dealers";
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

dealerController.updatePassword2 = async (req, res) => {
    try {
        var {id} = req.dealer;
        var {password, new_password} = req.body;
        var records = await dealerModel.findAll({where: {id: id, password: password}});
        if (records.length > 0) {
            await dealerModel.update({password: new_password}, {where: {id: id}});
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

dealerController.renderManageCar = async (req, res) => {
    res.render('dealer/manage_car');
}

//-------------------------------------------------------------------

dealerController.addCar = async (req, res) => {
    try {
        const {id} = req.dealer;
        const collection = 'cars';

        const {photo} = req.files;
        const server_path = `public/uploads/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                return res.json({error: true, message: error.message});
            }

            req.body.status = 'Available';
            req.body.dealerId = new ObjectId(id);
            req.body.photo = `/uploads/${photo.name}`;
            req.body.categoryId = new ObjectId(req.body.categoryId);

            await conn.collection(collection).insertOne(req.body);
            res.json({error: false, message: "Car added Successfully."});
        });
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

dealerController.addCar2 = async (req, res) => {
    var {photo} = req.files;
    var {id} = req.dealer;
    var server_path = `public/uploads/${photo.name}`;
    var db_path = `/uploads/${photo.name}`;
    photo.mv(server_path, async (error) => {
        if (error) {
            res.json({error: true, message: error.message});
        } else {
            try {
                req.body.photo = db_path;
                req.body.dealerId = id;
                console.log(req.body);
                await carModel.create(req.body);
                res.json({error: false, message: "Car Added Successfully"});
            } catch (e) {
                res.json({error: true, message: e.message});
            }
        }
    });
}

//-------------------------------------------------------------------

dealerController.fetchCategories = async (req, res) => {
    try {
        const collection = "categories";
        const records = await conn.collection(collection).find().sort({name: 1}).toArray();
        res.json({error: false, message: 'Data data fetched.', records});
    } catch (error) {
        res.json({error: true, message: error.message, records: []});
    }
}

dealerController.fetchCategories2 = async (req, res) => {
    try {
        var records = await categoryModel.findAll();
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}

//-------------------------------------------------------------------

dealerController.fetchcars = async (req, res) => {
    try {
        const collection = "cars";
        const filter = {dealerId: new ObjectId(req.dealer.id)}
        const records = await conn.collection(collection).find(filter).sort().toArray();
        res.json({error: false, message: 'Data data fetched.', records});
    } catch (error) {
        res.json({error: true, message: error.message, records: []});
    }
}

dealerController.fetchcars2 = async (req, res) => {
    try {
        var records = await carModel.findAll({where: {dealerId: req.dealer.id}});
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}

//-------------------------------------------------------------------

dealerController.deleteCar = async (req, res) => {
    try {
        const collection = "cars";
        const filter = {_id: new ObjectId(req.params.id)};
        await conn.collection(collection).deleteOne(filter);
        res.json({error: false, message: 'Data Deleted Successfully'});
    } catch (error) {
        res.json({error: true, message: error.message});
    }
}

dealerController.deleteCar2 = async (req, res) => {
    try {
        var {id} = req.params;
        await carModel.destroy({where: {id: id}});
        res.json({error: false, message: "Data Deleted Successfully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

//-------------------------------------------------------------------

dealerController.renderManageCarReq = async (req, res) => {
    res.render('dealer/manage_car_req');
}
dealerController.fetchCarReq = async (req, res) => {
    try {

        const records = await conn.collection('car_req').aggregate([
            {
                $match: {
                    dealerId: new ObjectId(req.dealer.id),
                    status: 'Pending',
                }
            },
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

        ]).toArray();
        // var records = await carRequestModel.findAll({
        //     where: {dealerId: req.dealer.id, status: 'Pending'},
        //     include: [
        //         {
        //             model: carModel,
        //             attributes: ['brand', 'model', 'name', 'mileage', 'photo', 'price', 'status']
        //         },
        //         {
        //             model: userModel,
        //             attributes: ['first_name', 'last_name', 'email', 'mobile']
        //         },
        //     ]
        // });
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}
dealerController.UpdateCarReq = async (req, res) => {
    try {
        var {id} = req.params;
        var collection="car_req";
        var filter={_id:new ObjectId(id)};
        await conn.collection(collection).updateOne(filter,{$set :req.body});
        // await carRequestModel.update(req.body, {where: {id: id}});
        //console.log(records);
        res.json({error: false, message: "Car Status Updated SuccessFully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
dealerController.updateCarStatus = async (req, res) => {
    try {
        var {id} = req.params;
        var collection="cars";
        var filter={_id:new ObjectId(id)};
        await conn.collection(collection).updateOne(filter,{$set :req.body});

        // var result = await carModel.update(req.body, {where: {id: id}});
        res.json({error: false, message: "data updated SuccessFully"});

    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
dealerController.renderApprovedReq = (req, res) => {
    res.render('dealer/approved_car_req');
}
dealerController.fetchApprovedReq = async (req, res) => {
    try {
        // var records = await carRequestModel.findAll({
        //     where: {dealerId: req.dealer.id, status: 'Approved'},
        //     include: [
        //         {
        //             model: carModel,
        //             attributes: ['brand', 'model', 'name', 'mileage', 'photo', 'price', 'status']
        //         },
        //         {
        //             model: userModel,
        //             attributes: ['first_name', 'last_name', 'email', 'mobile']
        //         },
        //     ]
        // });
        const records = await conn.collection('car_req').aggregate([
            {
                $match: {
                    dealerId: new ObjectId(req.dealer.id),
                    status: 'Approved',
                }
            },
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

        ]).toArray();
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}
dealerController.renderCancelledReq = (req, res) => {
    res.render('dealer/view_cancelled_req');
}
dealerController.fetchCancelledReq = async (req, res) => {
    try {
        // var records = await carRequestModel.findAll({
        //     where: {dealerId: req.dealer.id, status: 'Cancelled'},
        //     include: [
        //         {
        //             model: carModel,
        //             attributes: ['brand', 'model', 'name', 'mileage', 'photo', 'price', 'status']
        //         },
        //         {
        //             model: userModel,
        //             attributes: ['first_name', 'last_name', 'email', 'mobile']
        //         },
        //     ]
        // });
        const records = await conn.collection('car_req').aggregate([
            {
                $match: {
                    dealerId: new ObjectId(req.dealer.id),
                    status: 'Cancelled',
                }
            },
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

        ]).toArray();

        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}
dealerController.renderCompletedReq = (req, res) => {
    res.render('dealer/view_completed_req');
}
dealerController.fetchCompletedReq = async (req, res) => {
    try {
        // var records = await carRequestModel.findAll({
        //     where: {dealerId: req.dealer.id, status: 'Completed'},
        //     include: [
        //         {
        //             model: carModel,
        //             attributes: ['brand', 'model', 'name', 'mileage', 'photo', 'price', 'status']
        //         },
        //         {
        //             model: userModel,
        //             attributes: ['first_name', 'last_name', 'email', 'mobile']
        //         },
        //     ]
        // });
        const records = await conn.collection('car_req').aggregate([
            {
                $match: {
                    dealerId: new ObjectId(req.dealer.id),
                    status: 'Completed',
                }
            },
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

        ]).toArray();

        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}

dealerController.sendEmail = async (req, res) => {
    try {
        var {email, vehicle_name, status, name} = req.body;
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
            subject: `Subject: Your ${vehicle_name} Request Has Been ${status}`,
            // text: 'This is a test email sent using Nodemailer.',
            html: `<h1>Dear ${name}</h1>
This is to inform you that Your Vehicle Buying Request for ${vehicle_name} at Dealaro  has been ${status} If you have any questions or need further assistance, feel free to contact our support team. Thank you for Choosing us—we appreciate your trust and look forward to serving you again!
<h4>
Best regards,</h4>
<h4>
DEALARO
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

dealerController.verifyToken = (req, res) => {
    const token = req.headers.authorization.split(" ")[1]

    if (token) 
    {
        try 
        {
            console.log(token);
            let DealerData = jwt.verify(token, process.env.JWT_SECRET_KEY); // Verify Token
            res.json({error: false, message: 'Authorized', DealerData: DealerData});
        } 
        catch (error) 
        {
            res.json({error: true, message: 'Unauthorized'});
        }
    } 
    else 
    {
        res.json({error: true, message: 'Unauthorized'});
    }
}
module.exports = dealerController;