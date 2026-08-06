const express = require("express");
const router = express.Router();

const computerController = require("../controllers/computer.controller");

/**
 * @swagger
 * /computers:
 *   get:
 *     summary: Get all computers
 *     description: |
 *       Returns all records from the Computers table.
 *
 *       This endpoint is intended for displaying the computer list on the user interface.
 *
 *       Child table data such as Programs, Rams, Storages, Batteries,
 *       Cpus, Gpus, Printers, network_adapters, and external_displays
 *       are not included.
 *     tags:
 *       - Computers
 *     responses:
 *       200:
 *         description: Successfully retrieved all computers. Returns an empty array if no computers exist.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                     example: 1
 *                   computer_name:
 *                     type: string
 *                     example: DEV006
 *                   dept:
 *                     type: string
 *                     nullable: true
 *                     example: Software Development
 *                   com_type:
 *                     type: string
 *                     nullable: true
 *                     example: Desktop
 *                   brand:
 *                     type: string
 *                     nullable: true
 *                     example: Dell
 *                   model:
 *                     type: string
 *                     nullable: true
 *                     example: Precision 3660
 *                   main_board:
 *                     type: string
 *                     nullable: true
 *                     example: Dell 0NNNCT
 *                   spec_remark:
 *                     type: string
 *                     nullable: true
 *                     example: Backend workstation
 *                   os:
 *                     type: string
 *                     nullable: true
 *                     example: Windows 11 Pro
 *                   os_type:
 *                     type: string
 *                     nullable: true
 *                     example: Retail
 *                   architecture:
 *                     type: string
 *                     nullable: true
 *                     example: 64-bit
 *                   os_remark:
 *                     type: string
 *                     nullable: true
 *                     example: Activated
 *                   office_software:
 *                     type: string
 *                     nullable: true
 *                     example: Microsoft 365 Apps for business
 *                   office_email:
 *                     type: string
 *                     nullable: true
 *                     example: dev006@company.com
 *                   sw_type:
 *                     type: string
 *                     nullable: true
 *                     example: Subscription
 *                   sw_remark:
 *                     type: string
 *                     nullable: true
 *                     example: Development software installed
 *                   location:
 *                     type: string
 *                     nullable: true
 *                     example: Development Room
 *                   asset:
 *                     type: string
 *                     nullable: true
 *                     example: ASSET-0006
 *                   serial_no:
 *                     type: string
 *                     example: DEVPC0006
 *                   purchase_date:
 *                     type: string
 *                     format: date
 *                     nullable: true
 *                     example: "2025-04-15"
 *                   warranty_date:
 *                     type: string
 *                     format: date
 *                     nullable: true
 *                     example: "2028-04-15"
 *                   status:
 *                     type: string
 *                     nullable: true
 *                     example: In Use
 *                   status_remark:
 *                     type: string
 *                     nullable: true
 *                     example: Assigned to backend developer
 *                   remark:
 *                     type: string
 *                     nullable: true
 *                     example: Docker installed
 *                   remark2:
 *                     type: string
 *                     nullable: true
 *                     example: High-performance workstation
 *                   updated_time:
 *                     type: string
 *                     format: date-time
 *                     nullable: true
 *                     example: "2026-07-31T09:30:00.000Z"
 *                   total_ram_slots:
 *                     type: integer
 *                     nullable: true
 *                     example: 4
 *                   product_name:
 *                     type: string
 *                     nullable: true
 *                     example: Precision 3660 Tower
 *                   last_online:
 *                     type: string
 *                     format: date-time
 *                     nullable: true
 *                     example: "2026-07-31T10:15:00.000Z"
 *             example:
 *               - id: 1
 *                 computer_name: DEV006
 *                 dept: Software Development
 *                 com_type: Desktop
 *                 brand: Dell
 *                 model: Precision 3660
 *                 main_board: Dell 0NNNCT
 *                 spec_remark: Backend workstation
 *                 os: Windows 11 Pro
 *                 os_type: Retail
 *                 architecture: 64-bit
 *                 os_remark: Activated
 *                 office_software: Microsoft 365 Apps for business
 *                 office_email: dev006@company.com
 *                 sw_type: Subscription
 *                 sw_remark: Development software installed
 *                 location: Development Room
 *                 asset: ASSET-0006
 *                 serial_no: DEVPC0006
 *                 purchase_date: "2025-04-15"
 *                 warranty_date: "2028-04-15"
 *                 status: In Use
 *                 status_remark: Assigned to backend developer
 *                 remark: Docker installed
 *                 remark2: High-performance workstation
 *                 updated_time: "2026-07-31T09:30:00.000Z"
 *                 total_ram_slots: 4
 *                 product_name: Precision 3660 Tower
 *                 last_online: "2026-07-31T10:15:00.000Z"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Failed to get computer list
 *                 error:
 *                   type: string
 *                   example: Database error message
 */
