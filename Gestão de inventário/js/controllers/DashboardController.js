// js/controllers/DashboardController.js

import { AuthService } from '../services/AuthService.js';
import { EstoqueService } from '../services/EstoqueService.js';
import { SolicitacaoService } from '../services/SolicitacaoService.js'; // <--- ADICIONE ESTA LINHA
import { Item } from '../models/Item.js';

const authService = new AuthService();
const estoqueService = new EstoqueService();
const solicitacaoService = new SolicitacaoService(); // <--- E ESTA

// --- 1. VERIFICAÇÃO DE LOGIN ---
const usuarioLogado = authService.getUsuarioLogado();

if (!usuarioLogado) {
    alert("Você precisa estar logado!");
    window.location.href = "index.html";
} else {
    // Atualiza nome na barra superior
    const nomeDisplay = document.getElementById('userNomeDisplay');
    const tipoDisplay = document.getElementById('userTipoDisplay');
    
    if (nomeDisplay) nomeDisplay.innerText = usuarioLogado.nome;
    if (tipoDisplay) tipoDisplay.innerText = usuarioLogado.tipo;
}

// --- 2. LOGOUT ---
const btnLogout = document.getElementById('btnLogout');
if (btnLogout) {
    btnLogout.addEventListener('click', () => {
        localStorage.removeItem('ses_usuario_logado');
        window.location.href = "index.html";
    });
}

// --- 3. NAVEGAÇÃO DO MENU LATERAL ---
document.addEventListener('DOMContentLoaded', () => {
    // Menu
    const menuSolic = document.getElementById('menuSolicitacoes');
    const menuEstoque = document.getElementById('menuEstoque');
    const menuUsers = document.getElementById('menuUsuarios');

    if (menuSolic) menuSolic.addEventListener('click', () => window.location.href = 'requests.html');
    if (menuEstoque) menuEstoque.addEventListener('click', () => window.location.href = 'dashboard.html');
    if (menuUsers) menuUsers.addEventListener('click', () => window.location.href = 'users.html');

    // --- 4. CARREGAR TABELA DE ESTOQUE (Se existir na tela) ---
    carregarTabelaEstoque();
    atualizarCards();
    // --- NOVO: OUVINTE DA BUSCA ---
    // Toda vez que digitar algo (input), recarrega a tabela aplicando o filtro
    const inputBusca = document.getElementById('inputBusca');
    if(inputBusca) {
        inputBusca.addEventListener('input', carregarTabelaEstoque);
    }
});

