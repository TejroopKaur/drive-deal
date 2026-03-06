const Sequelize = require("sequelize");
const dbName = 'drive_deal'; //database name
const dbUser = 'root';
const dbPassword = '';

const sequelize = new Sequelize(dbName, dbUser, dbPassword, {
    host: 'localhost',
    port: 3306,
    // port: 3308,
    dialect: 'mysql',
});

const db = {};

db.Sequelize = Sequelize;
db.sequelize = sequelize;

/* MODELS */
//admin
db.admin=require('./models/admin')(sequelize,Sequelize);

//user
db.user=require('./models/user')(sequelize,Sequelize);

//dealer
db.dealer=require('./models/dealer')(sequelize,Sequelize);

//category
db.category=require('./models/category')(sequelize,Sequelize);

//cars
db.car=require('./models/car')(sequelize,Sequelize);
//foreign key
db.category.hasMany(db.car,{foreignKey:'categoryId'});
db.car.belongsTo(db.category);
db.dealer.hasMany(db.car,{foreignKey:'dealerId'});
db.car.belongsTo(db.dealer);

//car request
db.car_request=require('./models/car_request')(sequelize,Sequelize);
//foreign key
db.user.hasMany(db.car_request,{foreignKey:'userId'});
db.car_request.belongsTo(db.user);
db.dealer.hasMany(db.car_request,{foreignKey:'dealerId'});
db.car_request.belongsTo(db.dealer);
db.car.hasMany(db.car_request,{foreignKey:'carId'});
db.car_request.belongsTo(db.car);

//review
db.review=require('./models/review')(sequelize,Sequelize);
db.user.hasMany(db.review,{foreignKey:'userId'});
db.review.belongsTo(db.user);
db.car.hasMany(db.review,{foreignKey:'carId'});
db.review.belongsTo(db.car);

module.exports = db;