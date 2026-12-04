'use client';
import { useState, useRef, useEffect } from "react";
import api from "@/utils/axios";
import { toast } from "react-toastify";
import Navigation from "@/components/Navigation";
import { getUsuario } from "@/utils/sessao";

const FORM_VAZIO = {
    nome_prato: "",
    preco: "",
    id_categorias: "",
};

const CLASSE_CAMPO = "w-full bg-gray-50 border border-gray-200 text-gray-800 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-ifood transition-shadow placeholder-gray-400";

export default function CadastrarPrato() {
    const [formData, setFormData] = useState(FORM_VAZIO);
    const [categorias, setCategorias] = useState([]);
    const [imagem, setImagem] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const fileInputRef = useRef(null);

    useEffect(() => {
        const carregarCategorias = async () => {
            try {
                const resposta = await api.get('/categorias/get-all');
                setCategorias(Array.isArray(resposta?.data) ? resposta.data : []);
            } catch (error) {
                console.error("Erro ao carregar categorias:", error);
                toast.error("Não foi possível carregar as categorias.");
            }
        };
        carregarCategorias();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        setImagem(e.target.files?.[0] ?? null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const idRestaurante = getUsuario()?.id_restaurante;
        if (!idRestaurante) {
            toast.error("Sua conta não está vinculada a um restaurante.");
            return;
        }

        if (!formData.nome_prato || !formData.preco || !formData.id_categorias) {
            toast.warn("Por favor, preencha todos os campos obrigatórios.");
            return;
        }

        setIsLoading(true);

        // Nomes de campo conforme o backend (POST /cardapios/create).
        const payload = new FormData();
        payload.append("nome_prato", formData.nome_prato);
        payload.append("preco", formData.preco);
        payload.append("id_categorias", formData.id_categorias);
        payload.append("id_restaurantes", idRestaurante);

        if (imagem) {
            payload.append("uploadFile", imagem);
        }

        try {
            await api.post('/cardapios/create', payload);

            toast.success("Prato cadastrado com sucesso!");

            setFormData(FORM_VAZIO);
            setImagem(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        } catch (error) {
            console.error("Erro ao criar prato:", error);
            const mensagemErro = error.response?.data?.message || "Ops! Ocorreu um erro ao conectar com o servidor.";
            toast.error(mensagemErro);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-ifood-light font-sans text-gray-800">
            <Navigation />
            <main className="max-w-2xl mx-auto px-4 py-12">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">
                        Cadastrar Novo Prato
                    </h1>
                    <p className="text-sm text-gray-500 mb-8">
                        Preencha os dados abaixo para registrar um novo item no cardápio.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label htmlFor="imagem" className="block text-sm font-medium text-gray-700 mb-1">
                                Foto do Prato
                            </label>
                            <input
                                id="imagem"
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                ref={fileInputRef}
                                className={`${CLASSE_CAMPO} file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-red-50 file:text-ifood hover:file:bg-red-100`}
                            />
                        </div>

                        <div>
                            <label htmlFor="nome_prato" className="block text-sm font-medium text-gray-700 mb-1">
                                Nome do Prato
                            </label>
                            <input
                                id="nome_prato"
                                type="text"
                                name="nome_prato"
                                value={formData.nome_prato}
                                onChange={handleInputChange}
                                required
                                placeholder="Ex: Pizza Margherita"
                                className={CLASSE_CAMPO}
                            />
                        </div>

                        <div>
                            <label htmlFor="preco" className="block text-sm font-medium text-gray-700 mb-1">
                                Preço (R$)
                            </label>
                            <input
                                id="preco"
                                type="number"
                                name="preco"
                                value={formData.preco}
                                onChange={handleInputChange}
                                required
                                min="0.01"
                                step="0.01"
                                placeholder="Ex: 29.90"
                                className={CLASSE_CAMPO}
                            />
                        </div>

                        <div>
                            <label htmlFor="id_categorias" className="block text-sm font-medium text-gray-700 mb-1">
                                Categoria
                            </label>
                            <select
                                id="id_categorias"
                                name="id_categorias"
                                value={formData.id_categorias}
                                onChange={handleInputChange}
                                required
                                className={CLASSE_CAMPO}
                            >
                                <option value="" disabled>Selecione uma categoria</option>
                                {categorias.map((categoria) => (
                                    <option key={categoria.id} value={categoria.id}>
                                        {categoria.nome_categoria}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full mt-8 bg-ifood hover:bg-ifood-hover text-white font-semibold py-3 px-4 rounded-lg transition-colors disabled:opacity-70 flex justify-center items-center"
                        >
                            {isLoading ? 'Cadastrando...' : 'Cadastrar Prato'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
