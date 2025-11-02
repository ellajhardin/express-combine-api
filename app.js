const express = require('express')
const fs = require('fs')
const path = require('path')

const app = express()
const PORT = 3000



app.get("/api/combine", (req, res)=> {

    var result = {
        name1:"",
        name2:"",
        results:[]
    }


    // extract the query string params
    
    const nameOne = req.query.name1;
    const nameTwo = req.query.name2;

    // compute combinations



    // create array of results
    result.results.push({id: 1, name: nameOne + nameTwo.slice(0,2), goodness: 4})
    result.results.push({id: 2, name: nameOne.slice(0,2) + nameTwo, goodness: 2.4})
    result.results.push({id: 3, name: nameOne.slice(0,1) + nameTwo, goodness: 3})
    


    // write results to the file
    const filePath = path.join(__dirname, "/logs/output.logs")
    fs.appendFile(filePath, `${Date()} | ${JSON.stringify(result)}\n`, (err)=> {
        console.log(err)
    })


    // send back the response with the data
    res.json(result)

})



/*
{   
    "name1":"John", 
    "name2":"Bob", 
    "results": [{"id":1, "name":"JohnBob", "goodness":4.0},
                {"id":2, "name":"Bohn",    "goodness":1.0}
                {"id":3, "name":"Johob",   "goodness":3.5}] 
} 
*/



app.listen(PORT,  ()=> {
    console.log(`Server started on http://localhost:${PORT}`)
})