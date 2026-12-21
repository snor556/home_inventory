//add item
const Item = require('../models/Item.js');
// let Items = require('../models/Item.js')
const {getItemStatus} = require('../utils/itemStatus.js')

const createItem = async (req, res, next) => {
    try {
        //all information about items recieved from the user
        const { name, category, quantity, unit, minQuantity, boughtOn, expiresOn } = req.body

        //validate
        if (!name
            || !category
            || quantity == undefined
            || unit == undefined
        ) {

            return res.status(400).json({
                message: "all fields are required"
            });

        }

        const item = await Item.create({
            name,
            quantity,
            unit,
            minQuantity,
            boughtOn,
            expiresOn
        })
        return res.status(201).json({
            message: "item created Successfully",
            item
        })

    } catch (error) {
        next(error);
    }
}

const getItem = async (req, res, next) => {
    try {
        const { itemName } = req.query
        if (!itemName) {
            return res.status(400).json({
                message: "invalid"
            })
        }
        const items = await Item.findOne({ name: itemName })
        if (!items) {
            return res.status(400).json({
                message: "item not found"
            })
        }

        return res.status(200).json({
            message: "data's is present",
            items
        })

    } catch (error) {
        next(error);
    }
}

const getItemById = async (req, res, next) => {
    try {
        const { id } = req.params

        if (!id) {
            return res.status(400).json({
                message: "invalid id"
            })
        }

        const item = await Item.findById(id)
        if (!item) {
            return res.status(404).json({
                message: "invalid id"
            })
        }
        return res.status(200).json({
            message: "found the element",
            item
        })

    } catch (error) {
        next(error);
    }
}

const deleteItem = async (req, res, next) => {
    const { id } = req.params
    try {
        if (!id || id == undefined) {
            return res.status(400).json({
                message: "invalid element"
            })
        }

        const item = await Item.findByIdAndDelete(id);
        if (!item) {
            return res.status(400).json({
                message: "nothing present"
            })
        }
        return res.status(200).json({
            message: "Successfully deleted the item"
        })

    } catch (error) {
        next(error);
    }
}

const updateItem = async (req, res, next) => {
    try {
        const { id } = req.params

        const updatedData = req.body

        const changedItem = await Item.findByIdAndUpdate(id, updatedData)
        if (!changedItem) {
            return res.status(404).json({
                message: "item not found"
            })
        }
        return res.status(200).json({
            changedItem
        })

    } catch (error) {
        next(error);
    }
}

const getAllItems = async (req, res, next) => {
    try {
        const { status } = req.query;

        // 2. Define allowed statuses
        const allowedStatuses = [
            "expired",
            "expiring-soon",
            "fresh",
            "no-expiry"
        ];

        // 3. Validate requested status
        if (status !== undefined && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status filter"
            });
        }



        const allItems = await Item.find()
        if (allItems.length == 0) {
            return res.status(200).json({
                message: "There are no items",
                items: []
            })
        }
        const itemsWithStatus = allItems.map(item => ({
            ...item.toObject(),
            status: getItemStatus(item.expiresOn)
        }));

        // 7. Filter items based on requested status
        const filteredItems = status
            ? itemsWithStatus.filter(item => item.status === status)
            : itemsWithStatus
        return res.status(200).json({
            message: "All items recieved Successfully",
            items: filteredItems
        })

    } catch (error) {
        next(error);
    }
}


const getFinishedItems = async (req, res, next) => {
    try {
        const finishedItems = await Item.find({
            quantity: 0
        });

        return res.status(200).json({
            message: "Finished items retrieved successfully",
            items: finishedItems
        });

    } catch (error) {
        next(error);
    }
};


module.exports = { createItem, getItem, getItemById, deleteItem, updateItem, getAllItems, getFinishedItems }
