import { createReadStream } from "node:fs";
import { createInterface} from "node:readline"
import { LOG_FILE, LOG_INTERVAL, DB_NAME } from "./constants.js";
import { createDb } from "./db.js";

const db = createDb(DB_NAME);
const fileStream = createReadStream(LOG_FILE);
const rl = createInterface({
    input: fileStream,
    crlfDelay: Infinity
});

console.log(`Lendo ${LOG_FILE} e inserindo registros no banco de dados...`);

let count = 0;

for await (const line of rl) {
    if (!line.trim()) continue; // Ignora linhas em branco

    let record
    try {
        record = JSON.parse(line);
    } catch (_) {
        continue; // Ignora linhas que não são JSON válido
    }

    db.prepare(
        `INSERT INTO access_logs (
        ip, 
        username, 
        first_name, 
        last_name, 
        email, 
        location, 
        job_area, 
        company, 
        job_title,
        id
        ) VALUES (
        ?, 
        ?, 
        ?, 
        ?, 
        ?, 
        ?, 
        ?, 
        ?, 
        ?, 
        ?
        )`
    ).run(
        record.ip,
        record.username,
        record.first_name,
        record.last_name,
        record.email,
        record.location,
        record.job_area,
        record.company,
        record.job_title,
        record.id
    );
    count++;

    if (count % LOG_INTERVAL === 0) {
        console.log(`${count} registros inseridos...`);
    }
}

console.log(`Inserção concluída. Total de registros inseridos: ${count}`);
db.close();
