//add item
const Item = require('../models/Item.js');
const { ITEM_CATEGORIES } = require('../constants/categories.js');
const { getItemStatus } = require('../utils/itemStatus.js');

const ALLOWED_STATUSES = ['fresh', 'expiring-soon', 'expired', 'no-expiry'];
const ALLOWED_REASONS = ['bought', 'used', 'wasted'];
const UPDATE_FIELDS = ['name', 'category', 'quantity', 'unit', 'minQuantity', 'boughtOn', 'expiresOn'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalizeName = (name) => (typeof name === 'string' ? name.trim() : '');

// Attach computed expiry status to API responses without storing it in MongoDB.
const serializeItem = (doc) => {
    const item = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
    const status = getItemStatus(item.expiresOn);
    return { ...item, status, expiryStatus: status };
};

const findDuplicateName = async (name, excludeId) => {
    const query = { name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } };
    if (excludeId) query._id = { $ne: excludeId };
    return Item.findOne(query);
};

const createItem = async (req, res, next) => {
    try {
        //all information about items recieved from the user
        const { name, category, quantity, unit, minQuantity, boughtOn, expiresOn } = req.body

        //validate required fields
        const trimmedName = normalizeName(name)
        if (!trimmedName) {
            return res.status(400).json({
                message: "name is required"
            });
        }
        if (quantity === undefined || quantity === null || quantity === '') {
            return res.status(400).json({
                message: "quantity is required"
            });
        }
        if (unit === undefined || unit === null || unit === '') {
            return res.status(400).json({
                message: "unit is required"
            });
        }

        const trimmedCategory = typeof category === 'string' ? category.trim() : category
        if (
            trimmedCategory !== undefined &&
            trimmedCategory !== null &&
            trimmedCategory !== '' &&
            !ITEM_CATEGORIES.includes(trimmedCategory)
        ) {
            return res.status(400).json({
                message: `category must be one of: ${ITEM_CATEGORIES.join(', ')}`
            });
        }

        const duplicate = await findDuplicateName(trimmedName)
        if (duplicate) {
            return res.status(409).json({
                message: `item with name "${trimmedName}" already exists`
            });
        }

        const itemData = {
            name: trimmedName,
            quantity,
            unit
        }
        if (trimmedCategory) itemData.category = trimmedCategory
        if (minQuantity !== undefined) itemData.minQuantity = minQuantity
        if (boughtOn !== undefined) itemData.boughtOn = boughtOn
        if (expiresOn !== undefined) itemData.expiresOn = expiresOn

        const item = await Item.create(itemData)
        return res.status(201).json({
            message: "item created Successfully",
            item: serializeItem(item)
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
            items: serializeItem(items)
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
            item: serializeItem(item)
        })

    } catch (error) {
        next(error);
    }
}

const deleteItem = async (req, res, next) => {
    const { id } = req.params
    try {
        if (!id) {
            return res.status(400).json({
                message: "invalid id"
            })
        }

        const item = await Item.findByIdAndDelete(id);
        if (!item) {
            return res.status(404).json({
                message: "item not found"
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
        const body = req.body || {}
        const providedFields = UPDATE_FIELDS.filter((field) =>
            Object.prototype.hasOwnProperty.call(body, field)
        )

        if (providedFields.length === 0) {
            return res.status(400).json({
                message: "no fields provided to update"
            })
        }

        const item = await Item.findById(id)
        if (!item) {
            return res.status(404).json({
                message: "item not found"
            })
        }

        if (providedFields.includes('name')) {
            const trimmedName = normalizeName(body.name)
            if (!trimmedName) {
                return res.status(400).json({
                    message: "name cannot be empty"
                })
            }
            const duplicate = await findDuplicateName(trimmedName, item._id)
            if (duplicate) {
                return res.status(409).json({
                    message: `item with name "${trimmedName}" already exists`
                })
            }
            item.name = trimmedName
        }

        if (providedFields.includes('category')) {
            const trimmedCategory = typeof body.category === 'string'
                ? body.category.trim()
                : body.category
            if (trimmedCategory === null || trimmedCategory === '') {
                item.category = undefined
            } else if (!ITEM_CATEGORIES.includes(trimmedCategory)) {
                return res.status(400).json({
                    message: `category must be one of: ${ITEM_CATEGORIES.join(', ')}`
                })
            } else {
                item.category = trimmedCategory
            }
        }

        for (const field of ['quantity', 'unit', 'minQuantity', 'boughtOn', 'expiresOn']) {
            if (providedFields.includes(field)) {
                item[field] = body[field]
            }
        }

        await item.save()

        const serialized = serializeItem(item)
        return res.status(200).json({
            message: "item updated successfully",
            changedItem: serialized,
            item: serialized
        })

    } catch (error) {
        next(error);
    }
}

const getAllItems = async (req, res, next) => {
    try {
        const { category, status } = req.query

        if (category && !ITEM_CATEGORIES.includes(category)) {
            return res.status(400).json({
                message: `category must be one of: ${ITEM_CATEGORIES.join(', ')}`
            })
        }

        if (status && !ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                message: `status must be one of: ${ALLOWED_STATUSES.join(', ')}`
            })
        }

        const filter = category ? { category } : {}
        const allItems = await Item.find(filter)
        let serializedItems = allItems.map(serializeItem)

        if (status) {
            serializedItems = serializedItems.filter((item) => item.status === status)
        }

        if (serializedItems.length == 0) {
            return res.status(200).json({
                message: category
                    ? `There are no items in ${category}`
                    : "There are no items",
                items: []
            })
        }
        return res.status(200).json({
            message: category
                ? `Items in ${category} recieved Successfully`
                : "All items recieved Successfully",
            items: serializedItems
        })

    } catch (error) {
        next(error);
    }
}

// PATCH /api/items/:id/stock handler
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
        if (!reason || !ALLOWED_REASONS.includes(reason)) {
            return res.status(400).json({
                message: `reason must be one of: ${ALLOWED_REASONS.join(', ')}`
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
        item.quantity = newQuantity
        await item.save()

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
            item: serializeItem(item),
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
        })

        return res.status(200).json({
            message: "Finished items retrieved successfully",
            items: finishedItems.map(serializeItem)
        })

    } catch (error) {
        next(error);
    }
}

const getLowStockItems = async (req, res, next) => {
    try {
        const allItems = await Item.find()
        const lowStockItems = allItems
            .filter((item) => {
                const quantity = Number(item.quantity ?? 0)
                const minQuantity = Number(item.minQuantity ?? 1)
                return quantity <= minQuantity
            })
            .map(serializeItem)

        return res.status(200).json({
            message: "Low stock items retrieved successfully",
            items: lowStockItems
        })

    } catch (error) {
        next(error);
    }
}

module.exports = {
    createItem,
    getItem,
    getItemById,
    deleteItem,
    updateItem,
    getAllItems,
    getFinishedItems,
    getLowStockItems,
    patchItemStock
}
