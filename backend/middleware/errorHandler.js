//error handling of route
const notFound = (req, res, next)=>{
    res.status(404).json({
        "success" : false,
        "message" : "Currently not available" 
    })
}

//specific error handling
const errorHandler = (err, req, res, next)=>{
    // Mongo duplicate key error (unique index on item name)
    if(err.code === 11000){
        return res.status(409).json({
            "success": false,
            "message": "item with this name already exists"
        })
    }

    // Malformed JSON body from express.json()
    if(err.type === "entity.parse.failed" || (err instanceof SyntaxError && err.status === 400 && "body" in err)){
        return res.status(400).json({
            "success": false,
            "message": "Invalid JSON body"
        })
    }

    if(err.name == "ValidationError"){  //error which disobeys business logic
        return res.status(400).json({
            "success": false,
            "message": "check the filled data "
        })
    }
    else if(err.name == "CastError"){  //unsimilar data / dataypes
        return res.status(400).json({
            "success": false,
            "message": "Input type mismatch"
        })
    }
    else{
        return res.status(500).json({  // any error
            "success": false,
            "message": "server error"
        })
    }
}

module.exports = {
    notFound,
    errorHandler
}