// --- FUNÇÃO PRINCIPAL DA TABELA (COM FILTRO) ---
function carregarTabelaEstoque() {
    const tbody = document.getElementById('listaItensBody');
    if (!tbody) return; 

    // Simulação de dados se vazio
    if (estoqueService.listarTodos().length === 0) {
        estoqueService.adicionar(new Item("Notebook Dell", "Latitude 3420", "CN-12345", 10, "permanente"));
        estoqueService.adicionar(new Item("Cadeira Giratória", "Flexform", "N/A", 5, "permanente"));
        estoqueService.adicionar(new Item("Resma A4", "Chamex", "N/A", 50, "consumo"));
    }

    // 1. Pega todos os itens
    let listaItens = estoqueService.listarTodos();

    // 2. APLICA O FILTRO (A Mágica acontece aqui)
    const termo = document.getElementById('inputBusca') ? document.getElementById('inputBusca').value.toLowerCase() : '';
    
    if (termo) {
        listaItens = listaItens.filter(item => 
            item.nome.toLowerCase().includes(termo) || 
            item.modelo.toLowerCase().includes(termo) ||
            item.serie.toLowerCase().includes(termo)
        );
    }

    const msgSemItens = document.getElementById('msgSemItens');
    
    tbody.innerHTML = ''; 

    if (listaItens.length === 0) {
        // Se a busca não achou nada, mostra mensagem
        msgSemItens.style.display = 'block';
        msgSemItens.innerText = termo ? `Nenhum item encontrado para "${termo}"` : 'Nenhum item cadastrado.';
        return;
    }

    msgSemItens.style.display = 'none';

    // Desenha as linhas (igual antes)
    listaItens.forEach(item => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid #eee';
        
        tr.innerHTML = `
            <td style="padding: 12px;">${item.nome}</td>
            <td style="padding: 12px;">${item.modelo}</td>
            <td style="padding: 12px;">${item.serie}</td>
            <td style="padding: 12px;"><strong>${item.qtd}</strong></td>
            <td style="padding: 12px;">
                <button class="btn-editar" data-id="${item.id}" style="background: #0d6efd; color: white; border:none; padding: 5px 10px; border-radius:4px; cursor:pointer; margin-right: 5px;">
                    <span class="material-icons" style="font-size:16px; vertical-align:middle;">edit</span>
                </button>
                <button class="btn-excluir" data-id="${item.id}" style="background: #dc3545; color: white; border:none; padding: 5px 10px; border-radius:4px; cursor:pointer;">
                    <span class="material-icons" style="font-size:16px; vertical-align:middle;">delete</span>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Configura botões de Editar
    document.querySelectorAll('.btn-editar').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.currentTarget.getAttribute('data-id');
            const item = estoqueService.listarTodos().find(i => i.id === id);
            
            if (item) {
                // Preenche o formulário com os dados do item
                document.getElementById('itemId').value = item.id;
                document.getElementById('novoNome').value = item.nome;
                document.getElementById('novoModelo').value = item.modelo;
                document.getElementById('novoSerie').value = item.serie;
                document.getElementById('novoQtd').value = item.qtd;
                document.getElementById('novoTipo').value = item.tipo;

                // Muda o título do modal
                document.getElementById('modalTitulo').innerText = "Editar Item";
                
                abrirModal();
            }
        });
    });
}

// --- 5. LÓGICA DO MODAL "NOVO ITEM" ---

const modal = document.getElementById('modalNovoItem');
const btnNovoItem = document.getElementById('btnNovoItem');
const btnFechar = document.getElementById('btnFecharModal');
const btnCancelar = document.getElementById('btnCancelar');
const formNovoItem = document.getElementById('formNovoItem');

// Funções para Abrir e Fechar
function abrirModal() {
    if(modal) modal.style.display = 'flex';
}

function fecharModal() {
    if(modal) modal.style.display = 'none';
}

// Eventos de clique
if(btnNovoItem) btnNovoItem.addEventListener('click', () => {
    // 1. Limpa o formulário (tira o que estava escrito antes)
    formNovoItem.reset();
    
    // 2. Garante que o sistema saiba que é um NOVO item (sem ID)
    document.getElementById('itemId').value = ""; 
    
    // 3. Muda o título para "Adicionar" (caso estivesse "Editar" antes)
    document.getElementById('modalTitulo').innerText = "Adicionar Novo Item";
    
    // 4. Finalmente, abre a janela
    abrirModal();
});
if(btnFechar) btnFechar.addEventListener('click', fecharModal);
if(btnCancelar) btnCancelar.addEventListener('click', fecharModal);

// Fechar se clicar fora da janelinha (no fundo escuro)
window.addEventListener('click', (e) => {
    if (e.target === modal) {
        fecharModal();
    }
});

// --- 6. SALVAR (CRIAR OU EDITAR) ---
if(formNovoItem) {
    formNovoItem.addEventListener('submit', (e) => {
        e.preventDefault(); 

        // Pega os valores
        const id = document.getElementById('itemId').value; // O segredo está aqui
        const nome = document.getElementById('novoNome').value;
        const modelo = document.getElementById('novoModelo').value;
        const serie = document.getElementById('novoSerie').value;
        const qtd = parseInt(document.getElementById('novoQtd').value);
        const tipo = document.getElementById('novoTipo').value;

        if (id) {
            // --- MODO EDIÇÃO ---
            // Recupera o item original para manter a data de entrada
            const itemOriginal = estoqueService.listarTodos().find(i => i.id === id);
            
            const itemAtualizado = {
                id: id,
                nome: nome,
                modelo: modelo,
                serie: serie,
                qtd: qtd,
                tipo: tipo,
                dataEntrada: itemOriginal.dataEntrada // Mantém a data original
            };

            estoqueService.atualizar(itemAtualizado);
            alert("Item atualizado com sucesso!");

        } else {
            // --- MODO CRIAÇÃO ---
            const novoItem = new Item(nome, modelo, serie, qtd, tipo);
            estoqueService.adicionar(novoItem);
            alert("Item adicionado com sucesso!");
        }

        carregarTabelaEstoque();
        atualizarCards();
        fecharModal();
        
        // Limpa tudo
        formNovoItem.reset();
        document.getElementById('itemId').value = ""; // Importante limpar o ID oculto
        document.getElementById('modalTitulo').innerText = "Adicionar Novo Item"; // Reseta o título
    });
}

        // Cria o objeto
        const novoItem = new Item(nome, modelo, serie, qtd, tipo);

        // Salva
        estoqueService.adicionar(novoItem);

        // Atualiza a tabela na tela
        carregarTabelaEstoque();

        // Limpa e fecha
        formNovoItem.reset();
        fecharModal();
        alert("Item adicionado com sucesso!");
    ;

// --- FUNÇÃO PARA ATUALIZAR OS CARDS (RESUMOS) ---
function atualizarCards() {
    const totalItensEl = document.getElementById('totalItens');
    const totalSolicEl = document.getElementById('totalSolicitacoes');
    const meusPedidosEl = document.getElementById('meusPedidos');

    // Se não estiver no dashboard, sai
    if (!totalItensEl) return;

    // 1. Total de Itens
    const itens = estoqueService.listarTodos();
    const totalQtd = itens.reduce((acc, item) => acc + item.qtd, 0);
    totalItensEl.innerText = totalQtd;

    // 2. Total de Movimentações
    const solicitacoes = solicitacaoService.listarTodas();
    if(totalSolicEl) totalSolicEl.innerText = solicitacoes.length;

    // 3. Meus Pedidos
    if(meusPedidosEl && usuarioLogado) {
        const minhas = solicitacoes.filter(s => s.usuarioResponsavel === usuarioLogado.email);
        meusPedidosEl.innerText = minhas.length;
    }
}