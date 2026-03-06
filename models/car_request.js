module.exports = (sequelize, Sequelize) =>
{
    const car_request = sequelize.define('car_request', {
            id: {
                type: Sequelize.INTEGER,
                autoIncrement: true,
                primaryKey: true,
            },
            carId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'cars',
                    key: 'id',
                },
            },
            dealerId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'dealers',
                    key: 'id',
                },
            },
            userId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'id',
            },
        },
        status:{type:Sequelize.STRING,defaultValue:'Pending'},

    });

    return car_request;
};
