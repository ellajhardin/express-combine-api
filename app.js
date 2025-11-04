const express = require('express')
const fs = require('fs')
const path = require('path')
const sqlite3 = require('sqlite3').verbose()

const app = express()
const PORT = 3000


/* SQLite Setup */
const dbPath = path.join(__dirname, 'name-api-database.db')
const db = new sqlite3.Database(dbPath, (err) => {
    if(err) {
        console.log("Failed to connect to database. " + err.message)
        process.exit(1)
    }
    console.log("Connected to SQLite database at " + dbPath)
})

db.serialize( () => {
    db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);
    db.run(`
    CREATE TABLE IF NOT EXISTS name_combinations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name1 TEXT NOT NULL,
      name2 TEXT NOT NULL,
      names TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);
} )


app.get("/api/names/", (req, res) => {

    // retrieve all the names from the name_combinations table
    db.all("SELECT * FROM name_combinations ORDER BY created_at DESC", [], (err, rows) => {
        if(err) res.status(500).json({error: err.message} )
        
        // send them back as a json array
        res.json(rows)
    })
})

// create a name combination (one row) to the api
app.post("/api/names", (req, res) => {

    //extract the data from the request
    const name1 = "John"
    const name2 = "Bob"
    const names = "['johnbob', 'bobjohn', 'bohn']"
    
    // insert the new row into the database. After you create the thing, do GET to get the thing out
    db.run(`INSERT INTO name_combinations (name1, name2, names) VALUES (?, ?, ?)`, 
        [name1, name2, names],
        (err) => {
            if(err) res.status(500).json({error: err.message})
        }
    )
    res.sendStatus(201)
})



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