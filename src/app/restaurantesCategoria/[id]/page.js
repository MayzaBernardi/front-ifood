'use client';

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { FiChevronLeft, FiPlus } from "react-icons/fi";
import { toast } from "react-toastify";
import api from "@/utils/axios";
import Header from "@/components/Header";
import { useCart } from "@/contexts/CartContext";
import { CATEGORIAS } from "@/constants/categorias";

export default function PratosPorCategoria() {
    const { id } = useParams();
    const router = useRouter();
    const { adicionarAoCarrinho } = useCart();

    const categoria = CATEGORIAS.find((c) => String(c.id) === String(id));

    const [pratos, setPratos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        const buscarPratos = async () => {
            try {
                const resposta = await api.get(`/cardapios/categorias/${id}`);
                const lista = resposta?.data;
                setPratos(Array.isArray(lista) ? lista : []);
            } catch (error) {
                const status = error.response?.status;
                if (status === 404) {
                    setPratos([]);
                } else if (status === 401) {
                    setErro("Faça login para ver os pratos desta categoria.");
                } else {
                    setErro("Não foi possível carregar os pratos. Tente novamente.");
                }
            } finally {
                setCarregando(false);
            }
        };

        buscarPratos();
    }, [id]);

    const handleAdicionar = (prato) => {
        if (adicionarAoCarrinho(prato)) {
            toast.success(`${prato.nome_prato} adicionado!`);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
            <Header />

            <main className="max-w-4xl mx-auto p-4 sm:p-8">
                <button
                    onClick={() => router.back()}
                    className="flex items-center gap-2 text-ifood font-bold mb-6 hover:underline"
                >
                    <FiChevronLeft size={20} />
                    Voltar
                </button>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8 flex items-center gap-4">
                    {categoria && (
                        <div className="relative w-16 h-16 shrink-0">
                            <Image src={categoria.img} alt="" fill className="object-contain" />
                        </div>
                    )}
                    <h1 className="text-2xl font-bold text-gray-800">
                        {categoria ? categoria.nome : "Categoria"}
                    </h1>
                </div>

                {carregando ? (
                    <div className="flex justify-center py-10">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-ifood" />
                    </div>
                ) : erro ? (
                    <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center">
                        <p className="text-gray-600 mb-4">{erro}</p>
                        <Link href="/" className="font-bold text-ifood hover:underline">
                            Ir para o login
                        </Link>
                    </div>
                ) : pratos.length === 0 ? (
                    <div className="bg-white p-8 rounded-2xl border border-gray-100 text-center">
                        <p className="text-gray-600 mb-4">Nenhum prato encontrado nesta categoria.</p>
                        <Link href="/homeUsuario" className="font-bold text-ifood hover:underline">
                            Ver todos os restaurantes
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {pratos.map((prato) => (
                            <div
                                key={prato.id}
                                className="flex justify-between items-center gap-4 p-4 border border-gray-100 rounded-xl bg-white shadow-sm"
                            >
                                <div className="min-w-0">
                                    <h2 className="font-bold truncate">{prato.nome_prato}</h2>
                                    <span className="text-gray-800 font-medium">
                                        {Number(prato.preco).toLocaleString('pt-BR', {
                                            style: 'currency',
                                            currency: 'BRL'
                                        })}
                                    </span>
                                    <Link
                                        href={`/restaurante/${prato.id_restaurantes}`}
                                        className="block text-xs text-gray-500 hover:text-ifood mt-1"
                                    >
                                        Ver restaurante
                                    </Link>
                                </div>

                                <button
                                    onClick={() => handleAdicionar(prato)}
                                    aria-label={`Adicionar ${prato.nome_prato} à sacola`}
                                    className="w-10 h-10 shrink-0 rounded-full border border-gray-200 flex items-center justify-center text-ifood hover:bg-red-50 hover:border-red-100 transition-colors"
                                >
                                    <FiPlus size={20} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
