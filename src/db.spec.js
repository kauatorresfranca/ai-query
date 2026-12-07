import { describe, it } from "node:test"
import { equal } from "node:assert"
import { createDb } from "./db.js"
import { generateUser, generateLogEntry } from "./mocks.js";


describe("testes para camada de bando de dados", () => {
    const db = createDb()
    it("deve inserir um registro no banco de dados", () => {
        const user = generateUser()
        const record = generateLogEntry(user)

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
    const all = db.prepare("SELECT COUNT(*)  FROM access_logs").all()
    equal(all[0]["COUNT(*)"], 1, "deve ter 1 registro no banco de dados")
    })
})