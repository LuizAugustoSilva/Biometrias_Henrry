
const dropdown = document.getElementById('biometria');
const listaPontos = document.getElementById('container-pontos');

// Sistema de Toast
function mostrarToast(mensagem, tipo = 'info', duracao = 4000) {
    const container = document.getElementById('toast-container');

    const toast = document.createElement('div');
    toast.className = `toast ${tipo}`;
    toast.textContent = mensagem;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removendo');

        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duracao);
}

// Carregar dropdown
async function carregar() {
    try {
        const resposta = await fetch('/api/dados');

        if (!resposta.ok) {
            throw new Error('Falha ao buscar dados');
        }

        const itens = await resposta.json();

        dropdown.innerHTML = '<option value="">Selecione...</option>';

        for (const item of itens) {
            const option = document.createElement('option');
            const ponto = document.createElement('li');
            option.value = item.id;
            option.textContent = item.nome;
            ponto.textContent = item.nome + " - " + item.ip;
            dropdown.appendChild(option);
            listaPontos.appendChild(ponto);
        }

    } catch (erro) {
        console.error('Erro ao carregar dados:', erro);

        dropdown.innerHTML = '<option value="">Erro ao carregar</option>';

        mostrarToast('Erro ao carregar equipamentos!', 'error');
    }
}

carregar();

// Alteração do dropdown
dropdown.addEventListener('change', (evento) => {
    const idSelecionado = evento.target.value;

    const textoSelecionado =
        evento.target.options[evento.target.selectedIndex]?.textContent;

    console.log('Selecionado:', {
        id: idSelecionado,
        nome: textoSelecionado
    });
});

// Função para capturar respostas do servidor


async function enviarFormulario(formulario) {
    const dadosFormulario = new FormData(formulario);

    const resposta = await fetch(formulario.action, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams(dadosFormulario)
    });

    const texto = await resposta.text();

    let dados;

    try {
        dados = JSON.parse(texto);
    } catch {
        console.error('Resposta do servidor:', texto);
        throw new Error('Resposta inválida do servidor.');
    }

    if (!resposta.ok) {
        throw new Error(
            dados.erro || 'Erro ao executar operação'
        );
    }

    return dados;
}


const formAcesso = document.getElementById('formAcesso');
const formAdicionar = document.getElementById('formAdicionar');


formAcesso.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    console.log('FORMULÁRIO DE ACESSO ACIONADO!');

    const dados = Object.fromEntries(
        new FormData(formAcesso).entries()
    );

    console.log('DADOS DO ACESSO:', dados);

    try {
        const resposta = await enviarFormulario(formAcesso);

        mostrarToast(
            resposta.mensagem || 'Login realizado com sucesso!',
            'success'
        );

        setTimeout(() => {
            window.location.href = resposta.redirecionar;
        }, 1000);

    } catch (erro) {
        mostrarToast(erro.message, 'error');
    }
});


formAdicionar.addEventListener('submit', async (evento) => {
    evento.preventDefault();

    try {
        const resposta = await enviarFormulario(formAdicionar);

        mostrarToast(
            resposta.mensagem || 'Ponto adicionado com sucesso!',
            'success'
        );

        formAdicionar.reset();

        // Atualiza o dropdown
        carregar();

    } catch (erro) {
        mostrarToast(erro.message, 'error');
    }
});

mostrarToast('Teste de notificação!', 'success');