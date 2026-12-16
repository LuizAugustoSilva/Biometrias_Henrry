const express = require('express');
const path = require('path');
const router = express.Router();

function base_url(ip) {
    return `http://${ip}/rep.html`;
}

function gerarCodigo() {
    const agora = new Date();
    const hh = String(agora.getHours()).padStart(2, '0');
    const mm = String(agora.getMinutes()).padStart(2, '0');
    const ss = String(agora.getSeconds()).padStart(2, '0');
    return `${hh}${mm}${ss}`;
}

async function fazer_login(ip, usuario, senha) {
    const parametros = new URLSearchParams({
        pgCode: '7',
        opType: '1',
        lblId: '0',
        lblLogin: usuario,
        lblPass: senha,
    });

    const urlCompleta = `${base_url(ip)}?${parametros.toString()}&${gerarCodigo()}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    try {
        const resposta = await fetch(urlCompleta, {
            method: 'GET',
            headers: {
                'User-Agent': 'Mozilla/5.0',
                'Referer': `http://${ip}/`,
            },
            signal: controller.signal,
        });

        const texto = await resposta.text();
        console.log('Login HTTP:', resposta.status);
        console.log('Resposta recebida:', Buffer.byteLength(texto, 'utf8'), 'bytes');

        const cookie = resposta.headers.get('set-cookie');

        return {
            ok: resposta.ok,
            status: resposta.status,
            texto,
            cookie,
        };
    } finally {
        clearTimeout(timeoutId);
    }
}

router.post('/pagina-biometria', async (req, res) => {
    const numero = String(req.body.biometria || '').trim();
    const usuario = String(req.body.user || '').trim();
    const senha = String(req.body.senha || '').trim();

    try {
        if (!numero || !usuario || !senha) {
            throw new Error('Preencha todos os campos!');
        }

        const baseLocal = `${req.protocol}://${req.get('host')}`;
        const itens = await fetch(`${baseLocal}/api/dados`).then(r => r.json());
        if (itens.erro) {
            throw new Error(itens.erro);
        }
        const bio = Array.isArray(itens) ? itens.find((i) => String(i.id) === numero) : null;

        if (!bio || !bio.ip) {
            throw new Error('Equipamento não encontrado para o ID informado');
        }

        const loginResult = await fazer_login(bio.ip, usuario, senha);
        if (!loginResult.ok) {
            throw new Error('Falha no login com o equipamento');
        }
        
        res.json({
            sucesso: true,
            mensagem: 'Login realizado com sucesso!',
            redirecionar: `/biometria/${encodeURIComponent(numero)}`
        });

    } catch (erro) {
        res.status(500).json({ erro: erro.message || 'Erro interno no servidor!' });
    }
});

router.get('/biometria/:id', (req, res) => {
    res.sendFile(path.join(__dirname, '..', '..', 'public', 'biometria', '[id]', 'index.html'));
});

router.post('/add-ponto', async (req, res) => {
    const nome = String(req.body.nome || '').trim();
    const ip = String(req.body.ip || '').trim();

    try {
        const baseLocal = `${req.protocol}://${req.get('host')}`;
        const itens = await fetch(`${baseLocal}/api/dados`).then(r => r.json());
        if (itens.erro) {
            throw new Error(itens.erro);
        }
        itens.push({
            "id": itens.at(-1).id + 1,
            "nome": nome,
            "ip": ip
        });
        const resposta = await fetch(`${baseLocal}/api/dados`, {
            method: 'post', 
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(itens)
        }).then(r => r.json());
        if (resposta.erro) {
            throw new Error(resposta.erro);
        }
        
        res.json({
            mensagem: resposta.mensagem
        });
        
    } catch(erro) {
        res.status(500).json({erro: erro.message});
    }
});

module.exports = router;