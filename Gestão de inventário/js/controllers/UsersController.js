// js/controllers/UsersController.js

import { AuthService } from '../services/AuthService.js';

const authService = new AuthService();

// 1. VERIFICAÇÃO DE LOGIN E MENU (Padrão)
const usuarioLogado = authService.getUsuarioLogado();

if (!usuarioLogado) {
    alert("Você precisa estar logado!");
    window.location.href = "index.html";
} else {
    // Preenche o cabeçalho
    document.getElementById('userNomeDisplay').innerText = usuarioLogado.nome;
    document.getElementById('userTipoDisplay').innerText = usuarioLogado.tipo;
}

// Logout
document.getElementById('btnLogout').addEventListener('click', () => {
    localStorage.removeItem('ses_usuario_logado');
    window.location.href = "index.html";
});

// Navegação Lateral
document.getElementById('menuSolicitacoes').addEventListener('click', () => window.location.href = 'requests.html');
document.getElementById('menuEstoque').addEventListener('click', () => window.location.href = 'dashboard.html');
document.getElementById('menuUsuarios').addEventListener('click', () => window.location.href = 'users.html');


// 2. CARREGAR TABELA DE USUÁRIOS
function carregarTabelaUsuarios() {
    const usuarios = authService.listarTodos();
    const tbody = document.getElementById('listaUsuariosBody');
    
    tbody.innerHTML = '';

    usuarios.forEach(user => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid #eee';

        // Define uma corzinha para o tipo de usuário (Admin fica azul, Solicitante fica cinza)
        const corTipo = user.tipo === 'admin' ? '#14308d' : '#666';
        const pesoFonte = user.tipo === 'admin' ? 'bold' : 'normal';

        tr.innerHTML = `
            <td style="padding: 12px;">${user.nome}</td>
            <td style="padding: 12px;">${user.email}</td>
            <td style="padding: 12px; color: ${corTipo}; font-weight: ${pesoFonte};">
                ${user.tipo.toUpperCase()}
            </td>
            <td style="padding: 12px;">${user.setor || '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

// Inicia
document.addEventListener('DOMContentLoaded', carregarTabelaUsuarios);