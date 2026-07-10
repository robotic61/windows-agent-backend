const db = require("../config/db");

async function getAllComputers(req, res) {
    try {
        const [rows] = await db.query(`
            SELECT * FROM Computers
        `);
        
        const cleanRows = rows.map(row => {
            const {id, ...cleanRow} = row;
            return cleanRow;
        });
        
        res.status(200).json(cleanRows);
        // usually auto set to status 200, but should specific so it is more clear.

    } catch (error) {

        res.status(500).json({
            message: "Failed to get computer list",
            error: error.message
        });
    }
}

async function findByComputerName(req, res) {
    try {

        const computerName = req.params.computerName;

        if (!computerName || computerName.trim() === "") {
            return res.status(400).json({ // sends 400 response, and stops function execution
                // Status 400 (Bad Request) means: The client sent invalid input.
                message: "computerName is required"
            });
        }
        

        const [rows] = await db.query(`
            SELECT * FROM Computers WHERE 
            computer_name = ?
            `, [computerName]);
        

        const row = rows[0];

        // if no computer found
        if (!row) {
            return res.status(404).json({
                message: "Computer not found"
            });
        }

        const {id, ...computer} = row;

        /*
        If no rows exist: rows = [], Then: rows[0], becomes: undefined
        */

        res.status(200).json(computer);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get computer",
            error: error.message
        });
    }
}

// find computer details and all related child table data
async function findComputerDetailsByComputerName(req, res) {
    try {
        const computerName = req.params.computerName;


        if (!computerName || computerName.trim() === "") {
            return res.status(400).json({ // sends 400 response, and stops function execution
                // Status 400 (Bad Request) means: The client sent invalid input.
                message: "computerName is required"
            });
        }

        const [computerRows] = await db.query(`
            SELECT *
            FROM Computers
            WHERE computer_name = ?
            `, [computerName]);
        
        // if computer not found
        if (computerRows.length === 0) {
            return res.status(404).json({
                message: "Computer not found"
            });
        }

        /*
        query can return many rows(one row in this query):

        computerRows = [
            {
                id: 9,
                computer_name: "DEV006",
                brand: "ASUS",
                model: "TUF A15"
            }
        ]
        */

        // get json from the query rows
        const computer = computerRows[0];

        // object destructuring with rest syntax
        const {id, ...computerData} = computer;

        /*

        suppose:

        const computer = {
            id: 5,
            computer_name: "DEV006",
            brand: "ASUS",
            os: "Windows 11"
        };

        Take id out of computer.
        Put everything else into computerData.
        get:

        id = 5

        and:

        computerData = {
            computer_name: "DEV006",
            brand: "ASUS",
            os: "Windows 11"
        }
        */



        // list all childTables
        const childTables = [
            "Programs",
            "network_adapters",
            "Rams",
            "Batteries",
            "Storages",
            "external_displays",
            "Gpus",
            "Cpus",
            "Printers"
        ];

        const results = {
            computer: computerData
        };

        // For each child table, get all rows that belong to this computer, clean the rows, then store them in results.
        for (const tableName of childTables) {
            const [rows] = await db.query(`
                SELECT *
                FROM ${tableName}
                WHERE computer_id = ?
                `, [id]);
            
            // The map method returns a brand new transformed array
            results[tableName] = rows.map(row => {
                const {id, computer_id, ...cleanRow} = row;
                return cleanRow; // transforms each row into cleanRow without id and computer_id
                // for multiple map statements use return
            });

        }


        res.status(200).json(results);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get computer details",
            error: error.message
        });
    }
}

// async function searchComputers(req, res) {
//     try {
//         const keyword = req.query.keyword;
//         //?keyword=
//         const computers = await computerService.searchComputers(keyword);

//         res.status(200).json(computers);
//     } catch(error) {
//         res.status(500).json({
//             message: "Failed to search computers",
//             error: error.message
//         });
//     }
//     // A search API, not just “get one exact computer name.” 
//     // We’ll make it support partial typing, like typing Intern returns all matching computers.
// }

async function saveComputer(req, res) {
    try {
        const {
            serial_no,
            tables
        } = req.body; // gets the top-level values from the input JSON.

        // Validations
        if (!serial_no || serial_no.trim() === "") {
            return res.status(400).json({
                message: "serial_no is required"
            });
        }

        if (!Array.isArray(tables) || tables.length === 0) {
            return res.status(400).json({
                message: "tables must be a non-empty array"
            });
        }

        for (const table of tables) {
            if (!table.tableName || table.tableName.trim() === "") {
                return res.status(400).json({
                    message: "Each table must have a tableName"
                });
            }

            if (!Array.isArray(table.rows)) {
                return res.status(400).json({
                    message: `${table.tableName} rows must be an array`
                });
            }

            for (const row of table.rows) {
                if (!Array.isArray(row.fields) || row.fields.length === 0) {
                    return res.status(400).json({
                        message: `${table.tableName} fields must be a non-empty array`
                    });
                }
                
                for (const field of row.fields) {
                    if (!field.name || field.name.trim() === "") {
                        return res.status(400).json({
                            message: `${table.tableName} field name is required`
                        });
                    }
                }
            }
        }

        // check if computer exists

        const [computerRows] = await db.query(`
            SELECT id, serial_no
            FROM Computers
            WHERE serial_no = ?
        `, [serial_no]);

        /*
        computerRows = [
            {
                id: 12,
                serial_no: "DEVPC0006"
            }
        ];

        */

        const existingComputer = computerRows[0]; // if theres nothing then = undefined
        /*
            const computerRows = [];
            const existingComputer = computerRows[0]; 
            // existingComputer is now undefined
        */

        if (!existingComputer) {
            console.log("New computer");
        }
        else {
            console.log("Existing computer");
            console.log("Computer ID:", existingComputer.id);
        }


        // condition ? valueIfTrue : valueIfFalse
        // existingComputer is not actually a boolean (true or false). It's simply being used as the condition. JavaScript automatically converts it to either truthy or falsy.
        return res.status(200).json({
            message: existingComputer ? "Existing computer detected" : "New computer detected"
        });

    } catch(error) {

       return res.status(500).json({
            message: "Failed to process computer data",
            error: error.message
        });
    }

}

