const db = require("./config/db");

const programs = [
    "Google Chrome",
    "Microsoft Office",
    "Visual Studio Code",
    "7-Zip"
];

async function importPrograms() {
    let connection;

    try {
        connection = await db.getConnection();

        await connection.beginTransaction();

        for (const programName of programs) {
            await connection.query(`
                INSERT INTO program_master
                (program_name, flag, is_expired)
                VALUES (?, ?, ?)
            `, [
                programName,
                1,
                false
            ]);
        }

        await connection.commit();

        console.log("Import completed successfully.");
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }

        console.error(error);
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

importPrograms();