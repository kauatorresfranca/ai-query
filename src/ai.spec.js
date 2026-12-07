
import { equal } from "node:assert"
import { describe, it } from "node:test"

describe("testes para a integração com o modelo de linguagem", async () => {
    it("deve gerar uma SQL valida para uma pergunta simples", async (ctx) => {
        ctx.mock.module("ai", {
            exports: {
                generateText: async ({ system, prompt }) => {
                    // Simula a resposta do modelo de linguagem
                    return {
                        experimental_output: {
                            sql: "SELECT COUNT(*) AS access_count, DATE(timestamp) AS access_date FROM access_logs GROUP BY access_date;",
                            explanation: "Esta query conta o número de acessos por dia, agrupando os registros pela data."
                        }
                    };
                },
                Output: {
                    object: ({ schema }) => ({ schema })
                }
            }
        });

        const { generateSqlObject } = await import("./ai.js");

        const question = "quantos acessos tivmos por dia ?";
        const { sql, explanation } = await generateSqlObject(question);

        // verificar se a SQL gerada é uma string não vazia
        equal(typeof sql, 'string');
        equal(sql.trim().length > 0, true);

        // verificar se a SQL gerada é uma query SELECT
        equal(sql.trim().toUpperCase().startsWith("SELECT"), true);
    });
});
