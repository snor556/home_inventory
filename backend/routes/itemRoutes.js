const express = require('express')
const router = express.Router();

const {createItem , getItem ,getItemById ,deleteItem ,updateItem ,getAllItems , patchItemStock} = require('../controllers/itemController')

router.post('/',createItem);
router.get('/',getAllItems)
router.get('/search',getItem) ;   
router.get('/:id',getItemById) //id will be recived from the user in req also mentioned in the controller , from where it is obtained
router.delete('/:id',deleteItem)
router.patch('/:id',updateItem)
router.patch('/:id/stock', patchItemStock)
module.exports = router;