# Restaurante Murasaki Front-end
Interface web do Restaurante Murasaki, que oferece sabores tradicionais do Japão. Desenvolvida com HTML, CSS e JavaScript puro, sem frameworks.
## Funcionalidades
- Visualizar o cardápio em cards por categoria
- Filtrar pratos por categoria (Sushi, Temaki, Sashimi, etc.)
- Fazer pedidos com quantidade e observações
- Visualizar todos os pedidos realizados
- Cadastrar, ativar/desativar e deletar pratos (área admin)
## Como usar
### Pré-requisitos
- A API (murasaki-api) deve estar rodando em http://localhost:5000
- Nenhuma dependência adicional necessária
### Passo a passo
**1. Clone o repositório:**
**2. Abra o arquivo no navegador:**
Basta abrir o arquivo index.html diretamente no navegador — clique duas vezes nele. Não é necessário instalar nada ou rodar um servidor local.
## Estrutura do Projeto
murasaki-front/, index.html, style.css, app.js
## 🖥️ Telas da Aplicação
### Cardápio
- Exibe todos os pratos em cards
- Filtros por categoria
- Botão de pedido em cada card disponível
### Pedidos
- Lista todos os pedidos realizados
- Mostra nome do prato, quantidade, observação e horário
### Admin
- Formulário para cadastrar novos pratos
- Lista com opção de ativar/desativar e deletar pratos
## Tecnologias Utilizadas
- HTML5
- CSS3
- JavaScript (Fetch API)
## ⚠️ Observação
O front-end consome a API REST do projeto murasaki-api. Certifique-se de que a API está rodando antes de abrir o index.html.