const jwt = require('jsonwebtoken');
const {Op} = require("sequelize");
const conn = require("../connectionMongoDB");

const db = require('../db.config');
const {ObjectId} = require("mongodb");

const carModel = db.car;
const usermodel = db.user;
const reviewModel = db.review;
const carRequestModel = db.car_request;

//-------------------------------------------------------------------

const secret_key = 'abcd#$%@12345678';

const userController = {};

//-------------------------------------------------------------------

userController.renderSignUpPage = (req, res) => {
    res.render('user/signup');
}
userController.renderLoginPage = (req, res) => {
    res.render('user/login');
}

//-------------------------------------------------------------------

userController.registerUser = async (req, res) => {
    try {
        const collection = 'users';

        const filter = {email: req.body.email};
        const document = await conn.collection(collection).find(filter).toArray();

        if (document.length > 0) {
            return res.json({error: true, message: "User Already Exists"});
        }

        const {photo} = req.files;
        const server_path = `public/usersPic/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                return res.json({error: true, message: error.message});
            }

            req.body.status = 'Active';
            req.body.photo = `/usersPic/${photo.name}`;
            await conn.collection(collection).insertOne(req.body);
            res.json({error: false, message: "Account created Successfully."});
        });
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}

userController.registerUser2 = async (req, res) => {
    var {email} = req.body;
    var result = await usermodel.findAll({where: {email: email}});

    if (result.length == 0) {
        var {photo} = req.files;
        var server_path = `public/usersPic/${photo.name}`;
        var db_path = `/usersPic/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                res.json({error: true, message: error.message});
            } else {
                try {
                    req.body.photo = db_path;
                    await usermodel.create(req.body);
                    res.json({error: false, message: "User added Successfully"});
                } catch (e) {
                    res.json({error: true, message: e.message});
                }
            }
        });
    } else {
        res.json({error: true, message: "User Already Exists"});
    }
}

//-------------------------------------------------------------------

userController.loginUser = async (req, res) => {
    try {
        const collection = "users";

        const filter = {email: req.body.email};
        const document = await conn.collection(collection).find(filter).toArray();

        if (document.length === 0) {
            return res.json({error: true, message: 'Invalid email or password'});
        }

        if (document[0].password !== req.body.password) {
            return res.json({error: true, message: 'Invalid email or password'});
        }

        if (document[0].status !== 'Active') {
            return res.json({error: true, message: "User Blocked By Admin , Please Contact Admin To Unblock"});
        }

        const payload = {id: document[0]._id, email: document[0].email, name: document[0].first_name};
        const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, {expiresIn: '1d'});

        res.cookie('UserToken', token);
        res.json({error: false, message: 'Login success.', token});
    } catch (error) {
        res.json({error: true, message: error.message});
    }
}