router.get("/computers", computerController.getAllComputers);

/**
 * @swagger
 * /computers:
 *   post:
 *     summary: Create or update computer inventory
 *     description: |
 *       Creates a new computer inventory when the provided serial_no does not
 *       already exist in the Computers table.
 *
 *       If the computer already exists, the endpoint updates only the tables
 *       included in the request.
 *
 *       Processing behavior:
 *       - Computers fields are updated without deleting the Computers row.
 *       - Programs are compared with program_master and may create audit
 *         violations Types 1, 2, 3, and 4.
 *       - RAM changes are detected by slot_num and size and may create
 *         violation Type 5.
 *       - Storage changes are detected by slot_num and capacity and may create
 *         violation Type 5.
 *       - Batteries, CPUs, GPUs, Printers, network adapters, and external
 *         displays use replace-all behavior when their tables are included.
 *       - RAM and Storage rows use snapshot history through is_active.
 *       - last_online is updated whenever inventory data is successfully sent.
 *       - updated_time, last_online, created_time, computer_id, program_id,
 *         id, and is_active are managed by the backend or database.
 *
 *       Heartbeat mode:
 *       - Send only serial_no without tables.
 *       - The endpoint updates only Computers.last_online.
 *
 *       New-computer requests must include the Computers table with one row.
 *       A child table may use rows: [] when the computer currently has no
 *       records for that table.
 *     tags:
 *       - Computers
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - serial_no
 *             properties:
 *               serial_no:
 *                 type: string
 *                 description: |
 *                   Unique serial number used to identify the computer.
 *                   This must match the serial_no field inside the Computers row
 *                   for a new computer.
 *                 example: DEVPC0006
 *               tables:
 *                 type: array
 *                 minItems: 1
 *                 description: |
 *                   Inventory tables sent by the Agent.
 *                   Omit this property for a heartbeat-only request.
 *                 items:
 *                   type: object
 *                   required:
 *                     - tableName
 *                     - rows
 *                   properties:
 *                     tableName:
 *                       type: string
 *                       enum:
 *                         - Computers
 *                         - Programs
 *                         - Rams
 *                         - Storages
 *                         - Batteries
 *                         - Cpus
 *                         - Gpus
 *                         - Printers
 *                         - network_adapters
 *                         - external_displays
 *                       example: Computers
 *                     rows:
 *                       type: array
 *                       description: |
 *                         Rows for the specified table.
 *                         Child tables may contain an empty rows array.
 *                       items:
 *                         type: object
 *                         required:
 *                           - fields
 *                         properties:
 *                           fields:
 *                             type: array
 *                             minItems: 1
 *                             items:
 *                               type: object
 *                               required:
 *                                 - name
 *                               properties:
 *                                 name:
 *                                   type: string
 *                                   description: Database column name.
 *                                   example: computer_name
 *                                 value:
 *                                   nullable: true
 *                                   description: Value for the specified field.
 *           examples:
 *             heartbeat:
 *               summary: Update only last_online
 *               value:
 *                 serial_no: DEVPC0006
 *
 *             fullInventory:
 *               summary: Create or update a complete computer inventory
 *               value:
 *                 serial_no: DEVPC0006
 *                 tables:
 *                   - tableName: Computers
 *                     rows:
 *                       - fields:
 *                           - name: computer_name
 *                             value: DEV006
 *                           - name: dept
 *                             value: Software Development
 *                           - name: com_type
 *                             value: Desktop
 *                           - name: brand
 *                             value: Dell
 *                           - name: model
 *                             value: Precision 3660
 *                           - name: main_board
 *                             value: Dell 0NNNCT
 *                           - name: spec_remark
 *                             value: Backend development workstation
 *                           - name: os
 *                             value: Windows 11 Pro
 *                           - name: os_type
 *                             value: Retail
 *                           - name: architecture
 *                             value: 64-bit
 *                           - name: os_remark
 *                             value: Windows activated
 *                           - name: office_software
 *                             value: Microsoft 365 Apps for business
 *                           - name: office_email
 *                             value: dev006@company.com
 *                           - name: sw_type
 *                             value: Subscription
 *                           - name: sw_remark
 *                             value: Development software installed
 *                           - name: location
 *                             value: Software Development Room
 *                           - name: asset
 *                             value: ASSET-0006
 *                           - name: serial_no
 *                             value: DEVPC0006
 *                           - name: purchase_date
 *                             value: "2025-04-15"
 *                           - name: warranty_date
 *                             value: "2028-04-15"
 *                           - name: status
 *                             value: In Use
 *                           - name: status_remark
 *                             value: Assigned to backend developer
 *                           - name: remark
 *                             value: Docker and Visual Studio Code installed
 *                           - name: remark2
 *                             value: High-performance workstation
 *                           - name: total_ram_slots
 *                             value: 4
 *                           - name: product_name
 *                             value: Precision 3660 Tower
 *
 *                   - tableName: Programs
 *                     rows:
 *                       - fields:
 *                           - name: program_name
 *                             value: Google Chrome
 *                       - fields:
 *                           - name: program_name
 *                             value: Visual Studio Code
 *                       - fields:
 *                           - name: program_name
 *                             value: Docker Desktop
 *                       - fields:
 *                           - name: program_name
 *                             value: Git
 *                       - fields:
 *                           - name: program_name
 *                             value: Microsoft 365 Apps for business - en-us
 *
 *                   - tableName: Rams
 *                     rows:
 *                       - fields:
 *                           - name: brand
 *                             value: Kingston
 *                           - name: part_number
 *                             value: KF556C40BB-16
 *                           - name: size
 *                             value: 16
 *                           - name: ram_unit
 *                             value: GB
 *                           - name: speed
 *                             value: 5600
 *                           - name: type
 *                             value: DDR5
 *                           - name: form_factor
 *                             value: DIMM
 *                           - name: slot_num
 *                             value: 1
 *                       - fields:
 *                           - name: brand
 *                             value: Kingston
 *                           - name: part_number
 *                             value: KF556C40BB-16
 *                           - name: size
 *                             value: 16
 *                           - name: ram_unit
 *                             value: GB
 *                           - name: speed
 *                             value: 5600
 *                           - name: type
 *                             value: DDR5
 *                           - name: form_factor
 *                             value: DIMM
 *                           - name: slot_num
 *                             value: 2
 *
 *                   - tableName: Storages
 *                     rows:
 *                       - fields:
 *                           - name: storage_name
 *                             value: Samsung SSD 990 PRO
 *                           - name: serial_no
 *                             value: SSD-DEV006-001
 *                           - name: storage_type
 *                             value: SSD
 *                           - name: capacity
 *                             value: 1000
 *                           - name: storage_unit
 *                             value: GB
 *                           - name: health_status
 *                             value: 99.95
 *                           - name: interface_type
 *                             value: NVMe
 *                           - name: mode
 *                             value: Fixed
 *                           - name: slot_num
 *                             value: 1
 *                       - fields:
 *                           - name: storage_name
 *                             value: Seagate Barracuda
 *                           - name: serial_no
 *                             value: HDD-DEV006-001
 *                           - name: storage_type
 *                             value: HDD
 *                           - name: capacity
 *                             value: 2000
 *                           - name: storage_unit
 *                             value: GB
 *                           - name: health_status
 *                             value: 98.50
 *                           - name: interface_type
 *                             value: SATA
 *                           - name: mode
 *                             value: Fixed
 *                           - name: slot_num
 *                             value: 2
 *
 *                   - tableName: Batteries
 *                     rows:
 *                       - fields:
 *                           - name: battery_name
 *                             value: Primary Battery
 *                           - name: design_capacity
 *                             value: 56000
 *                           - name: full_charge_capacity
 *                             value: 52000
 *                           - name: health_percent
 *                             value: 92.86
 *                           - name: status
 *                             value: Healthy
 *
 *                   - tableName: Cpus
 *                     rows:
 *                       - fields:
 *                           - name: cpu
 *                             value: Intel Core i7-14700
 *                           - name: brand
 *                             value: Intel
 *                           - name: cores
 *                             value: 20
 *                           - name: threads
 *                             value: 28
 *                           - name: base_speed
 *                             value: 2100
 *
 *                   - tableName: Gpus
 *                     rows:
 *                       - fields:
 *                           - name: vga
 *                             value: NVIDIA GeForce RTX 4070
 *                           - name: brand
 *                             value: NVIDIA
 *                           - name: gpu_type
 *                             value: Dedicated
 *                           - name: vram
 *                             value: 12.00
 *                           - name: shared_memory
 *                             value: 16.00
 *                           - name: total_memory
 *                             value: 28.00
 *
 *                   - tableName: network_adapters
 *                     rows:
 *                       - fields:
 *                           - name: name
 *                             value: Intel Ethernet Connection I219-LM
 *                           - name: mac_address
 *                             value: 00:AA:BB:CC:DD:66
 *                           - name: status
 *                             value: Up
 *                           - name: ipv4
 *                             value: 192.168.1.106
 *                       - fields:
 *                           - name: name
 *                             value: Intel Wi-Fi 6E AX211
 *                           - name: mac_address
 *                             value: 00:AA:BB:CC:DD:77
 *                           - name: status
 *                             value: Up
 *                           - name: ipv4
 *                             value: 192.168.1.107
 *
 *                   - tableName: Printers
 *                     rows:
 *                       - fields:
 *                           - name: printer_name
 *                             value: HP LaserJet Pro M404dn
 *                           - name: ip_port
 *                             value: 192.168.1.90
 *                           - name: departments
 *                             value: Software Development
 *                           - name: is_default
 *                             value: true
 *                       - fields:
 *                           - name: printer_name
 *                             value: Microsoft Print to PDF
 *                           - name: ip_port
 *                             value: PORTPROMPT
 *                           - name: departments
 *                             value: Software Development
 *                           - name: is_default
 *                             value: false
 *
 *                   - tableName: external_displays
 *                     rows:
 *                       - fields:
 *                           - name: display_name
 *                             value: Dell P2723QE
 *                           - name: display_type
 *                             value: External Monitor
 *                           - name: connection_type
 *                             value: DisplayPort
 *                       - fields:
 *                           - name: display_name
 *                             value: Dell U2723QE
 *                           - name: display_type
 *                             value: External Monitor
 *                           - name: connection_type
 *                             value: HDMI
 *
 *     responses:
 *       200:
 *         description: |
 *           Existing computer inventory updated successfully, or heartbeat
 *           successfully updated last_online.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               updated:
 *                 summary: Existing computer updated
 *                 value:
 *                   message: Computer updated successfully
 *               heartbeat:
 *                 summary: Heartbeat updated
 *                 value:
 *                   message: Computer last_online updated successfully
 *
 *       201:
 *         description: New computer inventory created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Computer created successfully
 *
 *       400:
 *         description: Invalid request body or invalid inventory structure.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               missingSerialNumber:
 *                 summary: Missing serial number
 *                 value:
 *                   message: serial_no is required
 *               emptyTables:
 *                 summary: Empty tables array
 *                 value:
 *                   message: tables must be a non-empty array
 *               missingTableName:
 *                 summary: Missing table name
 *                 value:
 *                   message: Each table must have a tableName
 *               invalidTable:
 *                 summary: Invalid table
 *                 value:
 *                   message: "Invalid table: InvalidTable"
 *               invalidRows:
 *                 summary: Rows is not an array
 *                 value:
 *                   message: Storages rows must be an array
 *               invalidFields:
 *                 summary: Fields is missing or empty
 *                 value:
 *                   message: Storages fields must be a non-empty array
 *               missingFieldName:
 *                 summary: Missing field name
 *                 value:
 *                   message: Storages field name is required
 *
 *       404:
 *         description: Computer was not found for a heartbeat request.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Computer not found
 *
 *       500:
 *         description: Unexpected server or database error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               required:
 *                 - message
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Failed to process computer data
 *                 error:
 *                   type: string
 *                   example: Database error message
 */
