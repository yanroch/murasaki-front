// ─────────────────────────────────────────
//  CONFIGURAÇÃO
// ─────────────────────────────────────────

const API = 'http://localhost:5000';
let pratoSelecionado = null;

// ─────────────────────────────────────────
//  NAVEGAÇÃO ENTRE ABAS
// ─────────────────────────────────────────

function mostrarAba(nome) {
  // Esconde todas as abas
  document.querySelectorAll('.aba').forEach(a => a.classList.remove('ativa'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  // Mostra a aba escolhida
  document.getElementById('aba-' + nome).classList.add('ativa');

  // Marca o botão como ativo
  const botoes = document.querySelectorAll('.nav-btn');
  const nomes = ['cardapio', 'pedidos', 'admin'];
  botoes[nomes.indexOf(nome)].classList.add('active');

  // Carrega os dados da aba
  if (nome === 'cardapio') carregarPratos();
  if (nome === 'pedidos') carregarPedidos();
  if (nome === 'admin')   carregarAdmin();
}

// ─────────────────────────────────────────
//  CARDÁPIO
// ─────────────────────────────────────────

async function carregarPratos(categoria = '') {
  const lista = document.getElementById('lista-pratos');
  lista.innerHTML = '<p class="carregando">Carregando cardápio...</p>';

  try {
    const url = categoria ? `${API}/pratos?categoria=${categoria}` : `${API}/pratos`;
    const resposta = await fetch(url);
    const pratos = await resposta.json();

    if (pratos.length === 0) {
      lista.innerHTML = '<p class="vazio">Nenhum prato encontrado.</p>';
      return;
    }

    lista.innerHTML = pratos.map(prato => `
      <div class="card-prato ${prato.disponivel ? '' : 'indisponivel'}">
        <div class="card-corpo">
          <span class="card-categoria">${prato.categoria}</span>
          <h3 class="card-nome">${prato.nome}</h3>
          <p class="card-descricao">${prato.descricao || 'Sem descrição.'}</p>
        </div>
        <div class="card-rodape">
          <span class="card-preco">R$ ${prato.preco.toFixed(2)}</span>
          ${prato.disponivel
            ? `<button class="btn-pedir" onclick="abrirModal(${prato.id}, '${prato.nome}', '${prato.descricao || ''}', ${prato.preco})">Pedir</button>`
            : `<span class="tag-indisponivel">Indisponível</span>`
          }
        </div>
      </div>
    `).join('');

  } catch (erro) {
    lista.innerHTML = '<p class="vazio">Erro ao carregar o cardápio. Verifique se a API está rodando.</p>';
  }
}

function filtrarCategoria(categoria) {
  // Atualiza botão ativo
  document.querySelectorAll('.filtro-btn').forEach(b => b.classList.remove('ativo'));
  event.target.classList.add('ativo');

  carregarPratos(categoria);
}

// ─────────────────────────────────────────
//  MODAL DE PEDIDO
// ─────────────────────────────────────────

function abrirModal(id, nome, descricao, preco) {
  pratoSelecionado = id;

  document.getElementById('modal-titulo').textContent = nome;
  document.getElementById('modal-descricao').textContent = descricao || 'Sem descrição.';
  document.getElementById('modal-preco').textContent = `R$ ${preco.toFixed(2)}`;
  document.getElementById('quantidade').value = 1;
  document.getElementById('observacao').value = '';
  document.getElementById('msg-pedido').className = 'mensagem';
  document.getElementById('msg-pedido').textContent = '';

  document.getElementById('modal-pedido').classList.remove('oculto');
}

function fecharModal() {
  document.getElementById('modal-pedido').classList.add('oculto');
  pratoSelecionado = null;
}

// Fecha o modal ao clicar fora
document.getElementById('modal-pedido').addEventListener('click', function(e) {
  if (e.target === this) fecharModal();
});

// ─────────────────────────────────────────
//  FAZER PEDIDO
// ─────────────────────────────────────────

async function confirmarPedido() {
  const quantidade = parseInt(document.getElementById('quantidade').value);
  const observacao = document.getElementById('observacao').value;
  const msg = document.getElementById('msg-pedido');

  if (!quantidade || quantidade < 1) {
    mostrarMensagem(msg, 'erro', 'Informe uma quantidade válida.');
    return;
  }

  try {
    const resposta = await fetch(`${API}/pedidos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prato_id:   pratoSelecionado,
        quantidade: quantidade,
        observacao: observacao
      })
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      mostrarMensagem(msg, 'sucesso', `Pedido realizado com sucesso! 🎉`);
      setTimeout(() => fecharModal(), 1500);
    } else {
      mostrarMensagem(msg, 'erro', dados.erro || 'Erro ao realizar pedido.');
    }

  } catch (erro) {
    mostrarMensagem(msg, 'erro', 'Erro ao conectar com a API.');
  }
}

// ─────────────────────────────────────────
//  PEDIDOS
// ─────────────────────────────────────────

async function carregarPedidos() {
  const lista = document.getElementById('lista-pedidos');
  lista.innerHTML = '<p class="carregando">Carregando pedidos...</p>';

  try {
    const resposta = await fetch(`${API}/pedidos`);
    const pedidos = await resposta.json();

    if (pedidos.length === 0) {
      lista.innerHTML = '<p class="vazio">Nenhum pedido realizado ainda.</p>';
      return;
    }

    lista.innerHTML = pedidos.map(pedido => `
      <div class="card-pedido">
        <div class="pedido-info">
          <h4>${pedido.prato_nome}</h4>
          <p>${pedido.observacao ? '📝 ' + pedido.observacao : 'Sem observações'}</p>
          <p>🕐 ${pedido.criado_em}</p>
        </div>
        <div class="pedido-meta">
          <span>Qtd: ${pedido.quantidade}</span>
        </div>
      </div>
    `).join('');

  } catch (erro) {
    lista.innerHTML = '<p class="vazio">Erro ao carregar pedidos. Verifique se a API está rodando.</p>';
  }
}

// ─────────────────────────────────────────
//  ADMIN — CADASTRAR PRATO
// ─────────────────────────────────────────

async function cadastrarPrato() {
  const nome      = document.getElementById('nome').value.trim();
  const descricao = document.getElementById('descricao').value.trim();
  const preco     = parseFloat(document.getElementById('preco').value);
  const categoria = document.getElementById('categoria').value;
  const disponivel = document.getElementById('disponivel').checked;
  const msg       = document.getElementById('msg-cadastro');

  // Validações
  if (!nome) {
    mostrarMensagem(msg, 'erro', 'O nome do prato é obrigatório.');
    return;
  }
  if (!preco || preco <= 0) {
    mostrarMensagem(msg, 'erro', 'Informe um preço válido.');
    return;
  }
  if (!categoria) {
    mostrarMensagem(msg, 'erro', 'Selecione uma categoria.');
    return;
  }

  try {
    const resposta = await fetch(`${API}/pratos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, descricao, preco, categoria, disponivel })
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      mostrarMensagem(msg, 'sucesso', `Prato "${dados.nome}" cadastrado com sucesso! 🍱`);
      // Limpa o formulário
      document.getElementById('nome').value = '';
      document.getElementById('descricao').value = '';
      document.getElementById('preco').value = '';
      document.getElementById('categoria').value = '';
      document.getElementById('disponivel').checked = true;
      carregarAdmin();
    } else {
      mostrarMensagem(msg, 'erro', dados.erro || 'Erro ao cadastrar prato.');
    }

  } catch (erro) {
    mostrarMensagem(msg, 'erro', 'Erro ao conectar com a API.');
  }
}

