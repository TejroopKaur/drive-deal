var indexController = {};
var db = require("../db.config");
const jwt = require("jsonwebtoken");

var nodemailer = require('nodemailer');
const conn = require("../connectionMongoDB");
const {ObjectId} = require("mongodb");

var categoryModel = db.category;
var carModel = db.car;
var dealerModel = db.dealer;
var carRequestModel = db.car_request;
var reviewModel = db.review;
var userModel = db.user;

indexController.RenderIndexPage = (req, res) => {
    res.render('index');
}
indexController.renderCarpage = (req, res) => {
    res.render('cars');
}

//-------------------------------------------------------------------

indexController.fetchCategories = async (req, res) => {
    try {
        const collection = "categories";
        const records = await conn.collection(collection).find().toArray();
        res.json({error: false, records});
    } catch (error) {
        res.json({error: true, records: []});
    }
}

indexController.fetchCategories2 = async (req, res) => {
    try {
        var records = await categoryModel.findAll();
        res.json({error: false, records: records});
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}

//-------------------------------------------------------------------

indexController.fetchCars = async (req, res) => {
    try {
        const {id} = req.params;
        const collection = "cars";
        const filter = {status: 'Available'}

        if (id === 'all') {
            const records = await conn.collection(collection).find(filter).toArray();
            res.json({error: false, records});
        } else {
            filter['categoryId'] = new ObjectId(id);
            const records = await conn.collection(collection).find(filter).toArray();
            res.json({error: false, records});
        }
    } catch (error) {
        res.json({error: true, records: []});
    }
}

indexController.fetchCars2 = async (req, res) => {
    try {
        var {id} = req.params;
        if (id == 'all') {
            var records = await carModel.findAll({where: {status: 'Available'}});
            res.json({error: false, records: records});
        } else {
            var records = await carModel.findAll({where: {categoryId: id}});
            res.json({error: false, records: records});
        }
    } catch (e) {
        res.json({error: true, message: e.message, records: []});
    }
}

//-------------------------------------------------------------------

indexController.renderSingleCar = async (req, res) => {
    res.render('singleCar', {id: req.params.id});
}

//-------------------------------------------------------------------

indexController.fetchSingleCar = async (req, res) => {
    try {
        const {id} = req.params;
        const collection = "cars";

        const records = await conn.collection(collection).aggregate([
            {
                $match: {
                    _id: new ObjectId(id)
                }
            },
            {
                $lookup: {
                    from: "dealers", // collection to join with
                    localField: "dealerId",
                    foreignField: "_id",
                    as: "dealer"
                }
            },
            {
                $unwind: "$dealer" // optional, flattens the joined array
            },
            {
                $lookup: {
                    from: "categories", // collection to join with
                    localField: "categoryId",
                    foreignField: "_id",
                    as: "category"
                }
            },
            {
                $unwind: "$category" // optional, flattens the joined array
            },
        ]).toArray();

        res.json({error: false, records});
    } catch (error) {
        res.json({error: true, records: [], message: error.message});
    }
}

indexController.fetchSingleCar2 = async (req, res) => {
    try {
        var {id} = req.params;
        var records = await carModel.findAll({
                where: {id: id},
                include: [
                    {
                        model: dealerModel,
                        attributes: ['name', 'email', 'adhar_card', 'pan_card', 'mobile', 'gender', 'photo', 'address', 'city']
                    },
                    {
                        model: categoryModel,
                        attributes: ['name']
                    }
                ]
            }
        );
        res.json({error: false, records: records});

    } catch (e) {
        res.json({error: true, records: []});
    }
}

//-------------------------------------------------------------------


indexController.renderCompareCar = (req, res) => {
    res.render('compareCars');
}
indexController.renderAboutPage = (req, res) => {
    res.render('about');
}
indexController.renderContactPage = (req, res) => {
    res.render('contact');
}
indexController.fetchReviews = async (req, res) => {
    try {

        const records = await conn.collection('review').aggregate([
            // {
            //     $match: {
            //         dealerId: new ObjectId(req.dealer.id),
            //         status: 'Completed',
            //     }
            // },
            {
                $lookup: {
                    from: "cars", // collection to join with
                    localField: "vehicle_id", // field in recipe_ingredients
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
    
        
        // var records = await reviewModel.findAll({
        //     include: [
        //         {
        //             model: userModel,
        //             attributes: ['first_name', 'last_name', 'photo']
        //         },
        //         {
        //             model: carModel,
        //             attributes: ['name', 'photo', 'model']
        //         },
        //
        //     ]
        // });
        res.json({error: false, records: records});

    } catch (e) {
        res.json({error: true, records: []});
    }
}
module.exports = indexController;