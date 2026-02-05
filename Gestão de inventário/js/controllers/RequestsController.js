// js/controllers/RequestsController.js

import { AuthService } from '../services/AuthService.js';
import { EstoqueService } from '../services/EstoqueService.js';
import { SolicitacaoService } from '../services/SolicitacaoService.js';
import { Solicitacao } from '../models/Solicitacao.js';

const authService = new AuthService();
const estoqueService = new EstoqueService();
const solicitacaoService = new SolicitacaoService();

// 1. VERIFICAÇÃO DE LOGIN
const usuarioLogado = authService.getUsuarioLogado();
if (!usuarioLogado) {
    alert("Você precisa estar logado!");
    window.location.href = "index.html";
}

// 2. CONFIGURAÇÃO DO MENU E LOGOUT (Para funcionar igual ao Dashboard)
document.getElementById('btnLogout').addEventListener('click', () => {
    localStorage.removeItem('ses_usuario_logado');
    window.location.href = "index.html";
});

document.getElementById('menuSolicitacoes').addEventListener('click', () => window.location.href = 'requests.html');
document.getElementById('menuEstoque').addEventListener('click', () => window.location.href = 'dashboard.html');
document.getElementById('menuUsuarios').addEventListener('click', () => window.location.href = 'users.html');


// 3. PREENCHER O SELECT DE ITENS (Puxando do Estoque)
const selectItem = document.getElementById('item');

function carregarOpcoesDeItens() {
    const itens = estoqueService.listarTodos();
    
    // Limpa as opções atuais (exceto a primeira "Selecione...")
    selectItem.innerHTML = '<option value="" disabled selected>Selecione o item</option>';

    itens.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id; // O valor será o ID
        option.innerText = `${item.nome} (Série: ${item.serie})`; // O texto será Nome + Série
        selectItem.appendChild(option);
    });
}

// 4. SALVAR A MOVIMENTAÇÃO (COM BAIXA NO ESTOQUE)
const form = document.getElementById('movimentacaoForm');

form.addEventListener('submit', (e) => {
    e.preventDefault();

    const itemId = document.getElementById('item').value;
    const origem = document.getElementById('origem').value;
    const destino = document.getElementById('destino').value;
    const status = document.getElementById('status').value;
    const tecnico = document.getElementById('tecnico').value;
    const observacoes = document.getElementById('observacoes').value;

    if (!itemId) {
        alert("Por favor, selecione um item.");
        return;
    }

    // 1. Busca o item no estoque
    const itens = estoqueService.listarTodos();
    const itemSelecionado = itens.find(i => i.id === itemId);

    // 2. VERIFICAÇÃO DE ESTOQUE (Novo!)
    if (itemSelecionado.qtd <= 0) {
        alert(`Erro: O item "${itemSelecionado.nome}" está com estoque zerado!`);
        return; // Para tudo e não deixa salvar
    }

    // 3. CRIA A SOLICITAÇÃO
    const novaSolicitacao = new Solicitacao(
        itemId,
        itemSelecionado.nome,
        origem,
        destino,
        status,
        tecnico,
        observacoes,
        usuarioLogado.email
    );

    // 4. ATUALIZA O ESTOQUE (Novo!)
    // Diminui 1 da quantidade
    itemSelecionado.qtd = itemSelecionado.qtd - 1;
    estoqueService.atualizar(itemSelecionado);

    // 5. SALVA O HISTÓRICO
    solicitacaoService.registrar(novaSolicitacao);
    
    alert("Movimentação registrada e estoque atualizado!");
    form.reset(); 
    carregarTabelaHistorico();
    
    // Recarrega o select para atualizar as info (opcional, mas bom)
    carregarOpcoesDeItens(); 
});

// Inicializa o select ao carregar a página
document.addEventListener('DOMContentLoaded', carregarOpcoesDeItens);

// --- 5. CARREGAR TABELA DE HISTÓRICO ---
function carregarTabelaHistorico() {
    const historico = solicitacaoService.listarTodas();
    const tbody = document.getElementById('listaHistoricoBody');
    const msgSemHistorico = document.getElementById('msgSemHistorico');

    if (!tbody) return;

    tbody.innerHTML = ''; // Limpa

    // Ordena para mostrar o mais recente primeiro (reverse)
    const historicoRecente = [...historico].reverse();

    if (historicoRecente.length === 0) {
        msgSemHistorico.style.display = 'block';
        return;
    }

    msgSemHistorico.style.display = 'none';

    historicoRecente.forEach(solic => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid #eee';

        tr.innerHTML = `
            <td style="padding: 12px; font-size: 14px;">${solic.data}</td>
            <td style="padding: 12px;"><strong>${solic.nomeItem}</strong></td>
            <td style="padding: 12px; font-size: 14px;">
                ${solic.origem} <span class="material-icons" style="font-size: 12px; vertical-align: middle;">arrow_forward</span> ${solic.destino}
            </td>
            <td style="padding: 12px;">
                ${solic.tecnico}<br>
                <small style="color:#888;">Autorizado por: ${solic.usuarioResponsavel}</small>
            </td>
            <td style="padding: 12px;">
                <span style="padding: 4px 8px; border-radius: 4px; background: #e3f2fd; color: #1565c0; font-size: 12px;">
                    ${solic.status.toUpperCase()}
                </span>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Chama a função ao carregar a página
document.addEventListener('DOMContentLoaded', carregarTabelaHistorico);

// DICA: Precisamos atualizar a tabela logo após SALVAR um novo item.
// Procure a parte onde tem "form.addEventListener('submit'...)" lá em cima,
// e adicione "carregarTabelaHistorico();" logo depois do "form.reset();"