module.exports = (sequelize, Sequelize) => {
    var review = sequelize.define('review', {
        id: {type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true},
        userId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        carId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: 'cars',
                key: 'id'
            }
        },
        rating: {
            type: Sequelize.INTEGER,
            allowNull: false
        },
        feedback:{
            type:Sequelize.STRING,
            allowNull: false
        }
    })
    return review;
}