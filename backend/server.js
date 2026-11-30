
require("dotenv").config();

const express = require("express");
const path = require("path");

const {
    conectarBanco
} = require("./config/database");

const rotasServicos =
    require("./routes/servicos");

const rotasContato =
    require("./routes/contato");


const app = express();

const PORTA = process.env.PORT || 3000;


// Permite receber dados JSON
app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));


// Arquivos públicos do front-end
app.use(express.static(
    path.join(__dirname, "..", "frontend")
));


// Rotas da API
app.use("/api/servicos", rotasServicos);

app.use("/api/contato", rotasContato);


// Verificar funcionamento da API
app.get("/api/status", (req, res) => {

    res.json({
        status: "online",
        aplicacao: "Magnata Barber API"
    });

});


// Iniciar servidor
async function iniciarServidor() {

    try {

        await conectarBanco();

        console.log(
            "Conexão com SQL Server estabelecida."
        );

        app.listen(PORTA, () => {

            console.log(
                `Magnata Barber disponível em http://localhost:${PORTA}`
            );

        });

    } catch (erro) {

        console.error(
            "Não foi possível conectar ao SQL Server."
        );

        console.error(
            "Confira o serviço do SQL Server e as configurações do arquivo .env."
        );

        console.error(erro.message);

        process.exit(1);

    }

}

iniciarServidor();