router.post("/computers", computerController.saveComputer);


/**
 * @swagger
 * /computers/{serialNo}:
 *   put:
 *     summary: Update editable computer information
 *     description: |
 *       Updates the editable fields of an existing computer.
 *
 *       The computer is identified by its unique serial number.
 *
 *       Only the following fields can be updated:
 *       - dept
 *       - spec_remark
 *       - status
 *       - status_remark
 *       - location
 *       - asset
 *       - purchase_date
 *       - warranty_date
 *       - remark
 *       - remark2
 *
 *       All other computer information such as computer_name, serial_no,
 *       model, brand, operating system, CPU, RAM, storage, and other
 *       hardware information cannot be updated through this endpoint.
 *     tags:
 *       - Computers
 *     parameters:
 *       - in: path
 *         name: serialNo
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique serial number of the computer.
 *         example: DEVPC0006
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               dept:
 *                 type: integer
 *                 nullable: true
 *                 example: 18
 *               spec_remark:
 *                 type: string
 *                 nullable: true
 *                 example: Development workstation
 *               status:
 *                 type: string
 *                 nullable: true
 *                 example: In Use
 *               status_remark:
 *                 type: string
 *                 nullable: true
 *                 example: Assigned to John Smith
 *               location:
 *                 type: string
 *                 nullable: true
 *                 example: IT Office
 *               asset:
 *                 type: string
 *                 nullable: true
 *                 example: ASSET-0006
 *               purchase_date:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 example: "2025-04-15"
 *               warranty_date:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 example: "2028-04-15"
 *               remark:
 *                 type: string
 *                 nullable: true
 *                 example: Updated during annual audit
 *               remark2:
 *                 type: string
 *                 nullable: true
 *                 example: Reserved for software team
 *           example:
 *             dept: 18
 *             spec_remark: Development workstation
 *             status: In Use
 *             status_remark: Assigned to John Smith
 *             location: IT Office
 *             asset: ASSET-0006
 *             purchase_date: "2025-04-15"
 *             warranty_date: "2028-04-15"
 *             remark: Updated during annual audit
 *             remark2: Reserved for software team
 *     responses:
 *       200:
 *         description: Computer updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Computer updated successfully
 *       400:
 *         description: Invalid request.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               missingSerialNo:
 *                 summary: Missing serial number
 *                 value:
 *                   message: serialNo is required
 *       404:
 *         description: Computer not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Computer not found
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Failed to update computer
 *                 error:
 *                   type: string
 *                   example: Database error message
 */
