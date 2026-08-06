const db = require("../config/db");

async function getAllComputers(req, res) {
    try {
        const [rows] = await db.query(`
            SELECT * FROM Computers
        `);
        
        res.status(200).json(rows);

    } catch (error) {

        res.status(500).json({
            message: "Failed to get computer list",
            error: error.message
        });
    }
}

async function updateComputer(req, res) {
    try {
        const serialNo = req.params.serialNo; // gets the path variable

        if (!serialNo || serialNo.trim() === "") {
            return res.status(400).json({
                message: "serialNo is required"
            });
        }

        const [computers] = await db.query(
            `
            SELECT id
            FROM Computers
            WHERE serial_no = ?
            `,
            [serialNo]
        );

        if (computers.length === 0) {
            return res.status(404).json({
                message: "Computer not found"
            });
        }

        // Frontend will send every computers field in the computerDialog formData.
        // but we will only update editable fields into the database.
        const {
            dept,
            spec_remark, 
            status,
            status_remark,
            location,
            asset,
            purchase_date,
            warranty_date,
            remark,
            remark2
        } = req.body; // object destructuring, to extract input from frontend
        // into variables


        const [result] = await db.query(
            `
            UPDATE Computers
            SET
                dept = ?,
                spec_remark = ?,
                status = ?,
                status_remark = ?,
                location = ?,
                asset = ?,
                purchase_date = ?,
                warranty_date = ?,
                remark = ?,
                remark2 = ?
            WHERE serial_no = ?
            `,
            [
                dept,
                spec_remark,
                status,
                status_remark,
                location,
                asset,
                purchase_date,
                warranty_date,
                remark,
                remark2,
                serialNo
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Computer not found"
            });
        }

        res.status(200).json({
            message: "Computer updated successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to update computer",
            error: error.message
        });
    }
}

// async function findByComputerName(req, res) {
//     try {

//         const computerName = req.params.computerName;

//         if (!computerName || computerName.trim() === "") {
//             return res.status(400).json({ // sends 400 response, and stops function execution
//                 // Status 400 (Bad Request) means: The client sent invalid input.
//                 message: "computerName is required"
//             });
//         }
        

//         const [rows] = await db.query(`
//             SELECT * FROM Computers WHERE 
//             computer_name = ?
//             `, [computerName]);
        

//         const row = rows[0];

//         // if no computer found
//         if (!row) {
//             return res.status(404).json({
//                 message: "Computer not found"
//             });
//         }

//         const {id, ...computer} = row;

//         /*
//         If no rows exist: rows = [], Then: rows[0], becomes: undefined
//         */

//         res.status(200).json(computer);

//     } catch (error) {
//         res.status(500).json({
//             message: "Failed to get computer",
//             error: error.message
//         });
//     }
// }

// find computer details and all related child table data
// async function findComputerDetailsByComputerName(req, res) {
//     try {
//         const computerName = req.params.computerName;


//         if (!computerName || computerName.trim() === "") {
//             return res.status(400).json({ // sends 400 response, and stops function execution
//                 // Status 400 (Bad Request) means: The client sent invalid input.
//                 message: "computerName is required"
//             });
//         }

//         const [computerRows] = await db.query(`
//             SELECT *
//             FROM Computers
//             WHERE computer_name = ?
//             `, [computerName]);
        
//         // if computer not found
//         if (computerRows.length === 0) {
//             return res.status(404).json({
//                 message: "Computer not found"
//             });
//         }

//         /*
//         query can return many rows(one row in this query):

//         computerRows = [
//             {
//                 id: 9,
//                 computer_name: "DEV006",
//                 brand: "ASUS",
//                 model: "TUF A15"
//             }
//         ]
//         */

//         // get json from the query rows
//         const computer = computerRows[0];

//         // object destructuring with rest syntax
//         const {id, ...computerData} = computer;

//         /*

//         suppose:

//         const computer = {
//             id: 5,
//             computer_name: "DEV006",
//             brand: "ASUS",
//             os: "Windows 11"
//         };

//         Take id out of computer.
//         Put everything else into computerData.
//         get:

//         id = 5

//         and:

//         computerData = {
//             computer_name: "DEV006",
//             brand: "ASUS",
//             os: "Windows 11"
//         }
//         */



