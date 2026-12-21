const express = require('express')
const router = express.Router();

const {
    createItem,
    getItem,
    getItemById,
    deleteItem,
    updateItem,
    getAllItems,
    getFinishedItems,
    getLowStockItems,
    patchItemStock
} = require('../controllers/itemController')

router.post('/', createItem);
router.get('/', getAllItems)
router.get('/search', getItem);
router.get('/finished', getFinishedItems);
router.get('/low-stock', getLowStockItems);
router.get('/:id', getItemById) //id will be recived from the user in req also mentioned in the controller , from where it is obtained
router.delete('/:id', deleteItem)
router.put('/:id', updateItem)
router.patch('/:id', updateItem)
router.patch('/:id/stock', patchItemStock)
module.exports = router;
