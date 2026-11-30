
const express = require("express");

const router = express.Router();

const {
    sql,
    conectarBanco
} = require("../config/database");


// GET: LISTAR SERVIÇOS

router.get("/", async (req, res) => {

    try {

        const banco = await conectarBanco();

        const resultado = await banco.request().query(`

            SELECT
                Id AS id,
                Nome AS nome,
                Descricao AS descricao,
                Preco AS preco

            FROM Servicos

            WHERE Ativo = 1

            ORDER BY Id

        `);

        res.json(resultado.recordset);

    } catch (erro) {

        console.error(
            "Erro ao listar serviços:",
            erro
        );

        res.status(500).json({
            mensagem: "Não foi possível carregar os serviços."
        });

    }

});


// POST: CADASTRAR SERVIÇO

router.post("/", async (req, res) => {

    const {
        nome,
        descricao,
        preco
    } = req.body;

    const valor = Number(preco);

    if (
        !nome?.trim() ||
        !descricao?.trim() ||
        !Number.isFinite(valor) ||
        valor <= 0
    ) {

        return res.status(400).json({
            mensagem: "Informe nome, descrição e um preço válido."
        });

    }

    try {

        const banco = await conectarBanco();

        const resultado = await banco.request()

            .input(
                "nome",
                sql.NVarChar(100),
                nome.trim()
            )

            .input(
                "descricao",
                sql.NVarChar(500),
                descricao.trim()
            )

            .input(
                "preco",
                sql.Decimal(10, 2),
                valor
            )

            .query(`

                INSERT INTO Servicos (
                    Nome,
                    Descricao,
                    Preco
                )

                OUTPUT
                    INSERTED.Id AS id,
                    INSERTED.Nome AS nome,
                    INSERTED.Descricao AS descricao,
                    INSERTED.Preco AS preco

                VALUES (
                    @nome,
                    @descricao,
                    @preco
                )

            `);

        res.status(201).json({

            mensagem: "Serviço cadastrado com sucesso!",

            servico: resultado.recordset[0]

        });

    } catch (erro) {

        console.error(
            "Erro ao cadastrar serviço:",
            erro
        );

        res.status(500).json({
            mensagem: "Não foi possível cadastrar o serviço."
        });

    }

});


// PUT: ALTERAR SERVIÇO

router.put("/:id", async (req, res) => {

    const id = Number(req.params.id);

    const {
        nome,
        descricao,
        preco
    } = req.body;

    const valor = Number(preco);

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !nome?.trim() ||
        !descricao?.trim() ||
        !Number.isFinite(valor) ||
        valor <= 0
    ) {

        return res.status(400).json({
            mensagem: "Dados inválidos para atualização."
        });

    }

    try {

        const banco = await conectarBanco();

        const resultado = await banco.request()

            .input("id", sql.Int, id)

            .input(
                "nome",
                sql.NVarChar(100),
                nome.trim()
            )

            .input(
                "descricao",
                sql.NVarChar(500),
                descricao.trim()
            )

            .input(
                "preco",
                sql.Decimal(10, 2),
                valor
            )

            .query(`

                UPDATE Servicos

                SET
                    Nome = @nome,
                    Descricao = @descricao,
                    Preco = @preco

                OUTPUT
                    INSERTED.Id AS id,
                    INSERTED.Nome AS nome,
                    INSERTED.Descricao AS descricao,
                    INSERTED.Preco AS preco

                WHERE
                    Id = @id
                    AND Ativo = 1

            `);

        if (resultado.recordset.length === 0) {

            return res.status(404).json({
                mensagem: "Serviço não encontrado."
            });

        }

        res.json({

            mensagem: "Serviço atualizado com sucesso!",

            servico: resultado.recordset[0]

        });

    } catch (erro) {

        console.error(
            "Erro ao atualizar serviço:",
            erro
        );

        res.status(500).json({
            mensagem: "Não foi possível atualizar o serviço."
        });

    }

});


// DELETE: REMOVER SERVIÇO

router.delete("/:id", async (req, res) => {

    const id = Number(req.params.id);

    if (
        !Number.isInteger(id) ||
        id <= 0
    ) {

        return res.status(400).json({
            mensagem: "Identificador inválido."
        });

    }

    try {

        const banco = await conectarBanco();

        const resultado = await banco.request()

            .input("id", sql.Int, id)

            .query(`

                UPDATE Servicos

                SET Ativo = 0

                WHERE
                    Id = @id
                    AND Ativo = 1

            `);

        if (resultado.rowsAffected[0] === 0) {

            return res.status(404).json({
                mensagem: "Serviço não encontrado."
            });

        }

        res.json({
            mensagem: "Serviço removido do catálogo com sucesso!"
        });

    } catch (erro) {

        console.error(
            "Erro ao remover serviço:",
            erro
        );

        res.status(500).json({
            mensagem: "Não foi possível remover o serviço."
        });

    }

});


module.exports = router;