router.put("/computers/:serialNo", computerController.updateComputer);
// PUT /computers/TEST-COMPUTER-0001 will call updateComputer
// PUT = Because this endpoint updates an existing computer record.



// /**
//  * @swagger
//  * /computers/search:
//  *   get:
//  *     summary: Search computers by name
//  *     description: Returns computer names that partially match the keyword.
//  *     tags:
//  *       - Computers
//  *     parameters:
//  *       - in: query
//  *         name: keyword
//  *         required: true
//  *         schema:
//  *           type: string
//  *         example: Intern
//  *         description: Computer name keyword to search for.
//  *     responses:
//  *       200:
//  *         description: Successfully retrieved matching computers.
//  *       500:
//  *         description: Internal server error.
//  */
// router.get("/computers/search", computerController.searchComputers);
// get all computer names in frontend and then filter at front end
// put non path variable api before path variable api, to avoid ex:
// /computers/search could accidentally be treated as: /computers/:computerName
// where computerName = "search".





// /**
//  * @swagger
//  * /computers/insertOneProgram:
//  *   post:
//  *     summary: Insert one program for a computer
//  *     description: Inserts a program into the Programs table by using the computer name to find the related computer ID.
//  *     tags:
//  *       - Computers
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - computer_name
//  *               - program
//  *             properties:
//  *               computer_name:
//  *                 type: string
//  *                 example: DEV006
//  *               program:
//  *                 type: string
//  *                 example: Docker Desktop
//  *           example:
//  *             computer_name: DEV006
//  *             program: Docker Desktop
//  *     responses:
//  *       201:
//  *         description: Program inserted successfully.
//  *       400:
//  *         description: Missing or invalid computer_name or program.
//  *       404:
//  *         description: Computer not found.
//  *       500:
//  *         description: Internal server error.
//  */
// router.post("/computers/insertOneProgram", computerController.insertOneProgram);