async function deleteComputer(req, res) {
    try {
        const computerName = req.params.computerName;
        
        if (!computerName || computerName.trim() === "") {
            return res.status(400).json({
                message: "computerName is required"
            });
        }

        const [result] = await db.query(`
            DELETE 
            FROM Computers
            WHERE computer_name = ?
            `, [computerName]);
        // Delete child tables rows before parent tables rows
        // But here we have ON DELETE CASCADE for the child tables, so we can delete immediately.

        /*
        result is NOT an array of rows, it is an object like:
        {
            affectedRows: 1,
            warningStatus: 0,
            ...
        }
        */

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Computer not found"
            });
        }

        res.status(200).json({
            message: "Computer deleted successfully"
        });
    } catch(error) {
        res.status(500).json({
            message: "Failed to delete computer",
            error: error.message
        });
    }
}

async function deleteProgramByComputerName(req, res) {
    try {

        const {
            computer_name,
            program
        } = req.body;

        // if there is no computer_name/program in the JSON field it will become undefined
        if (!computer_name || computer_name.trim() === "") {
            return res.status(400).json({
                message: "computer_name is required"
            });
        }

        if (!program || program.trim() === "") {
            return res.status(400).json({
                message: "program is required"
            });
        }

        const [result] = await db.query(`
            DELETE p FROM Programs p
            JOIN Computers c ON c.id = p.computer_id
            WHERE c.computer_name = ? AND p.program_name = ?
            `, [computer_name, program]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "No matching program found for this computer"
            });
        }

        res.status(200).json({
            message: "Program deleted successfully"
        });
    } catch(error) {
        res.status(500).json({
            message: "Failed to delete program",
            error: error.message
        });
    }
}

async function insertOneProgram(req, res) {
    try {

        const {
            computer_name,
            program
        } = req.body;

        if (!computer_name || computer_name.trim() === "") {
            return res.status(400).json({
                message: "computer_name is required"
            });
        }

        if (!program || program.trim() === "") {
            return res.status(400).json({
                message: "program is required"
            });
        }

        const [rows] = await db.query(`
            SELECT id FROM Computers
            WHERE computer_name = ?
            `, [computer_name]);

        const row = rows[0]; // gets the first object in the row array
        
        // if no first object = row = undefined = no computer found
        if (!row) {

            return res.status(404).json({
                message: "Computer not found"
            });
        }

        const computer_id = row.id;


        const [result] = await db.query(`
            INSERT INTO Programs (computer_id,
            program_name)
            VALUES (?, ?)
            `, [computer_id, program]);

        res.status(201).json({
            message: "Program inserted successfully"
        });
    } catch(error) {
        res.status(500).json({
            message: "Failed to insert program",
            error: error.message
        });
    }
}

async function findComputersByProgramName(req, res) {
    try {
        const programName = req.params.programName;

        if (!programName || programName.trim() === "") {
            return res.status(400).json({
                message: "program is required"
            });
        }

        const [computers] = await db.query(`
            SELECT c.computer_name
            FROM Computers c
            JOIN Programs p
                ON p.computer_id = c.id
            WHERE p.program_name = ?
            ORDER BY c.computer_name ASC
            `, [programName]);

        if (computers.length === 0) {
            return res.status(404).json({
                message: "No computers found for this program"
            })
        }

        res.status(200).json(computers);
    } catch(error) {
        res.status(500).json({
            message: "Failed to get computers by program name",
            error: error.message
        });
    }
}

module.exports = {
    getAllComputers,
    findByComputerName,
    findComputerDetailsByComputerName,
    // searchComputers,
    saveComputer,
    deleteComputer,
    deleteProgramByComputerName,
    insertOneProgram,
    findComputersByProgramName
};

/*

Fixes

1. http error handler(do last)
2. mainly error 404 if not found
3. delete computers then also delete all the computers program(input computer name)
4. input JSON, com name and 1 program then delete that program from the db

if (!req.body.computer_name) {
    return res.status(400).json({
        message: "computer_name is required"
    });
}

APIs become:

400 → bad request / missing data
404 → not found
409 → duplicate/conflict
500 → server/database error
*/
