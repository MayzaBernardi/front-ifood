// Leitura e escrita da sessão do usuário no localStorage, em um lugar só.
const CHAVE_TOKEN = '@App:token';
const CHAVE_USUARIO = '@App:user';

export function getToken() {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(CHAVE_TOKEN);
}

export function getUsuario() {
    if (typeof window === 'undefined') return null;
    try {
        return JSON.parse(localStorage.getItem(CHAVE_USUARIO));
    } catch {
        return null;
    }
}

// `dados` é o objeto que o backend devolve no login: pessoa + perfis + id_restaurante + token.
export function salvarSessao(dados) {
    const { token, ...usuario } = dados;
    localStorage.setItem(CHAVE_TOKEN, token);
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuario));
}

export function atualizarUsuario(campos) {
    const usuario = getUsuario();
    if (!usuario) return;
    localStorage.setItem(CHAVE_USUARIO, JSON.stringify({ ...usuario, ...campos }));
}

export function encerrarSessao() {
    localStorage.removeItem(CHAVE_TOKEN);
    localStorage.removeItem(CHAVE_USUARIO);
}

export function estaLogado() {
    return Boolean(getToken() && getUsuario());
}

export function temPerfil(usuario, perfil) {
    return Array.isArray(usuario?.perfis) && usuario.perfis.includes(perfil);
}

// Tela inicial de acordo com o perfil.
export function rotaInicial(usuario) {
    return temPerfil(usuario, 'restaurante') ? '/homeRestaurante' : '/homeUsuario';
}