//         // list all childTables
//         const childTables = [
//             "Programs",
//             "network_adapters",
//             "Rams",
//             "Batteries",
//             "Storages",
//             "external_displays",
//             "Gpus",
//             "Cpus",
//             "Printers"
//         ];

//         const results = {
//             computer: computerData
//         };

//         // For each child table, get all rows that belong to this computer, clean the rows, then store them in results.
//         for (const tableName of childTables) {
//             const [rows] = await db.query(`
//                 SELECT *
//                 FROM ${tableName}
//                 WHERE computer_id = ?
//                 `, [id]);
            
//             // The map method returns a brand new transformed array
//             results[tableName] = rows.map(row => {
//                 const {id, computer_id, ...cleanRow} = row;
//                 return cleanRow; // transforms each row into cleanRow without id and computer_id
//                 // for multiple map statements use return
//             });

//         }


//         res.status(200).json(results);
//     } catch (error) {
//         res.status(500).json({
//             message: "Failed to get computer details",
//             error: error.message
//         });
//     }
// }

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

        // if Agent only send serial_no to keep track of the Agent last_online(sent daily even if theres no updates)
        if (!tables) {
            const [updateResult] = await db.query(`
                UPDATE Computers
                SET last_online = CURRENT_TIMESTAMP
                WHERE serial_no = ?
                `, [serial_no]);

            // see if the row is updated(0 if no rows updated)
            if (updateResult.affectedRows === 0) {
                return res.status(404).json({
                    message: "Computer not found"
                });
            }

            return res.status(200).json({
                message: "Computer last_online updated successfully"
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

            // for each element find tableName = "Computers", so we know the input have Computers table, since Computers must be inserted first then insert the rest with computer_id.
            // serial_no is sent in the top-level but we need Computers table in the input, if inserting Computers table for the first time.
            const computersTable = tables.find(table => table.tableName === "Computers");
            // returns the first matching whole object(returns the whole element where tableName === Computers)

            // validate that the Computers table contains exactly one row(cuz we only insert one Computer per request)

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

            /*
            Returns whole element found: 

            {
                name: "serial_no",
                value: "DEVPC0006"
            }

            */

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
                (computer_name, serial_no, brand, updated_time, last_online)
                VALUES
                (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)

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
                    SELECT id, program_name, flag, is_expired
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

                // Added and begin program audit in first time insert
                // Begin type 1 audit

                // loop through masterProgram cuz its the TRUTH of what we want to check if agent contains all of these programs
                for (const masterProgram of masterPrograms) {

                    if (
                        masterProgram.flag !== 1 ||
                        masterProgram.is_expired === 1
                    ) {
                        continue;
                    }

                    if (!programNames.includes(masterProgram.program_name)) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "program_master",
                            masterProgram.id,
                            serial_no,
                            1
                        ]);
                    }
                }

                // begin type 2 auditing
                // loop through programName since we want to see if programName match with any program in the db.
                for (const programName of programNames) {

                    let matchedProgram = null;

                    for (const masterProgram of masterPrograms) {
                        if (masterProgram.program_name === programName) {
                            matchedProgram = masterProgram;
                            break;
                        }
                    }

                    if (!matchedProgram || matchedProgram.flag !== 2) {
                        continue;
                    }

                    const [permissionRows] = await connection.query(`
                        SELECT id
                        FROM computer_program_privilege
                        WHERE serial_no = ?
                        AND program_id = ?
                    `, [
                        serial_no,
                        matchedProgram.id
                    ]);

                    const hasPermission = permissionRows.length > 0;

                    if (!hasPermission) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "program_master",
                            matchedProgram.id,
                            serial_no,
                            2
                        ]);
                    }
                }

                // Add type 4 auditing
                // only check if sent Agent data matches any is_expired programs so loop through programNames
                for (const programName of programNames) {

                    let matchedProgram = null;

                    for (const masterProgram of masterPrograms) {
                        if (masterProgram.program_name === programName) {
                            matchedProgram = masterProgram;
                            break;
                        }
                    }

                    if (!matchedProgram || matchedProgram.is_expired !== 1) {
                        continue;
                    }

                    await connection.query(`
                        INSERT IGNORE INTO audit_reports
                        (
                            ref_table,
                            ref_id,
                            serial_no,
                            violation_type
                        )
                        VALUES (?, ?, ?, ?)
                    `, [
                        "program_master",
                        matchedProgram.id,
                        serial_no,
                        4
                    ]);
                }

            // Type 3 auditing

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

                        // if the program already exists in program_master with flag = 3
                        if (matchedProgram.flag === 3) {
                            await connection.query(`
                                INSERT IGNORE INTO audit_reports
                                (
                                    ref_table,
                                    ref_id,
                                    serial_no,
                                    violation_type
                                )
                                VALUES (?, ?, ?, ?)
                            `, [
                                "program_master",
                                programId,
                                serial_no,
                                3
                            ]);
                        }
                    }

                    // if that program not found in the program_master, then insert that
                    // program into program_master and gets the insertId to insert that id
                    // into the programs table.

                    // if the program is completely unknown and is newly inserted with flag = 3
                   else {
                        const [insertUnknownResult] = await connection.query(`
                            INSERT INTO program_master
                            (program_name, flag, is_expired)
                            VALUES (?, 3, false)
                        `, [programName]);

                        programId = insertUnknownResult.insertId;

                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "program_master",
                            programId,
                            serial_no,
                            3
                        ]);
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
                message: "Computer created successfully",
            });
                
        }

        // else if computer alr exist
        else {

            // step 1: update Computers table if sent by Agent

            const computerId = existingComputer.id;

            // Extracts Computers table from the Input(if have).
            const computersTable = tables.find(table => table.tableName === "Computers");

            // if we found Computers table in the json input(if fields changed)
            if (computersTable) {
                const computerFields = computersTable.rows[0].fields;
            
                // keeps the update parts
                const updateParts = [];
                const updateValues = [];

                for (const field of computerFields) {
                    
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

                    // set updated_time whenever theres update in the Computers table.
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

                // if theres no table at first and we send it during update it is ok,
                // if theres nothing to DELETE then it will delete nothing.(delete row if any then insert)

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

            // Start RAM hardware auditing
            const ramsTable = tables.find(
                table => table.tableName === "Rams"
            );

            // extracts the Rams fields and values if have Rams sent by Agent.
            if (ramsTable) {
                const agentRams = []; // agents Rams row data

                for (const row of ramsTable.rows) {
                    const ramData = {};

                    for (const field of row.fields) {
                        ramData[field.name] = field.value;
                    }

                    agentRams.push(ramData);
                }

                // Gets the Rams info from the database
                const [currentRams] = await connection.query(`
                    SELECT *
                    FROM Rams
                    WHERE computer_id = ?
                    AND is_active = 1
                    `, [computerId]);

                
                // Detects removed slots(looping through db rams) => if missing from agent => agent rams missing from db
                for (const currentRam of currentRams) {

                    // searches the whole agentRams array for matching slot_num
                    const agentRam = agentRams.find(
                        ram => ram.slot_num === currentRam.slot_num
                    );

                    // Slot was removed(slot_num not found)
                    // Ram in DB but not found in Agent
                    if (!agentRam) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "Rams",
                            currentRam.id,
                            serial_no,
                            5
                        ]);

                        continue;
                    }

                    // Found matching slot_num (Slot still exists, but size changed)
                    // Check the matched ram slot size(only checks MATCHED size anyways so only check here)
                    if (currentRam.size !== agentRam.size) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "Rams",
                            currentRam.id,
                            serial_no,
                            5
                        ]);
                    }
                    /*
                    This single loop detects:
                    1. Removed slot
                    2. Matching slot with changed size
                    3. Matching slot with unchanged size
                    */
                }

                //  Detects additional slots
                // Detects additional slots(looping through agent rams) => if missing from db => agents contains additional ram_slot
                for (const agentRam of agentRams) {

                    const currentRam = currentRams.find(
                        ram => ram.slot_num === agentRam.slot_num
                    );

                    /*
                    Insert the new RAM row first.
                    Get the new row’s insertId.
                    Insert audit type 5 using that new ID as ref_id.
                    */

                    // if additional slot(insert the new RAM row first)
                    if (!currentRam) {

                        const ramColumns = ["computer_id"];
                        const ramValues = [computerId];

                        for (const key in agentRam) {
                            ramColumns.push(key); // gets the objects field_name only(for in)
                            ramValues.push(agentRam[key]); // gets the field_value
                        }

                        let ramColumnsSql = "(";

                        for (let i = 0; i < ramColumns.length; i++) {
                            if (i === ramColumns.length - 1) {
                                ramColumnsSql += ramColumns[i] + ")";
                            }
                            else {
                                ramColumnsSql += ramColumns[i] + ", ";
                            }
                        }

                        let ramValuesPlaceholder = "(";

                        for (let i = 0; i < ramValues.length; i++) {
                            if (i === ramValues.length - 1) {
                                ramValuesPlaceholder += "?)";
                            }
                            else {
                                ramValuesPlaceholder += "?, ";
                            }
                        }


                        // insert temporary row to be used for ref_id in audit_reports
                        const [insertNewRamResult] = await connection.query(`
                            INSERT INTO Rams
                            ${ramColumnsSql}
                            VALUES
                            ${ramValuesPlaceholder}
                        `, ramValues);

                        const newRamId = insertNewRamResult.insertId;

                        // insert into audit_reports with newly inserted ram id   
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "Rams",
                            newRamId,
                            serial_no,
                            5
                        ]);

                    }
                }

                // Deactivates previous RAM rows
                await connection.query(`
                    UPDATE Rams
                    SET is_active = 0
                    WHERE computer_id = ?
                    AND is_active = 1
                `, [computerId]);

                // Insert all current Agent RAM rows as fresh active rows(with is _active = 1)
                for (const agentRam of agentRams) {

                    const ramColumns = ["computer_id"];
                    const ramValues = [computerId];

                    for (const key in agentRam) {
                        ramColumns.push(key);
                        ramValues.push(agentRam[key]);
                    }

                    // set new rows as is_active = 1
                    ramColumns.push("is_active");
                    ramValues.push(1);

                    let ramColumnsSql = "(";

                    for (let i = 0; i < ramColumns.length; i++) {
                        if (i === ramColumns.length - 1) {
                            ramColumnsSql += ramColumns[i] + ")";
                        } else {
                            ramColumnsSql += ramColumns[i] + ", ";
                        }
                    }

                    let ramValuesPlaceholder = "(";

                    for (let i = 0; i < ramValues.length; i++) {
                        if (i === ramValues.length - 1) {
                            ramValuesPlaceholder += "?)";
                        } else {
                            ramValuesPlaceholder += "?, ";
                        }
                    }

                    await connection.query(`
                        INSERT INTO Rams
                        ${ramColumnsSql}
                        VALUES
                        ${ramValuesPlaceholder}
                    `, ramValues);
                }


            }

            // Start Storage hardware auditing
            const storagesTable = tables.find(
                table => table.tableName === "Storages"
            );

            // Extracts the Storages fields and values if Storages was sent by the Agent.
            if (storagesTable) {
                const agentStorages = []; // Agent storage row data.

                for (const row of storagesTable.rows) {
                    const storageData = {};

                    for (const field of row.fields) {
                        storageData[field.name] = field.value;
                    }

                    agentStorages.push(storageData);
                }

                // Gets the current active storage information from the database.
                const [currentStorages] = await connection.query(`
                    SELECT *
                    FROM Storages
                    WHERE computer_id = ?
                    AND is_active = 1
                `, [computerId]);

                // Detects removed storage slots and changed capacity.
                for (const currentStorage of currentStorages) {

                    // Searches the whole agentStorages array for matching slot_num.
                    const agentStorage = agentStorages.find(
                        storage => storage.slot_num === currentStorage.slot_num
                    );

                    // Storage exists in the database but is missing from the Agent.
                    if (!agentStorage) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "Storages",
                            currentStorage.id,
                            serial_no,
                            5
                        ]);

                        continue;
                    }

                    // Matching slot still exists, but capacity changed.
                    if (currentStorage.capacity !== agentStorage.capacity) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "Storages",
                            currentStorage.id,
                            serial_no,
                            5
                        ]);
                    }

                    /*
                    This loop detects:
                    1. Removed storage slot.
                    2. Matching slot with changed capacity.
                    3. Matching slot with unchanged capacity.
                    */
                }

                // Detects additional storage slots.
                for (const agentStorage of agentStorages) {

                    const currentStorage = currentStorages.find(
                        storage => storage.slot_num === agentStorage.slot_num
                    );

                    /*
                    Insert the new Storage row first.
                    Get the new row's insertId.
                    Insert audit Type 5 using that new ID as ref_id.
                    */

                    // Additional storage slot.
                    if (!currentStorage) {

                        const storageColumns = ["computer_id"];
                        const storageValues = [computerId];

                        for (const key in agentStorage) {
                            storageColumns.push(key);
                            storageValues.push(agentStorage[key]);
                        }

                        let storageColumnsSql = "(";

                        for (let i = 0; i < storageColumns.length; i++) {
                            if (i === storageColumns.length - 1) {
                                storageColumnsSql += storageColumns[i] + ")";
                            } else {
                                storageColumnsSql += storageColumns[i] + ", ";
                            }
                        }

                        let storageValuesPlaceholder = "(";

                        for (let i = 0; i < storageValues.length; i++) {
                            if (i === storageValues.length - 1) {
                                storageValuesPlaceholder += "?)";
                            } else {
                                storageValuesPlaceholder += "?, ";
                            }
                        }

                        const [insertNewStorageResult] = await connection.query(`
                            INSERT INTO Storages
                            ${storageColumnsSql}
                            VALUES
                            ${storageValuesPlaceholder}
                        `, storageValues);

                        const newStorageId = insertNewStorageResult.insertId;

                        // Insert audit report using the newly inserted Storage ID.
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "Storages",
                            newStorageId,
                            serial_no,
                            5
                        ]);
                    }
                }

                // Deactivates all previous active Storage rows.
                await connection.query(`
                    UPDATE Storages
                    SET is_active = 0
                    WHERE computer_id = ?
                    AND is_active = 1
                `, [computerId]);

                // Inserts all current Agent Storage rows as fresh active rows.
                for (const agentStorage of agentStorages) {

                    const storageColumns = ["computer_id"];
                    const storageValues = [computerId];

                    for (const key in agentStorage) {
                        storageColumns.push(key);
                        storageValues.push(agentStorage[key]);
                    }

                    storageColumns.push("is_active");
                    storageValues.push(1);

                    let storageColumnsSql = "(";

                    for (let i = 0; i < storageColumns.length; i++) {
                        if (i === storageColumns.length - 1) {
                            storageColumnsSql += storageColumns[i] + ")";
                        } else {
                            storageColumnsSql += storageColumns[i] + ", ";
                        }
                    }

                    let storageValuesPlaceholder = "(";

                    for (let i = 0; i < storageValues.length; i++) {
                        if (i === storageValues.length - 1) {
                            storageValuesPlaceholder += "?)";
                        } else {
                            storageValuesPlaceholder += "?, ";
                        }
                    }

                    await connection.query(`
                        INSERT INTO Storages
                        ${storageColumnsSql}
                        VALUES
                        ${storageValuesPlaceholder}
                    `, storageValues);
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

                    programNames.push(programNameField.value.trim()); // add the programName to the list
                }

                // gets program_master lists to prepare for program auditing
                const [masterPrograms] = await connection.query(`
                    SELECT id, program_name, flag, is_expired
                    FROM program_master
                    `);

                // Violation Type 3
                // Also Detects unknown programs already stored in program_master
                for (const programName of programNames) {

                    let matchedProgram = null;

                    for (const masterProgram of masterPrograms) {
                        if (masterProgram.program_name === programName) {
                            matchedProgram = masterProgram;
                            break;
                        }
                    }

                    if (matchedProgram && matchedProgram.flag === 3) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                        `, [
                            "program_master",
                            matchedProgram.id,
                            serial_no,
                            3
                        ]);
                    }
                }

                // Detect missing required programs (Violation Type 1)

                const missingRequiredPrograms = []; // storing missing program_master object
                // so we can extract program_master.id


                // We're trying to find required programs that are missing, The source of truth for what is required is program_master, not the Agent input.
                // so we loop through masterProgram(and flag 1 and not expired only)
                for (const masterProgram of masterPrograms) {

                    // we are only checking violation type 1 so programs that have flag 1 and not expired
                    // if flag !== 1 or is_expired then skips (0 = false/falsy, 1 = true)
                    if (masterProgram.flag !== 1 || masterProgram.is_expired === 1) {
                        continue; // Skip everything except active required program
                    }

                    // if the programNames sent by Agent does not include flag 1 and not expired masterProgram 
                    if (!programNames.includes(masterProgram.program_name)) {
                        missingRequiredPrograms.push(masterProgram); // push that missing masterProgram to the array
                    } // so telling like we are missing this program_master's program
                }

            /*
                missingRequiredPrograms
                        ↓
                for each missing program
                        ↓
                INSERT INTO Audit_reports
            */

                for (const missingProgram of missingRequiredPrograms) {

                    /*
                    "Try to insert this row. If it violates certain constraints (like a UNIQUE KEY), don't throw an error—just skip inserting that row."
                    */
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            
                            )
                            VALUES (?, ?, ?, ?)
                            `, ["program_master", missingProgram.id, serial_no, 1]);
                } // serial_no from global const and insert violation type 1


                // Detect special programs installed without permission(Violation type 2)

                // for each program from Agents input
                for (const programName of programNames) {

                    let matchedProgram = null; // used to get the programs info

                    // Find the installed program in program_master
                    for (const masterProgram of masterPrograms) {
                        if (masterProgram.program_name === programName) {
                            matchedProgram = masterProgram;
                            break;
                        }
                    }

                    // Only check programs that require permission
                    // if no matchedProgram found or flag not 2 then skip
                    if (!matchedProgram || matchedProgram.flag !== 2) {
                        continue; // checks only MATCHED programs that is flag 2
                    }

                    // Check whether this computer has permission for this program
                    const [permissionRows] = await connection.query(`
                        SELECT id 
                        FROM computer_program_privilege
                        WHERE serial_no = ?
                        AND program_id = ?
                        `, [serial_no, matchedProgram.id]);

                        // match both serial_no AND program_id

                    const hasPermission = permissionRows.length > 0;
                    // just want to know if there is row found

                    // No permission means Violation Type 2(no rows found/!false)
                    if (!hasPermission) {
                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ?, ?)
                            `, ["program_master", matchedProgram.id, serial_no, 2]);
                    }

                }

                // Detect expired programs installed (Violation Type 4)

                for (const programName of programNames) {

                    let matchedProgram = null;

                    // Find the installed program in program_master
                    for (const masterProgram of masterPrograms) {
                        if (masterProgram.program_name === programName) {
                            matchedProgram = masterProgram;
                            break;
                        }
                    }

                    // Skip program that are not found and programs that are not expired
                    if (!matchedProgram || matchedProgram.is_expired !== 1) {
                        continue;
                    }

                    // We found matching programs(installed programs) that is EXPIRED, so we
                    // insert into audit_reports
                    await connection.query(`
                        INSERT IGNORE INTO audit_reports
                        (
                            ref_table,
                            ref_id,
                            serial_no,
                            violation_type
                        )
                        VALUES (?, ?, ?, ?)
                        `, ["program_master", matchedProgram.id, serial_no, 4]);

                }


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
                            matchedProgram = masterProgram; // let matchedProgram = whole masterProgram object.
                            break;
                        } // if matched with masterPrograms, then break
                        // and save it in matchedProgram
                    }

                    if (matchedProgram) {
                        programId = matchedProgram.id; // gets the id for Inserting into Programs table(referencing program_master)
                    }

                    // if program does not exist in the program_master table
                    // we insert it into the program_master with flag 3 and then insert into audit_reports
                    // and finally the programs table
                    else {
                        // insert unknown program into program_master with flag 3.
                        const [insertUnknownResult] = await connection.query(`
                            INSERT INTO program_master
                            (program_name, flag, is_expired)
                            VALUES (?, 3, false)
                            `, [programName]);

                        programId = insertUnknownResult.insertId; // gets the newly inserted program id for Inserting into Programs table(referencing program_master)
                        
                        // Unknown program installed = Violation type 3

                        await connection.query(`
                            INSERT IGNORE INTO audit_reports
                            (
                                ref_table,
                                ref_id,
                                serial_no,
                                violation_type
                            )
                            VALUES (?, ?, ? , ?)
                            `, ["program_master", programId, serial_no, 3]);
                    }

                    // finally insert the programs from agent to the Programs table.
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
            
            // status 200: Update succeeded and we return data
            return res.status(200).json({
                message: "Computer updated successfully"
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


// async function deleteComputer(req, res) {
//     try {
//         const computerName = req.params.computerName;
        
//         if (!computerName || computerName.trim() === "") {
//             return res.status(400).json({
//                 message: "computerName is required"
//             });
//         }

//         const [result] = await db.query(`
//             DELETE 
//             FROM Computers
//             WHERE computer_name = ?
//             `, [computerName]);
//         // Delete child tables rows before parent tables rows
//         // But here we have ON DELETE CASCADE for the child tables, so we can delete immediately.

//         /*
//         result is NOT an array of rows, it is an object like:
//         {
//             affectedRows: 1,
//             warningStatus: 0,
//             ...
//         }
//         */

//         if (result.affectedRows === 0) {
//             return res.status(404).json({
//                 message: "Computer not found"
//             });
//         }

//         res.status(200).json({
//             message: "Computer deleted successfully"
//         });
//     } catch(error) {
//         res.status(500).json({
//             message: "Failed to delete computer",
//             error: error.message
//         });
//     }
// }

// async function deleteProgramByComputerName(req, res) {
//     try {

//         const {
//             computer_name,
//             program
//         } = req.body;

//         // if there is no computer_name/program in the JSON field it will become undefined
//         if (!computer_name || computer_name.trim() === "") {
//             return res.status(400).json({
//                 message: "computer_name is required"
//             });
//         }

//         if (!program || program.trim() === "") {
//             return res.status(400).json({
//                 message: "program is required"
//             });
//         }

//         const [result] = await db.query(`
//             DELETE p FROM Programs p
//             JOIN Computers c ON c.id = p.computer_id
//             WHERE c.computer_name = ? AND p.program_name = ?
//             `, [computer_name, program]);

//         if (result.affectedRows === 0) {
//             return res.status(404).json({
//                 message: "No matching program found for this computer"
//             });
//         }

//         res.status(200).json({
//             message: "Program deleted successfully"
//         });
//     } catch(error) {
//         res.status(500).json({
//             message: "Failed to delete program",
//             error: error.message
//         });
//     }
// }

// async function insertOneProgram(req, res) {
//     try {

//         const {
//             computer_name,
//             program
//         } = req.body;

//         if (!computer_name || computer_name.trim() === "") {
//             return res.status(400).json({
//                 message: "computer_name is required"
//             });
//         }

//         if (!program || program.trim() === "") {
//             return res.status(400).json({
//                 message: "program is required"
//             });
//         }

//         const [rows] = await db.query(`
//             SELECT id FROM Computers
//             WHERE computer_name = ?
//             `, [computer_name]);

//         const row = rows[0]; // gets the first object in the row array
        
//         // if no first object = row = undefined = no computer found
//         if (!row) {

//             return res.status(404).json({
//                 message: "Computer not found"
//             });
//         }

//         const computer_id = row.id;


//         const [result] = await db.query(`
//             INSERT INTO Programs (computer_id,
//             program_name)
//             VALUES (?, ?)
//             `, [computer_id, program]);

//         res.status(201).json({
//             message: "Program inserted successfully"
//         });
//     } catch(error) {
//         res.status(500).json({
//             message: "Failed to insert program",
//             error: error.message
//         });
//     }
// }

// async function findComputersByProgramName(req, res) {
//     try {
//         const programName = req.params.programName;

//         if (!programName || programName.trim() === "") {
//             return res.status(400).json({
//                 message: "program is required"
//             });
//         }

//         const [computers] = await db.query(`
//             SELECT c.computer_name
//             FROM Computers c
//             JOIN Programs p
//                 ON p.computer_id = c.id
//             WHERE p.program_name = ?
//             ORDER BY c.computer_name ASC
//             `, [programName]);

//         if (computers.length === 0) {
//             return res.status(404).json({
//                 message: "No computers found for this program"
//             })
//         }

//         res.status(200).json(computers);
//     } catch(error) {
//         res.status(500).json({
//             message: "Failed to get computers by program name",
//             error: error.message
//         });
//     }
// }

module.exports = {
    getAllComputers,
    // findByComputerName,
    // findComputerDetailsByComputerName,
    // searchComputers,
    saveComputer,
    updateComputer
    // deleteComputer,
    // deleteProgramByComputerName,
    // insertOneProgram,
    // findComputersByProgramName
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
