
import React, { useState, useMemo, useEffect, useCallback } from 'react'
import axios from 'axios';
//import './SectionAniversariantes.css'

const SectionAniversariantes = (props) => {
    const { estado, muda } = props
    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG
    const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
    const token = import.meta.env.VITE_APP_TOKEN

    const [loading, setLoading] = useState(false);
    const [listaaniversario, setListaAniversario] = useState([])
    const [listafiltros, setListaFiltros] = useState([]);

    // Pagination
    const [paginaAtual, setPaginaAtual] = useState(1);
    const itensPorPagina = 6;

    const mesAtual = new Date().getMonth() + 1;
    const anoAtual = new Date().getFullYear();

    const [filtro, setFiltro] = useState('birthday');

    const config = useMemo(() => ({
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
    }), [token]);

    const carregaAniversario = useCallback(() => {
        setLoading(true);

        console.log('Starting Axios request');

        return axios
            .get(`${endpoint}/aniversario?listagem=S`, config)
            .then((result) => {

                const lista = result.data.data.map(item => {

                    const imagens = item.col_imagem?.meta ?? [];

                    const imagemColaborador = imagens.find(
                        img => img.exibe === true && img.path
                    );

                    const avatar = item.col_sexo === 'F'
                        ? 'avatar-feminino.png'
                        : item.col_sexo === 'M'
                            ? 'avatar-masculino.png'
                            : 'avatar-padrao.png';

                    const foto = imagemColaborador
                        ? `${imagem}/${imagemColaborador.path}`
                        : `${imagem}/equipe/${avatar}`;

                    return {
                        id: item.col_id_col,
                        nome: item.col_name,
                        foto,
                        cargo: item.ocu_descricao,
                        dia: Number(item.dia),
                        mes: Number(item.mes),
                        dia_cad: Number(item.dia_cad),
                        mes_cad: Number(item.mes_cad),
                        ano_cad: Number(item.ano_cad),
                        categoria: 'birthday',
                        descricao: 'Aniversário'
                    };
                });

                setListaAniversario(lista);
                setPaginaAtual(1);

                console.table(lista);
            })
            .catch((error) => {
                console.error('Erro ao carregar aniversariantes:', error);
            })
            .finally(() => {
                console.log('Axios finished');
                setLoading(false);
                muda(true);
            });

    }, [endpoint, config, muda, imagem]);

    useEffect(() => {
        console.log('ESTADO:', estado);

        if (estado === false) {
            carregaAniversario();
        }
    }, [estado, carregaAniversario]);

    const dados = listaaniversario;

    const filtros = [
        { id: 'all', label: 'Todos' },
        { id: 'birthday', label: 'Aniversários' },
        { id: 'anniversary', label: 'Aniversários de Trabalho' },
        { id: 'new', label: 'Novos Integrantes' }
    ];

    // New members: first 30 days after registration
    const hoje = new Date();

    const novosIntegrantes = dados.filter(item => {
        const cadastro = new Date(
            item.ano_cad,
            item.mes_cad - 1,
            item.dia_cad
        );

        const limite = new Date(cadastro);
        limite.setDate(limite.getDate() + 30);

        return hoje >= cadastro && hoje <= limite;
    });

    // Category filters
    const lista = filtro === 'all'
        ? dados
        : filtro === 'birthday'
            ? dados.filter(item => item.mes === mesAtual)
            : filtro === 'anniversary'
                ? dados.filter(item =>
                    item.mes_cad === mesAtual &&
                    item.ano_cad < anoAtual
                )
                : novosIntegrantes;

    // Pagination calculations
    const totalPaginas = Math.ceil(lista.length / itensPorPagina);

    const inicio = (paginaAtual - 1) * itensPorPagina;

    const listaPaginada = lista.slice(
        inicio,
        inicio + itensPorPagina
    );

    const nomeMes = new Date().toLocaleDateString('pt-BR', {
        month: 'long'
    });

    return (
        <section id="aniversariantes" className="birthday-section section">

            <div className="container section-title" data-aos="fade-up">
                <h2>Aniversariantes do Mês</h2>
                <p>
                    Celebramos a vida, a dedicação e a presença de cada pessoa
                    que faz parte da nossa família ASSEFRAK.
                </p>
            </div>

            <div className="container" data-aos="fade-up" data-aos-delay="100">

                <div className="birthday-header">
                    <div className="birthday-heading">
                        <h3>Comemorações e Conquistas</h3>
                        <span>{nomeMes}</span>
                    </div>

                    <div className="birthday-filters">
                        {filtros.map(item => (
                            <button
                                key={item.id}
                                type="button"
                                className={`birthday-filter ${filtro === item.id ? 'active' : ''}`}
                                onClick={() => {
                                    setFiltro(item.id);
                                    setPaginaAtual(1);
                                }}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                {lista.length > 0 ? (
                    <>
                        <div className="row g-4">
                            {listaPaginada.map(item => {

                                const hoje =
                                    item.categoria === 'birthday' &&
                                    item.dia === new Date().getDate() &&
                                    item.mes === mesAtual;

                                return (
                                    <div
                                        className="col-lg-4 col-md-6"
                                        key={item.id}
                                    >
                                        <div className={`birthday-card ${hoje ? 'birthday-today' : ''}`}>

                                            <div className="birthday-photo">
                                                <img
                                                    src={item.foto}
                                                    alt={item.nome}
                                                />
                                            </div>

                                            <div className="birthday-info">

                                                <div className="birthday-icon">
                                                    {item.categoria === 'birthday' ? '🎂' :
                                                        item.categoria === 'anniversary' ? '🏆' : '👋'}
                                                </div>

                                                <span className={`birthday-badge ${hoje ? 'today' : ''}`}>
                                                    {hoje
                                                        ? 'HOJE É O DIA!'
                                                        : item.descricao}
                                                </span>

                                                <h4>{item.nome}</h4>

                                                <p className="birthday-role">
                                                    {item.cargo}
                                                </p>

                                                <div className="birthday-date">
                                                    {String(item.dia).padStart(2, '0')}/
                                                    {String(item.mes).padStart(2, '0')}
                                                </div>

                                                {item.telefone && (
                                                    <a
                                                        className="birthday-greeting"
                                                        href={`https://wa.me/${item.telefone}?text=${encodeURIComponent(`Parabéns, ${item.nome}! Toda a família ASSEFRAK deseja muitas felicidades!`)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        <i className="bi bi-whatsapp"></i>
                                                        Enviar felicitações
                                                    </a>
                                                )}

                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Pagination */}
                        {totalPaginas > 1 && (
                            <div className="birthday-pagination">

                                <button
                                    type="button"
                                    className="birthday-page-button"
                                    disabled={paginaAtual === 1}
                                    onClick={() => setPaginaAtual(p => p - 1)}
                                >
                                    <i className="bi bi-chevron-left"></i>
                                    Anterior
                                </button>

                                <span className="birthday-page-info">
                                    Página {paginaAtual} de {totalPaginas}
                                </span>

                                <button
                                    type="button"
                                    className="birthday-page-button"
                                    disabled={paginaAtual === totalPaginas}
                                    onClick={() => setPaginaAtual(p => p + 1)}
                                >
                                    Próxima
                                    <i className="bi bi-chevron-right"></i>
                                </button>

                            </div>
                        )}
                    </>
                ) : (
                    <div className="birthday-empty">
                        <i className="bi bi-calendar-heart"></i>
                        <h4>Nenhuma comemoração encontrada</h4>
                        <p>Não há registros nesta categoria no momento.</p>
                    </div>
                )}

            </div>
        </section>
    )
}

export default SectionAniversariantes
