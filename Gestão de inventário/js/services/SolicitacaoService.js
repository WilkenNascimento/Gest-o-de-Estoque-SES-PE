// js/services/SolicitacaoService.js

import { StorageUtil } from '../utils/StorageUtil.js';

export class SolicitacaoService {
    constructor() {
        this.KEY_SOLICITACOES = 'ses_solicitacoes';
    }

    /**
     * Registra uma nova movimentação
     */
    registrar(solicitacao) {
        const historico = this.listarTodas();
        historico.push(solicitacao);
        StorageUtil.setItem(this.KEY_SOLICITACOES, historico);
    }

    /**
     * Retorna todo o histórico
     */
    listarTodas() {
        return StorageUtil.getItem(this.KEY_SOLICITACOES) || [];
    }
}