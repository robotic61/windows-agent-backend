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

    let connection; // For a transaction, all related queries must use the same connection.
    // put outside try cuz finally must use it.

    try {
        const {
            serial_no,
            tables
        } = req.body; // gets the top-level values from the input JSON.

        const allowed_child_tables = [
            "Programs",
            "Rams",
            "Storages",
            "Batteries",
            "Cpus",
            "Gpus",
            "Printers",
            "network_adapters",
            "external_displays"
        ];


        // ordinary child tables that do not require audit/history logic.
        const non_audited_child_tables = [
            "Batteries",
            "Cpus",
            "Gpus",
            "Printers",
            "network_adapters",
            "external_displays"
        ];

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

            // validation for if the tableName does not include the allowed_child_tables.
            if (table.tableName !== "Computers" && !allowed_child_tables.includes(table.tableName)) {
                return res.status(400).json({
                    message: `Invalid table: ${table.tableName}`
                });
            }

            if (!Array.isArray(table.rows)) { // can send no rows
                // meaning for example: This computer no longer have printers.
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


        // Receive request -> Validate input -> Everything valid? -> YES -> Get database connection -> Query database

        // we only get a connection until we know we need one.
        connection = await db.getConnection();

        await connection.beginTransaction();
        // only controls queries executed through that exact connection.

        // every queries will be using one and the same connection.
        const [computerRows] = await connection.query(`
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

        // if computer does not exist yet(Insert first time)
        if (!existingComputer) {
            console.log("New computer");

            // for each element find tableName = "Computers", so we know the input have Computers table, since Computers must be inserted first then insert the rest with computer_id.
            // serial_no is sent in the top-level but we need Computers table in the input, if inserting Computers table for the first time.
            const computersTable = tables.find(table => table.tableName === "Computers");
            // returns the first matching whole object(returns the whole element where tableName === Computers)
            if (!computersTable) {
                return res.status(400).json({
                    message: "Computers table is required for a new computer"
                });
            }

            // validate that the Computers table contains exactly one row(cuz we only insert one Computer per request)
            if (computersTable.rows.length !== 1) {
                return res.status(400).json({
                    message: "Computers table must contain exactly one row"
                });
            }

            const computerFields = computersTable.rows[0].fields;


        /*

            [
                {
                    name: "computer_name",
                    value: "DEV006"
                },
                {
                    name: "serial_no",
                    value: "DEVPC0006"
                }
            ]

        */

            // validate that serial_no exists AND matches the top level serial_no
            const serialNumberField = computerFields.find(
                field => field.name === "serial_no"
            );

            /*
            Returns whole element found: 

            {
                name: "serial_no",
                value: "DEVPC0006"
            }

            */

            if (!serialNumberField) {
                return res.status(400).json({
                    message: "Computers.serial_no is required"
                });
            }

            if (serialNumberField.value !== serial_no) {
                return res.status(400).json({
                    message: "Top-level serial_no must match Computers.serial_no"
                });
            }

            // prepare array of field names and values to be used for sql query
            const computerColumns = [];
            const computerValues = [];

            for (const field of computerFields) {
                computerColumns.push(field.name);
                computerValues.push(field.value);
            }

            let computerColumnsSql = "(";

            for (let i = 0; i < computerColumns.length; i++) {

                if (i === computerColumns.length - 1) {

                    computerColumnsSql += computerColumns[i];
                }

                else {
                    computerColumnsSql += computerColumns[i] + ", ";
                }
            }

            let computerValuesPlaceholder = "(";

            for (let i = 0; i < computerValues.length; i++) {

                if (i === computerValues.length - 1) {

                    computerValuesPlaceholder += "?";
                }

                else {
                    computerValuesPlaceholder += "?, ";
                }
            }

            // sql to insert Computers table
            // also addes updated_time and last_online for first time insertion.
            const [insertResult] = await connection.query(`
                INSERT INTO Computers
                ${computerColumnsSql}, updated_time, last_online)
                VALUES
                ${computerValuesPlaceholder}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                `, computerValues);

            /*
            Execute something like:

                INSERT INTO Computers
                (computer_name, serial_no, brand)
                VALUES
                (?, ?, ?)

            */

            const computerId = insertResult.insertId; // gets the newly inserted computer's id

            // starts inserting child tables
            for (const table of tables) { // for each table
                if (table.tableName === "Computers" ||
                    table.tableName === "Programs"
                ) {
                    continue; 
                    
                    /*
                    Computers → already inserted separately
                    Programs  → needs special program_master lookup
                    Everything else → use generic child-table insert
                    */
                }

                // A for...of loop over an empty array executes zero iterations.
                // since "rows": [] have no element thus zero iterations
                for (const row of table.rows) { // for each tables row
                    const childColumns = ["computer_id"];
                    const childValues = [computerId];

                    for (const field of row.fields) { // for each tables rows field
                        childColumns.push(field.name);
                        childValues.push(field.value);
                    }

                    let childColumnsSql = "(";

                    for (let i = 0; i < childColumns.length; i++) {
                        if (i === childColumns.length - 1) {
                            childColumnsSql += childColumns[i] + ")";
                        } else {
                            childColumnsSql += childColumns[i] + ", ";
                        }
                    }

                    let childValuesPlaceholder = "(";

                    for (let i = 0; i < childValues.length; i++) {
                        if (i === childValues.length - 1) {
                            childValuesPlaceholder += "?)";
                        } else {
                            childValuesPlaceholder += "?, ";
                        }
                    }

                    // for each row execute the dynamic sql query
                    await connection.query(`
                        INSERT INTO ${table.tableName}
                        ${childColumnsSql}
                        VALUES
                        ${childValuesPlaceholder}
                    `, childValues);
                }
            }

            // starts special program_master lookup and programs table insert.
            const programsTable = tables.find(
                table => table.tableName === "Programs"
            );


            if (programsTable) {
                const programNames = [];

                // for each program row extracts the program_name object's values.
                for (const row of programsTable.rows) {
                    const programNameField = row.fields.find(
                        field => field.name === "program_name"
                    );

                    programNames.push(programNameField.value.trim());
                }

                // gets the programs from program_master table
                const [masterPrograms] = await connection.query(`
                    SELECT id, program_name, flag
                    FROM program_master
                `);

                /*
                    [
                        {
                            id: 1,
                            program_name: "Google Chrome",
                            flag: 1
                        },
                        {
                            id: 2,
                            program_name: "Visual Studio Code",
                            flag: 1
                        }
                    ]

                */
                console.log("New computer programs:", programNames);
                console.log("Programs in program_master:", masterPrograms);

                for (const programName of programNames) {
                    let matchedProgram = null;
                    let programId;

                    // for each input program checks with every program in program_master
                    for (const masterProgram of masterPrograms) {
                        if (masterProgram.program_name === programName) {
                            matchedProgram = masterProgram;
                            break; // if found just break and check the next input program
                        }
                    }

                    // if found gets the program_id from program_master
                    // to insert the program_id into the programs table
                    if (matchedProgram) {
                        programId = matchedProgram.id;
                    }

                    // if that program not found in the program_master, then insert that
                    // program into program_master and gets the insertId to insert that id
                    // into the programs table.
                    else {
                        const [insertUnknownResult] = await connection.query(`
                            INSERT INTO program_master
                            (program_name, flag, is_expired)
                            VALUES (?, 3, false)
                            `, [programName]);

                        programId = insertUnknownResult.insertId;
                    }

                    // Insert the new computer with the matching or newly created program.
                    await connection.query(`
                        INSERT INTO Programs
                        (computer_id, program_id)
                        VALUES (?, ?)
                    `, [computerId, programId]);
                }

            }

            await connection.commit(); // "Everything succeeded. Save it permanently."

            return res.status(201).json({
                message: "New computer inserted successfully",
                computer_id: computerId,
                serial_no: serial_no
            });
                
        }

        // else if computer alr exist
        else {

            // step 1: update Computers table if sent by Agent
            console.log("Existing computer");
            console.log("Computer ID:", existingComputer.id);

            const computerId = existingComputer.id;

            // Extracts Computers table from the Input(if have).
            const computersTable = tables.find(table => table.tableName === "Computers");

            // if we found Computers table in the json input(if fields changed)
            if (computersTable) {
                if (computersTable.rows.length !== 1) {
                    return res.status(400).json({
                        message: "Computers table must contain exactly one row"
                    });
                }

                const computerFields = computersTable.rows[0].fields;
            
                // keeps the update parts
                const updateParts = [];
                const updateValues = [];

                for (const field of computerFields) {

                    if (field.name === "serial_no" && field.value !== serial_no) {
                        return res.status(400).json({
                            message: "Computers.serial_no cannot be changed"
                        });
                    }
                    
                    updateParts.push(`${field.name} = ?`);
                    updateValues.push(field.value);

                }

                let updateSql = ""; // construct update sql

                for (let i = 0; i < updateParts.length; i++) {
                    if (i === updateParts.length - 1) {
                        updateSql += updateParts[i];
                    } else {
                        updateSql += updateParts[i] + ", ";
                    }
                }

                updateValues.push(computerId); // used for WHERE id = ?


                // we update cuz we can't just delete and insert, cuz we need computer_id for auditing child tables.
                await connection.query(`
                    UPDATE Computers
                    SET ${updateSql}, updated_time = CURRENT_TIMESTAMP
                    WHERE id = ?
                    `, updateValues);

            }

            /* if table is non_audited_child_tables:

            we will:
            Delete the old rows for that table → Insert the latest rows from the request

            */
            
            for (const table of tables) {

                if (!non_audited_child_tables.includes(table.tableName)) { // if not non_audit child tables
                    continue; // we skips cuz that table needs to be audited
                } // if there is no non_audited_child_tables sent or the tables sent are Computers table or tables that needs auditing


                // Delete the old rows for non_audited_child_tables and then insert with new agent input data
                // agent must send full fields rows for non_audited_child_tables
                // if for example: theres no longer printers then agent can send empty rows [], then we just
                // delete all printers rows in the database where id, and then now there is no printers in the database.
                await connection.query(`
                    DELETE FROM ${table.tableName}
                    WHERE computer_id = ?
                    `, [computerId]);

                // Insert the complete latest rows sent by the agent.
                for (const row of table.rows) { // for each row
                    const childColumns = ["computer_id"];
                    const childValues = [computerId];

                    for (const field of row.fields) { // extracts all fields
                        childColumns.push(field.name);
                        childValues.push(field.value);
                    }

                    let childColumnsSql = "(";

                    for (let i = 0; i < childColumns.length; i++) {
                        if (i === childColumns.length - 1) {
                            childColumnsSql += childColumns[i] + ")";
                        } else {
                            childColumnsSql += childColumns[i] + ", ";
                        }
                    }

                    let childValuesPlaceholder = "(";

                    for (let i = 0; i < childValues.length; i++) {
                        if (i === childValues.length - 1) {
                            childValuesPlaceholder += "?)";
                        } else {
                            childValuesPlaceholder += "?, ";
                        }
                    }

                    await connection.query(`
                        INSERT INTO ${table.tableName}
                        ${childColumnsSql}
                        VALUES
                        ${childValuesPlaceholder}
                        `, childValues);
                }
            }


            // Start Programs processing(auditing)
            const programsTable = tables.find(
                table => table.tableName === "Programs"
            );


            // programsTable is sent from Agent(not underfined) then begin auditing
            if (programsTable) {
                const programNames = []; // pull program_name from the agent input(computer's current installed-program list)

                for (const row of programsTable.rows) {
                    const programNameField = row.fields.find(
                        field => field.name === "program_name"
                    );

                    if (!programNameField) {
                        return res.status(400).json({
                            message: "Each Programs row must contain program_name"
                        });
                    }

                    if (typeof programNameField.value !== "string" ||
                        programNameField.value.trim() === "") {
                            return res.status(400).json({
                                message: "program_name must be a non-empty string"
                            });
                        }

                    programNames.push(programNameField.value.trim()); // add the programName to the list
                }

                // gets program_master lists to prepare for program auditing
                const [masterPrograms] = await connection.query(`
                    SELECT id, program_name, flag
                    FROM program_master
                    `);

                console.log("Programs sent by agent:", programNames);
                console.log("Programs in program_master:", masterPrograms);

                // begin program auditing


                // deletes the old programs, since we will insert with new agent data
                // since agent sends full current programs datas
                // we use the new agent input to compare with program_master.
                await connection.query(`
                    DELETE FROM Programs
                    WHERE computer_id = ?
                `, [computerId]);
                // for each input program name 
                for (const programName of programNames) {
                    let matchedProgram = null; // keeps the whole row object
                    let programId; // for referencing the program_id from program_master

                    // for each masterProgram row object
                    for (const masterProgram of masterPrograms) {
                        if (masterProgram.program_name === programName) {
                            matchedProgram = masterProgram;
                            break;
                        } // if matched with masterPrograms, then break
                        // and save it in matchedProgram
                    }

                    if (matchedProgram) {
                        programId = matchedProgram.id; // gets the id for Inserting into Programs table(referencing program_master)
                        console.log(`${programName} found in program_master with flag ${matchedProgram.flag}`)
                    }

                    // if program does not exist in the program_master table
                    else {
                        // insert unknown program into program_master with flag 3.
                        const [insertUnknownResult] = await connection.query(`
                            INSERT INTO program_master
                            (program_name, flag, is_expired)
                            VALUES (?, 3, false)
                            `, [programName]);

                        programId = insertUnknownResult.insertId; // gets the newly inserted program id for Inserting into Programs table(referencing program_master)
                        
                        console.log(`${programName} inserted into program_master with flag 3`);
                    }

                    await connection.query(`
                        INSERT INTO Programs
                        (computer_id, program_id)
                        VALUES (?, ?)
                        `, [computerId, programId]);
                }
            }

            // Whenever the Agent sends data we will always update the last_online
            await connection.query(`
                UPDATE Computers
                SET last_online = CURRENT_TIMESTAMP
                WHERE id = ?
                `, [computerId]);

            await connection.commit(); // need to commit before release/ (or Rollback if an error occurs)
            
            return res.status(200).json({
                message: "Existing computer updated successfully",
                computer_id: computerId,
                serial_no: existingComputer.serial_no
            });
        }

    }
     catch(error) { // if query fails

        if (connection) { // Only try to roll back if a connection was successfully obtained.
            await connection.rollback(); // undoes the earlier successful inserts from this transaction, so the database is not left with incomplete data.
        }

        /*
        Get connection
        → begin transaction
        → run queries
        → all successful: commit
        → any failure: rollback
        */

       return res.status(500).json({
            message: "Failed to process computer data",
            error: error.message
        });
    } finally { // finally always run
        if (connection) {
            connection.release(); // makes the waiter free

            // db.getConnection() borrows one connection from the database pool.
            // After enough requests, the pool may run out of available connections and your API can appear to freeze. So we must release it.
        }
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