// /**
//  * @swagger
//  * /computers/deleteProgramByComputerName:
//  *   delete:
//  *     summary: Delete one program from a computer
//  *     description: Deletes a specific program belonging to a specified computer.
//  *     tags:
//  *       - Computers
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - computer_name
//  *               - program
//  *             properties:
//  *               computer_name:
//  *                 type: string
//  *                 example: DEV006
//  *               program:
//  *                 type: string
//  *                 example: Docker Desktop
//  *           example:
//  *             computer_name: DEV006
//  *             program: Docker Desktop
//  *     responses:
//  *       200:
//  *         description: Program deleted successfully.
//  *       400:
//  *         description: Missing or invalid computer_name or program.
//  *       404:
//  *         description: No matching program found for this computer.
//  *       500:
//  *         description: Internal server error.
//  */
// router.delete("/computers/deleteProgramByComputerName", computerController.deleteProgramByComputerName);


// /**
//  * @swagger
//  * /computers/delete/{computerName}:
//  *   delete:
//  *     summary: Delete a computer and all related inventory data
//  *     description: Deletes a computer and all related child table data using ON DELETE CASCADE, including programs, network adapters, RAM, CPUs, batteries, storage drives, GPUs, printers, and external displays.
//  *     tags:
//  *       - Computers
//  *     parameters:
//  *       - in: path
//  *         name: computerName
//  *         required: true
//  *         schema:
//  *           type: string
//  *         example: DEV006
//  *         description: The computer name to delete.
//  *     responses:
//  *       200:
//  *         description: Computer deleted successfully.
//  *       400:
//  *         description: Missing or invalid computerName.
//  *       404:
//  *         description: Computer not found.
//  *       500:
//  *         description: Internal server error.
//  */
// router.delete("/computers/delete/:computerName", computerController.deleteComputer);

