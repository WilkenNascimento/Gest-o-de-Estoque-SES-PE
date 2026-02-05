// js/models/Solicitacao.js

export class Solicitacao {
    constructor(itemId, nomeItem, origem, destino, status, tecnico, observacoes, usuarioResponsavel) {
        this.id = Date.now().toString();
        this.itemId = itemId;
        this.nomeItem = nomeItem; // Guardamos o nome caso o item seja excluído depois
        this.origem = origem;
        this.destino = destino;
        this.status = status;
        this.tecnico = tecnico;
        this.observacoes = observacoes;
        this.usuarioResponsavel = usuarioResponsavel;
        this.data = new Date().toLocaleString('pt-BR');
    }
}