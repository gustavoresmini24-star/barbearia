
const express = require("express");

const router = express.Router();

const {
    sql,
    conectarBanco
} = require("../config/database");


// POST: RECEBER E SALVAR MENSAGEM

router.post("/", async (req, res) => {

    const {
        nome,
        email,
        telefone,
        mensagem
    } = req.body;


    if (
        !nome?.trim() ||
        !email?.trim() ||
        !telefone?.trim() ||
        !mensagem?.trim()
    ) {

        return res.status(400).json({
            mensagem: "Preencha todos os campos do formulário."
        });

    }


    if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {

        return res.status(400).json({
            mensagem: "Informe um e-mail válido."
        });

    }


    try {

        const banco = await conectarBanco();

        await banco.request()

            .input(
                "nome",
                sql.NVarChar(120),
                nome.trim()
            )

            .input(
                "email",
                sql.NVarChar(150),
                email.trim()
            )

            .input(
                "telefone",
                sql.NVarChar(25),
                telefone.trim()
            )

            .input(
                "mensagem",
                sql.NVarChar(1000),
                mensagem.trim()
            )

            .query(`

                INSERT INTO MensagensContato (

                    Nome,
                    Email,
                    Telefone,
                    Mensagem

                )

                VALUES (

                    @nome,
                    @email,
                    @telefone,
                    @mensagem

                )

            `);


        res.status(201).json({

            mensagem:
                "Mensagem enviada com sucesso! Em breve entraremos em contato."

        });


    } catch (erro) {

        console.error(
            "Erro ao salvar contato:",
            erro
        );

        res.status(500).json({

            mensagem:
                "Não foi possível enviar sua mensagem. Tente novamente."

        });

    }

});


module.exports = router;
