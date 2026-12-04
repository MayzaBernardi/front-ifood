"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { getUsuario, estaLogado, temPerfil, rotaInicial } from "@/utils/sessao";

// Regras de acesso por rota (pelo primeiro segmento da URL).
//  - "publica": qualquer pessoa
//  - "logado": precisa de login
//  - "restaurante": precisa de login e do perfil restaurante
const REGRAS = {
    "": "publica",
    criarConta: "publica",
    criarEntregador: "publica",
    sobreEmpresa: "publica",
    homeUsuario: "publica",
    restaurante: "publica",
    carrinhoCompras: "publica",

    restaurantesCategoria: "logado",
    checkoutPedido: "logado",
    visualizarPedidos: "logado",
    gerenciarContaUsuario: "logado",
    criarRestaurante: "logado",

    homeRestaurante: "restaurante",
    gestorDePedidos: "restaurante",
    visualizarMenu: "restaurante",
    criarCardapio: "restaurante",
    chamarEntregadores: "restaurante",
};

function regraDa(pathname) {
    const segmento = pathname.split("/")[1] ?? "";
    // Rotas não listadas exigem login, por segurança.
    return REGRAS[segmento] ?? "logado";
}

// Decide se a rota pode ser exibida; devolve null quando pode, ou o destino do redirecionamento.
function verificarAcesso(pathname) {
    const regra = regraDa(pathname);
    if (regra === "publica") return null;

    if (!estaLogado()) {
        return { destino: "/", mensagem: "Faça login para continuar." };
    }

    if (regra === "restaurante") {
        const usuario = getUsuario();
        if (!temPerfil(usuario, "restaurante")) {
            return { destino: rotaInicial(usuario), mensagem: "Acesso restrito a restaurantes parceiros." };
        }
    }
    return null;
}

const AuthMiddleware = ({ children }) => {
    const pathname = usePathname();
    const router = useRouter();
    // Rota pública não precisa esperar a verificação; as demais só aparecem após checar.
    const [rotaLiberada, setRotaLiberada] = useState(null);

    useEffect(() => {
        const bloqueio = verificarAcesso(pathname);
        if (bloqueio) {
            toast.warn(bloqueio.mensagem, { toastId: "acesso-negado" });
            router.replace(bloqueio.destino);
            return;
        }
        // Adia a atualização para não disparar render em cascata dentro do efeito.
        const frame = requestAnimationFrame(() => setRotaLiberada(pathname));
        return () => cancelAnimationFrame(frame);
    }, [pathname, router]);

    if (regraDa(pathname) === "publica" || rotaLiberada === pathname) {
        return children;
    }

    return (
        <div className="flex items-center justify-center h-screen w-full">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-ifood-hover" />
        </div>
    );
};

export default AuthMiddleware;
