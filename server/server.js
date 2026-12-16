const express = require('express');
const path = require('path');
const fs = require('fs/promises');
const routeHome = require('./routes/home');

const app = express();
const PORT = process.env.PORT || 3000;
const caminhoDados = path.join(__dirname, '..', 'data', 'dados.json');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/', routeHome);

app.get('/api/dados', async (req, res) => {
    try {
        const conteudo = await fs.readFile(caminhoDados, 'utf-8');
        res.json(JSON.parse(conteudo));
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao ler dados.json' });
    }
});

app.post('/api/dados', async (req, res) => {
    try {
        const novosDados = req.body;
        await fs.writeFile(caminhoDados, JSON.stringify(novosDados, null, 4), 'utf-8');

        res.json({mensagem: 'Dados atualizados com sucesso!'});

    } catch (erro) {
        res.status(500).json({erro: 'Erro ao atualizar dados.json'});
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});