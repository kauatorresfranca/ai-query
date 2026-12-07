// precisamos gerar um arquivo de access.log fake
import { createWriteStream, statSync } from "node:fs";
import { LOG_FILE, LOG_INTERVAL } from "./constants.js";
import { generateUser, generateLogEntry } from "./mocks.js";

const maxRecords = Number(process.argv[2] || Infinity); // quantidade de registros a serem gerados

if (
    (!Number.isInteger(maxRecords) && Number.isFinite(maxRecords))
    || Number.isNaN(maxRecords)
    || maxRecords <= 0
) {
    console.error("Uso: npm run seed -- <quantidade>");
    console.error("A quantidade deve ser um número inteiro positivo");
    process.exit(1);
}

const stream = createWriteStream(LOG_FILE);

// backpressure implementation
function writeRecord(line) {
    return new Promise((resolve) => {
        if (!stream.write(line)) {
            stream.once("drain", resolve);
        } else {
            resolve();
        }
    });
}

function formatSize(bytes) {
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(4)} GB`;
    if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
    return `${(bytes / 1024).toFixed(2)} KB`;
}

console.log(`Gerando logs de acesso falsos em ${LOG_FILE}... (Ctrl+C para parar)`);
console.log(`Máximo de registros a serem gerados: ${maxRecords.toLocaleString()}`);

const users = Array.from({ length: 5 }, generateUser);

let count = 0;

process.on("SIGINT", () => {
    stream.end(() => {
        const { size } = statSync(LOG_FILE);
        console.log(
            `Geração interrompida. Registros gerados: ${count.toLocaleString()} | Tamanho do arquivo: ${formatSize(size)}`
        );
        process.exit(0);
    });
});

let lastLog = Date.now();

while (count < maxRecords) {
    const user = faker.helpers.arrayElement(users);
    const record = generateLogEntry(user);

    await writeRecord(JSON.stringify(record) + "\n");
    count++;

    if (Date.now() - lastLog >= LOG_INTERVAL) {
        const { size } = statSync(LOG_FILE);
        console.log(
            `Registros gerados: ${count.toLocaleString()} | Tamanho do arquivo: ${formatSize(size)}`
        );
        lastLog = Date.now();
    }
}

stream.end(() => {
    const { size } = statSync(LOG_FILE);
    console.log(
        `Registros gerados: ${count.toLocaleString()} | Tamanho do arquivo: ${formatSize(size)}`
    );
    console.log("Arquivo de log de acesso falso gerado com sucesso!");
});