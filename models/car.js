module.exports = (sequelize, Sequelize) =>
{
    const car = sequelize.define('car', {
        id: {
            type: Sequelize.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        brand: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        model: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        name: {
            type: Sequelize.STRING,
            allowNull: true,
        },
        fuelType: {
            type: Sequelize.ENUM('Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'),
            allowNull: false,
        },
        transmissionType: {
            type: Sequelize.ENUM('Manual', 'Automatic', 'CVT'),
            allowNull: false,
        },
        mileage: {
            type: Sequelize.FLOAT,
            allowNull: false,
        },
        kmDriven: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        engineCapacity: {
            type: Sequelize.INTEGER,
            allowNull: false,
        },
        chassisNumber: {
            type: Sequelize.STRING,
            allowNull: false,
            unique: true,
        },
        price: {
            type: Sequelize.FLOAT,
            allowNull: false,
        },

        ownerType: {
            type: Sequelize.ENUM('First Owner', 'Second Owner', 'Third Owner', 'Fourth or More'),
            allowNull: false,
        },
        accidentalHistory: {
            type: Sequelize.STRING,
            allowNull: false,
            defaultValue: 'No',
        },
        address: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        contact: {
            type: Sequelize.STRING,
            allowNull: false,
        },
        email: {
            type: Sequelize.STRING,
            allowNull: false,

        },
            photo: {
                type: Sequelize.STRING, // Store multiple image URLs as an array
                allowNull: true,
            },
        dealerId: {
            type: Sequelize.INTEGER,
            allowNull: false,
            references: {
                model: 'dealers',
                key: 'id',
            },
        },
            categoryId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'categories',
                    key: 'id',
                },
            },
        status:{type:Sequelize.STRING,defaultValue: 'Available'},
    });

    return car;
};