// /**
//  * @swagger
//  * /computers/{computerName}/details:
//  *   get:
//  *     summary: Get full inventory details by computer name
//  *     description: Returns the computer information and all related child table inventory data for the specified computer, including programs, network adapters, RAM, batteries, storage drives, external displays, GPUs, CPUs, and printers. Internal database id fields are excluded from the response.
//  *     tags:
//  *       - Computers
//  *     parameters:
//  *       - in: path
//  *         name: computerName
//  *         required: true
//  *         schema:
//  *           type: string
//  *         example: DEV006
//  *         description: The computer name.
//  *     responses:
//  *       200:
//  *         description: Successfully retrieved full computer inventory details.
//  *       400:
//  *         description: Missing or invalid computerName.
//  *       404:
//  *         description: Computer not found.
//  *       500:
//  *         description: Internal server error.
//  */
// router.get("/computers/:computerName/details", computerController.findComputerDetailsByComputerName);


// /**
//  * @swagger
//  * /computers/{computerName}:
//  *   get:
//  *     summary: Get computer details by computer name
//  *     description: Returns a single computer's information from the Computers table. Internal database id is excluded from the response.
//  *     tags:
//  *       - Computers
//  *     parameters:
//  *       - in: path
//  *         name: computerName
//  *         required: true
//  *         schema:
//  *           type: string
//  *         example: DEV006
//  *         description: The computer name.
//  *     responses:
//  *       200:
//  *         description: Successfully retrieved computer details.
//  *       400:
//  *         description: Missing or invalid computerName.
//  *       404:
//  *         description: Computer not found.
//  *       500:
//  *         description: Internal server error.
//  */
// router.get("/computers/:computerName", computerController.findByComputerName);
// // use path variable -> req.params



// /**
//  * @swagger
//  * /programs/{programName}/computers:
//  *   get:
//  *     summary: Get computers by program name
//  *     description: Returns a list of computer names that have the specified program installed, ordered alphabetically by computer name.
//  *     tags:
//  *       - Computers
//  *     parameters:
//  *       - in: path
//  *         name: programName
//  *         required: true
//  *         schema:
//  *           type: string
//  *         example: Google Chrome
//  *         description: The installed program name.
//  *     responses:
//  *       200:
//  *         description: Successfully retrieved computer names.
//  *       400:
//  *         description: Missing or invalid programName.
//  *       404:
//  *         description: No computers found for this program.
//  *       500:
//  *         description: Internal server error.
//  */
// router.get("/programs/:programName/computers", computerController.findComputersByProgramName);
/*

1. Path Variable → req.params

URL:

/computers/Intern-user

Route:

router.get("/computers/:computerName", ...)

Access value:

req.params.computerName

Result:

"Intern-user"

Very similar to Spring Boot:

@PathVariable


2. Query Parameter (?) → req.query

URL:

/computer?computerName=Intern-user

Access value:

req.query.computerName

Result:

"Intern-user"

Very similar to Spring Boot:

@RequestParam

1. get by compter_name ✅
2. input computer then show all program_name
*/
module.exports = router;