//add item
const Item = require('../models/Item.js');
let Items = require('../models/Item.js')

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

        const item = await Items.create({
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
        const allItems = await Item.find()
        if (allItems.length == 0) {
            return res.status(200).json({
                message: "There are no items",
                items: []
            })
        }
        return res.status(200).json({
            message: "All items recieved Successfully",
            items: allItems
        })

    } catch (error) {
        next(error);
    }
}

// NEW: PATCH /api/items/:id/stock handler
const patchItemStock = async (req, res, next) => {
    try {
        const { id } = req.params
        const { change, reason } = req.body

        // Validate id exists and is provided
        if (!id || id == undefined) {
            return res.status(400).json({
                message: "invalid id"
            })
        }

        // Validate change is a number
        if (typeof change !== 'number' || isNaN(change)) {
            return res.status(400).json({
                message: "change must be a number"
            })
        }

        // Validate reason is one of the allowed values
        const allowedReasons = ['bought', 'used', 'wasted']
        if (!reason || !allowedReasons.includes(reason)) {
            return res.status(400).json({
                message: `reason must be one of: ${allowedReasons.join(', ')}`
            })
        }

        // Find the item by ID
        const item = await Item.findById(id)
        if (!item) {
            return res.status(404).json({
                message: "item not found"
            })
        }

        // Calculate new quantity
        const newQuantity = item.quantity + change

        // Reject if new quantity would be negative
        if (newQuantity < 0) {
            return res.status(400).json({
                message: "cannot make quantity negative"
            })
        }

        // Update the item's quantity
        const updatedItem = await Item.findByIdAndUpdate(id, {
            quantity: newQuantity
        })

        // Create and save a StockLog entry
        const StockLog = require('../models/StockLog')
        const stockLog = await StockLog.create({
            itemId: id,
            change,
            reason,
            date: new Date()
        })

        // Return the updated item and log entry
        return res.status(200).json({
            message: "Stock updated successfully",
            item: updatedItem,
            stockLog: stockLog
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
}

module.exports = { createItem, getItem, getItemById, deleteItem, updateItem, getAllItems, getFinishedItems, patchItemStock }