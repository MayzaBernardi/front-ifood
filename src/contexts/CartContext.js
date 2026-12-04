'use client';
import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

const STORAGE_KEY = '@iFood:carrinho';

function lerCarrinhoSalvo() {
    if (typeof window === 'undefined') return [];
    try {
        const salvo = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(salvo) ? salvo : [];
    } catch {
        return [];
    }
}

export function CartProvider({ children }) {
    const [carrinho, setCarrinho] = useState(lerCarrinhoSalvo);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(carrinho));
    }, [carrinho]);

    // Retorna true se o prato entrou na sacola, false se o usuário cancelou.
    const adicionarAoCarrinho = (produto) => {
        const restauranteAtual = carrinho[0]?.id_restaurantes;

        if (carrinho.length > 0 && restauranteAtual !== produto.id_restaurantes) {
            const confirmar = window.confirm(
                "Você já tem itens de outro restaurante na sacola. Deseja esvaziar a sacola atual para adicionar este prato?"
            );
            if (!confirmar) return false;
            setCarrinho([{ ...produto, quantidade: 1 }]);
            return true;
        }

        setCarrinho((prev) => {
            const itemExiste = prev.find(item => item.id === produto.id);
            if (itemExiste) {
                return prev.map(item =>
                    item.id === produto.id ? { ...item, quantidade: item.quantidade + 1 } : item
                );
            }
            return [...prev, { ...produto, quantidade: 1 }];
        });
        return true;
    };

    const aumentarQuantidade = (id) => {
        setCarrinho((prev) => prev.map(item =>
            item.id === id ? { ...item, quantidade: item.quantidade + 1 } : item
        ));
    };

    // Ao chegar a zero, o item sai da sacola.
    const diminuirQuantidade = (id) => {
        setCarrinho((prev) => prev
            .map(item => item.id === id ? { ...item, quantidade: item.quantidade - 1 } : item)
            .filter(item => item.quantidade > 0)
        );
    };

    const removerDoCarrinho = (id) => {
        setCarrinho((prev) => prev.filter(item => item.id !== id));
    };

    const limparCarrinho = () => setCarrinho([]);

    const valorTotal = carrinho.reduce((acc, item) => acc + (Number(item.preco) * item.quantidade), 0);
    const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);

    return (
        <CartContext.Provider value={{
            carrinho,
            adicionarAoCarrinho,
            aumentarQuantidade,
            diminuirQuantidade,
            removerDoCarrinho,
            limparCarrinho,
            valorTotal,
            totalItens
        }}>
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
