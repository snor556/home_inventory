//error handling of route
const notFound = (req, res, next)=>{
    res.status(404).json({
        "success" : false,
        "message" : "Currently not available" 
    })
}

//specific error handling
const errorHandler = (err, req, res, next)=>{
    if(err.name == "Validation Error"){  //error which disobeys business logic
        return res.status(400).json({
            "success": false,
            "message": "check the filled data "
})
    }
    else if(err.name == "Cast Error"){  //unsimilar data / dataypes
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