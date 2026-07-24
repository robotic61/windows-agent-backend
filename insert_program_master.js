require("dotenv").config();

const db = require("./config/db");

const programs = [
  "7-Zip 9.20 (x64 edition)",
  "Crystal Reports Basic Runtime for Visual Studio 2008",
  "Crystal Reports Basic Runtime for Visual Studio 2008 (x64)",
  "Crystal Reports for .NET Framework 2.0 (x64)",
  "Crystal Reports for .NET Framework 2.0 (x86)",
  "ESET Endpoint Security",
  "ESET Management Agent",
  "Foxit Reader",
  "Git",
  "GLPI Agent 1.17",
  "Google Chrome",
  "Image Resizer Powertoy Clone for Windows (64 bit)",
  "LINE",
  "Microsoft 365 Apps for business - en-us",
  "Microsoft Access database engine 2010 (English)",
  "Microsoft Edge",
  "Microsoft OneDrive",
  "Microsoft Update Health Tools",
  "Microsoft Visual C++ 2010 x86 Redistributable - 10.0.40219",
  "Microsoft Visual C++ 2012 Redistributable (x64) - 11.0.61030",
  "Microsoft Visual C++ 2012 Redistributable (x86) - 11.0.61030",
  "Microsoft Visual C++ 2013 Redistributable (x64) - 12.0.40660",
  "Microsoft Visual C++ 2013 Redistributable (x86) - 12.0.40660",
  "Microsoft Visual C++ 2015-2022 Redistributable (x64) - 14.44.35211",
  "Microsoft Visual C++ 2015-2022 Redistributable (x86) - 14.44.35211",
  "NVIDIA Graphics Driver 556.12",
  "Paint",
  "Remote Desktop Connection",
  "SAP GUI for Windows 7.50 (Patch 4)",
  "Snipping Tool",
  "TightVNC",
  "Update for x64-based Windows Systems (KB5001716)"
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