// ─────────────────────────────────────────
//  ADMIN — GERENCIAR PRATOS
// ─────────────────────────────────────────

async function carregarAdmin() {
  const lista = document.getElementById('lista-admin');
  lista.innerHTML = '<p class="carregando">Carregando pratos...</p>';

  try {
    const resposta = await fetch(`${API}/pratos`);
    const pratos = await resposta.json();

    if (pratos.length === 0) {
      lista.innerHTML = '<p class="vazio">Nenhum prato cadastrado ainda.</p>';
      return;
    }

    lista.innerHTML = pratos.map(prato => `
      <div class="item-admin">
        <div class="item-admin-info">
          <strong>${prato.nome}</strong>
          <small>${prato.categoria} • R$ ${prato.preco.toFixed(2)} • ${prato.disponivel ? '✅ Disponível' : '❌ Indisponível'}</small>
        </div>
        <div class="item-admin-acoes">
          <button class="btn-toggle" onclick="toggleDisponibilidade(${prato.id}, ${prato.disponivel})">
            ${prato.disponivel ? 'Desativar' : 'Ativar'}
          </button>
          <button class="btn-deletar" onclick="deletarPrato(${prato.id}, '${prato.nome}')">
            Deletar
          </button>
        </div>
      </div>
    `).join('');

  } catch (erro) {
    lista.innerHTML = '<p class="vazio">Erro ao carregar pratos.</p>';
  }
}

async function toggleDisponibilidade(id, disponivelAtual) {
  try {
    const resposta = await fetch(`${API}/pratos/${id}/disponibilidade`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ disponivel: !disponivelAtual })
    });

    if (resposta.ok) carregarAdmin();

  } catch (erro) {
    alert('Erro ao atualizar disponibilidade.');
  }
}

async function deletarPrato(id, nome) {
  if (!confirm(`Tem certeza que deseja deletar "${nome}"?`)) return;

  try {
    const resposta = await fetch(`${API}/pratos/${id}`, {
      method: 'DELETE'
    });

    if (resposta.ok) {
      carregarAdmin();
      carregarPratos();
    }

  } catch (erro) {
    alert('Erro ao deletar prato.');
  }
}

// ─────────────────────────────────────────
//  UTILITÁRIOS
// ─────────────────────────────────────────

function mostrarMensagem(elemento, tipo, texto) {
  elemento.textContent = texto;
  elemento.className = `mensagem ${tipo}`;
}

// ─────────────────────────────────────────
//  INICIALIZAÇÃO
// ─────────────────────────────────────────

// Carrega o cardápio ao abrir a página
carregarPratos();