// Pegue sua chave gratuita em: http://www.omdbapi.com/apikey.aspx
const CHAVE_API = "ff45ac79";
const URL_BASE = "https://www.omdbapi.com/";

// ===== CONEXÃO COM O HTML =====
const campoBusca = document.getElementById("campo-busca");
const listaResultados = document.getElementById("lista-resultados");
const mensagemStatus = document.getElementById("mensagem-status");

// >>> ADIÇÃO PARA PESQUISA POR ANO <<<
const campoAno = document.getElementById("campo-ano"); // novo campo de pesquisa por ano

// ===== VARIÁVEIS DE CONTROLE =====
let termoBusca = "";      // Texto digitado pelo usuário
let paginaAtual = 1;      // Página de resultados (a API retorna 10 por página)

// ===== FUNÇÃO DO BOTÃO "BUSCAR" =====
function buscarFilmes() {
  termoBusca = campoBusca.value.trim(); // remove espaços extras
  paginaAtual = 1;                      // sempre começa da página 1
  pesquisarFilmes();                    // chama a função que faz a requisição
}

// ===== FUNÇÃO DO BOTÃO "PRÓXIMA PÁGINA" =====
function proximaPagina() {
  paginaAtual++;
  pesquisarFilmes();
}

// ===== FUNÇÃO DO BOTÃO "ANTERIOR" =====
function paginaAnterior() {
  if (paginaAtual > 1) {
    paginaAtual--;
    pesquisarFilmes();
  }
}

// ===== FUNÇÃO PRINCIPAL DE PESQUISA =====
async function pesquisarFilmes() {
  // >>> AJUSTE PARA PERMITIR PESQUISA POR NOME OU POR ANO <<<
  const anoBusca = campoAno ? campoAno.value.trim() : "";

  // Se ambos estiverem vazios, avisa o usuário
  if (!termoBusca && !anoBusca) {
    mensagemStatus.textContent = "Digite o nome de um filme ou um ano de lançamento para pesquisar.";
    listaResultados.innerHTML = "";
    return;
  }

  // Mostra mensagem de carregando
  mensagemStatus.textContent = "🔄 Buscando filmes, aguarde...";
  listaResultados.innerHTML = "";

  try {
    // >>> MONTA A URL CONFORME OS CAMPOS PREENCHIDOS <<<
    let url = "";

    // Se o usuário digitou o nome (com ou sem ano)
    if (termoBusca) {
      const parametroAno = anoBusca ? `&y=${encodeURIComponent(anoBusca)}` : "";
      url = `${URL_BASE}?apikey=${CHAVE_API}&s=${encodeURIComponent(termoBusca)}${parametroAno}&page=${paginaAtual}`;
    } 
    // Caso contrário, pesquisa apenas pelo ano (busca filmes de um ano específico)
    else if (anoBusca) {
      // A API OMDb exige pelo menos um termo “s”, então usamos o ano como busca
      url = `${URL_BASE}?apikey=${CHAVE_API}&s=${encodeURIComponent(anoBusca)}&y=${encodeURIComponent(anoBusca)}&page=${paginaAtual}`;
    }

    alert(url); // apenas para debug (pode remover depois)

    // Faz a chamada na API
    const resposta = await fetch(url);
    const dados = await resposta.json();

    // Verifica se encontrou algo
    if (dados.Response === "False") {
      mensagemStatus.textContent = "Nenhum resultado encontrado.";
      listaResultados.innerHTML = "";
      return;
    }

    // Mostra os filmes na tela
    exibirFilmes(dados.Search);

    // Atualiza mensagem informando o critério usado
    if (termoBusca && anoBusca) {
      mensagemStatus.textContent = `Página ${paginaAtual} — mostrando resultados para "${termoBusca}" no ano ${anoBusca}`;
    } else if (termoBusca) {
      mensagemStatus.textContent = `Página ${paginaAtual} — mostrando resultados para "${termoBusca}"`;
    } else {
      mensagemStatus.textContent = `Página ${paginaAtual} — mostrando filmes do ano ${anoBusca}`;
    }

  } catch (erro) {
    console.error(erro);
    mensagemStatus.textContent = "❌ Erro ao buscar dados. Verifique sua conexão.";
  }
}

// ===== FUNÇÃO PARA MOSTRAR FILMES =====
function exibirFilmes(filmes) {
  listaResultados.innerHTML = ""; // limpa os resultados anteriores

  filmes.forEach(filme => {
    // Cria o container do card
    const div = document.createElement("div");
    div.classList.add("card");

    // Se não houver pôster, usa uma imagem padrão
    const poster = filme.Poster !== "N/A"
      ? filme.Poster
      : "https://via.placeholder.com/300x450?text=Sem+Poster";

    // Monta o HTML do card
    div.innerHTML = `
      <img src="${poster}" alt="Pôster do filme ${filme.Title}">
      <h3>${filme.Title}</h3>
      <p>Ano: ${filme.Year}</p>
    `;

    // Adiciona o card dentro da lista
    listaResultados.appendChild(div);
  });
}   