userController.loginUser2 = async (req, res) => {
    try {
        var {email, password} = req.body;
        var result = await usermodel.findAll({
            where:
                {
                    email: email,
                    password: password
                }
        });
        //console.log(result.length);
        if (result.length == 1) {
            //agar status active hai toh hi usersPic login  kr skta hai
            var result2 = await usermodel.findAll({where: {email: email, status: 'Active'}});
            //seedha result se status bhi nikal skte hai result[0].status krke
            if (result2.length > 0) {
                //console.log(result[0].email);
                var payload = {
                    id: result[0].id,
                    email: result[0].email,
                    name: result[0].first_name
                }
                var token = jwt.sign(payload, secret_key, {expiresIn: '1D'});
                res.cookie('UserToken', token);
                res.json({error: false, message: "Login Successfull"});
            } else {
                res.json({error: true, message: "User Blocked By Admin , Please Contact Admin To Unblock"});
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

userController.renderDashboard = (req, res) => {
    res.render('user/dashboard', {name: req.user.name});
}
userController.checkToken = (req, res) => {
    if (req.cookies.UserToken) {
        res.json({error: false});
    } else {
        res.json({error: true});
    }
}
userController.logoutUser = (req, res) => {
    res.clearCookie('UserToken');
    res.redirect('/user/login');
}
userController.renderProfile = (req, res) => {
    res.render('user/profile');
}
userController.showProfile = async (req, res) => {
    var {id} = req.user;
    var collection = "users";
    var filter = {_id:new ObjectId(id)};
    var records=await conn.collection(collection).find(filter).toArray();
    // var records = await usermodel.findAll({where: {id: id}});
    if (records.length > 0) {
        res.json({error: false, records: records});
    } else {
        res.json({error: true, records: []});
    }
}
userController.updateProfile = async (req, res) => {
    try {
        var {id} = req.params;
        let collection="users";
        var filter={_id:new ObjectId(id)};
        var {photo} = req.files;
        var server_path = `public/usersPic/${photo.name}`;
        var db_path = `/usersPic/${photo.name}`;
        photo.mv(server_path, async (error) => {
            if (error) {
                res.json({error: true, message: error.message});
            } else {
                try {
                    req.body.photo = db_path;
                    delete req.body._id;
                    await conn.collection(collection).updateOne(filter,{$set :req.body});
                    // await usermodel.update(req.body, {where: {id: id}});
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
userController.updateProfile2 = async (req, res) => {
    try {
        var {id} = req.params;
        let collection="users";
        delete req.body._id;

        var filter={_id:new ObjectId(id)};
        await conn.collection(collection).updateOne(filter,{$set :req.body});
        // await usermodel.update(req.body, {where: {id: id}});
        res.json({error: false, message: "Details Updated SuccessFully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
userController.changePassword = async (req, res) => {
    res.render('user/changePassword');
}

//-------------------------------------------------------------------

userController.updatePassword = async (req, res) => {
    try {
        // console.log(req.body)
        const {id} = req.user;
        const collection = "users";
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

userController.updatePassword2 = async (req, res) => {
    try {
        var {id} = req.user;
        var {password, new_password} = req.body;
        var records = await usermodel.findAll({where: {id: id, password: password}});
        if (records.length > 0) {
            await usermodel.update({password: new_password}, {where: {id: id}});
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

userController.addCarRequest = async (req, res) => {
    try {
        var {id} = req.user;
        var{dealerId,carId}=req.body;
        req.body.userId = new ObjectId(id);
        req.body.dealerId=new ObjectId(dealerId);
        req.body.carId=new ObjectId(carId);

        var collection="car_req"
        req.body.status="Pending";
        const now = new Date();
        const dateTimeString = now.toLocaleString();
        req.body.date_time=dateTimeString;
         conn.collection(collection).insertOne(req.body);
        // await carRequestModel.create(req.body);
        res.json({error: false, message: 'Request Sent to Dealer'});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
userController.updateCarStatus = async (req, res) => {
    try {
        var {id} = req.params;
        id = new ObjectId(id);
        console.log(id);
        var collection="cars";
        filter={_id:new ObjectId(id)};
        await conn.collection(collection).updateOne(filter, {$set :req.body});
        // var result = await carModel.update(req.body, {where: {id: id}});

        res.json({error: false, message: "data updated SuccessFully"});

    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
userController.thankyou = (req, res) => {
    res.render('user/thankyou');
}
userController.renderMyCarPage = (req, res) => {
    res.render('user/mycars');
}

userController.fetchMyCars = async (req, res) => {
    var {id} = req.user;

    // var records = await carRequestModel.findAll({
    //     where: {userId: id},
    //     include: [
    //         {
    //             model: carModel,
    //             attributes: ['brand', 'model', 'name', 'mileage', 'photo', 'price', 'fuelType', 'transmissionType', 'kmDriven', 'ownerType', 'engineCapacity', 'createdAt']
    //         }
    //     ]
    // });

    const records = await conn.collection('car_req').aggregate([
        {
            $match: {
                userId: new ObjectId(id)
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

    ]).toArray();

    if (records.length > 0) {
        res.json({error: false, records: records});
    } else {
        res.json({error: true, records: []});
    }
}
userController.addReview = async (req, res) => {
    try {

        req.body.userId = new ObjectId(req.user.id);
        req.body.vehicle_id=new ObjectId(req.body.vehicle_id);
        var collection="review";
        conn.collection(collection).insertOne(req.body);
        // await reviewModel.create(req.body);
        res.json({error: false, message: "Review Added SuccessFully"});
    } catch (e) {
        res.json({error: true, message: e.message});
    }
}
userController.fetchReview = async (req, res) => 
{
    try {

        var collection="review";
        var records=conn.collection(collection).find().toArray();
        // await reviewModel.create(req.body);
       res.json({error: false, message: 'Data data fetched.', records:records});
    } 
    catch (e) 
    {
        res.json({error: true, message: e.message});
    }
}
userController.verifyToken = (req, res) => {
    const token = req.headers.authorization.split(" ")[1]

    if (token) {
        try {
            let userData = jwt.verify(token, process.env.JWT_SECRET_KEY); // Verify Token
            res.json({error: false, message: 'Authorized', userData: userData});
        } catch (error) {
            res.json({error: true, message: 'Unauthorized'});
        }
    } else 
    {
        res.json({error: true, message: 'Unauthorized'});
    }
}
module.exports = userController;