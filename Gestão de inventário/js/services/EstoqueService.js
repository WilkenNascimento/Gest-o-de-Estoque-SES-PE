// js/services/EstoqueService.js

import { StorageUtil } from '../utils/StorageUtil.js';

export class EstoqueService {
    constructor() {
        this.KEY_ESTOQUE = 'ses_estoque'; // Chave para salvar no navegador
    }

    /**
     * Retorna todos os itens salvos.
     * Se não tiver nada, retorna uma lista vazia.
     */
    listarTodos() {
        return StorageUtil.getItem(this.KEY_ESTOQUE) || [];
    }

    /**
     * Adiciona um novo item à lista
     */
    adicionar(item) {
        const estoque = this.listarTodos();
        estoque.push(item);
        StorageUtil.setItem(this.KEY_ESTOQUE, estoque);
    }

    /**
     * Remove um item pelo ID
     */
    remover(id) {
        let estoque = this.listarTodos();
        estoque = estoque.filter(item => item.id !== id);
        StorageUtil.setItem(this.KEY_ESTOQUE, estoque);
    }

    /**
     * Atualiza os dados de um item existente (ex: muda a quantidade)
     */
    atualizar(itemAtualizado) {
        let estoque = this.listarTodos();
        
        // Encontra a posição do item na lista pelo ID
        const index = estoque.findIndex(i => i.id === itemAtualizado.id);
        
        if (index !== -1) {
            estoque[index] = itemAtualizado; // Substitui o antigo pelo novo
            StorageUtil.setItem(this.KEY_ESTOQUE, estoque); // Salva
        }
    }
}
