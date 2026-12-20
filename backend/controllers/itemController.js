//add item 
const Item = require('../models/Item.js');
let Items = require('../models/Item.js')
const createItem = async (req,res) =>{
try {
    //all information about items recieved from the user
    const {name , category , quantity , unit , minQuantity , boughtOn , expiresOn} = req.body
    
    //validate
    if(!name 
        || !category 
        || quantity == undefined 
        || unit == undefined
        ){

            return res.status(400).json({
                message : "all fields are required"
            });

            
        }
        const item = await Items.create({
                name ,
                quantity,
                unit,
                minQuantity,
                boughtOn,
                expiresOn
            })
            return res.status(201).json({
                message : "item created Successfully",
                item
            })
    
} catch (error) {
     return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
}

const getItem = async (req,res) =>{
    try {
        const {itemName} = req.query
        if(!itemName){
            return res.status(400).json({
                message : "invalid"
            })
        }
        const items = await Item.findOne({name : itemName})
        if(!items){
            return res.status(400).json({
                message : "item not found"
            })
        }
        
        return res.status(200).json({
                message : "data's is present",
                items
            })

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message         
        })
    }
}

const getItemById = async(req,res) => {
    try {
        const {id} = req.params
        if(!id){
            return res.status(400).json({
                message : "invalid id"
            })
        }

        const item = await Item.findById(id)
        if(!item){
            return res.status(404).json({
                message : "invalid id"
            })
        }
        return res.status(200).json({
            message : "found the element",
            item
        })
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message         
        })         
    }
}

const deleteItem = async (req,res) => {
    const {id} = req.params
    try {
        if(!id || id == undefined){
            return res.status(400).json({
                message : "invalid element"
            })
        }

         const item = await Item.findByIdAndDelete(id);
         if(!item){
            res.status(400).json({
                message : "nothing present"
            })
         }
         return res.status(200).json({
            message : "Successfully deleted the item"
         })
          
    } catch (error) {
        return res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
    }


    const updateItem = async(req,res) => {
        try {
            const {id} = req.params
        
            const updatedData = req.body

            
            const changedItem = await Item.findByIdAndUpdate(id , updatedData) 
            if(!changedItem){
                return res.status(404).json({
                    message : "item not found"
                })
            }
            return res.status(200).json({
                changedItem
            })

        } catch (error) {
            res.status(500).json({
            message: "Server error",
            error: error.message         
        })            
        }
        
    }

    const getAllItems = async(req,res) => {
        try {
            const allItems = await Item.find()
                if(allItems.length == 0){
                    return res.status(200).json({
                        message : "There are no items",
                        items : []
            })
        
        }
        return res.status(200).json({
            message : "All items recieved Successfully",
            items : allItems
        })    
        } catch (error) {
            return res.status(500).json({
            message: "Server error",
            error: error.message
        });
        }
        
    }


module.exports = {createItem,getItem,getItemById,deleteItem,updateItem,getAllItems}
