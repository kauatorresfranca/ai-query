
import { createInterface } from "node:readline";
import { styleText } from "node:util";
import { generateSqlObject, generateTextAnswer } from "./ai.js";
import { createDb } from "./db.js";
import { DB_NAME } from "./constants.js";

const db = createDb(DB_NAME);

const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
});

function prompt(text) {
    return new Promise((resolve) => rl.question(text, resolve));
}

rl.on("close", () => {
    db.close();
    console.log(styleText("green", "\nSessão encerrada. Até logo!"));
    process.exit(0);
});

console.log("\nBem-vindo ao assistente de SQL! Digite sua pergunta ou 'exit' para sair.");

while (true) {
    const question = await prompt(styleText("blue", "\nDigite sua pergunta: "));

    if (question.trim().toLowerCase() === "exit") {
        rl.close();
        break;
    }

    if (!question.trim()) {
        continue;
    }

    try {
        const sqlObject = await generateSqlObject(question);
        const { sql, explanation } = sqlObject;

        console.log(styleText("green", "\nSQL gerada:"), sql);
        console.log(styleText("cyan", "\nExplicação:"), explanation);

        const confirm = await prompt(
            styleText(["bold", "yellow"], "\nDeseja executar a query? (s/n): ")
        );

        if (confirm.toLowerCase() === "s") {
            const result = db.prepare(sql).all().map(row => ({ ...row }));

            const answer = await generateTextAnswer({
                question,
                sql,
                rows: result
            });

            console.log(styleText("green", "\nResposta:"));
            console.log(answer);
        } else {
            console.log(styleText("yellow", "\nQuery não executada."));
        }

    } catch (error) {
        console.error(styleText("red", "\nErro ao processar pergunta:"), error.message);
    }
}
