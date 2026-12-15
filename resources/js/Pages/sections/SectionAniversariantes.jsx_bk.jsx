import React, { useState, useMemo, useEffect, useCallback   } from 'react'
import axios from 'axios';
//import './SectionAniversariantes.css'

const SectionAniversariantes = (props) => {
    const { estado, muda } = props
    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG
    const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
    const token  = import.meta.env.VITE_APP_TOKEN
    const [loading, setLoading] = useState(false);
    const [listaaniversario,setListaAniversario] = useState([])
    const [listafiltros, setListaFiltros] = useState([]);
    const mesAtual = new Date().getMonth() + 1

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
                categoria: 'birthday',
                descricao: 'Aniversário'
            };
        });

        setListaAniversario(lista);
        console.table(lista)

       })
       .catch((error) => {
            console.error('Erro ao carregar aniversariantes:', error);
        })
        .finally(() => {
            console.log('Axios finished');
            setLoading(false);
            muda(true);
        });

   }, [endpoint, config, muda]);


    useEffect(() => {
     console.log('ESTADO:', estado);

     if (estado === false) {
        carregaAniversario();
     }
   }, [estado, carregaAniversario]);

    const [filtro, setFiltro] = useState('birthday')

    const dados = listaaniversario
    // Temporary examples — replace these with records from Laravel.
    const dadosExemplo1 = [
        {
            id: 1,
            nome: 'Andra',
            ext: 'png',
            cargo: 'Colaboradora',
            dia: 12,
            mes: 12,
            categoria: 'birthday',
            descricao: 'Aniversário'
        },
        {
            id: 2,
            nome: 'Diego',
            ext: 'png',
            cargo: 'Colaborador',
            dia: 18,
            mes: 12,
            categoria: 'anniversary',
            descricao: 'Aniversário de trabalho'
        },
        {
            id: 3,
            nome: 'Joao',
            ext: 'png',
            cargo: 'Novo colaborador',
            dia: 5,
            mes: 12,
            categoria: 'new',
            descricao: 'Novo integrante'
        }
    ]

    //const dados = props.aniversariantes ?? dadosExemplo

    const filtros = [
        { id: 'all', label: 'Todos' },
        { id: 'birthday', label: 'Aniversários' },
        { id: 'anniversary', label: 'Aniversários de Trabalho' },
        { id: 'new', label: 'Novos Integrantes' }
    ]

    const hoje = new Date();

    const novosIntegrantes = dados.filter(item => {
        const cadastro = new Date(
            Number(item.ano_cad),
            Number(item.mes_cad) - 1,
            Number(item.dia_cad)
        );

        const limite = new Date(cadastro);
        limite.setDate(limite.getDate() + 30);

        return hoje >= cadastro && hoje <= limite;
    });

    const lista = filtro === 'all'
        ? dados
        : filtro === 'birthday'
            ? dados.filter(item => item.mes === mesAtual)
            : filtro === 'anniversary'
                ? dados.filter(item => item.mes_cad === mesAtual)
                : novosIntegrantes;

    //const mesAtual = new Date().getMonth() + 1

    const nomeMes = new Date().toLocaleDateString('pt-BR', {
        month: 'long'
    })

    // console.log('Mês atual:', mesAtual)
    // console.log('Registros API:', dados)
    // console.log('Registros filtrados:', lista)
    // console.table(dados.map(item => ({
    //     nome: item.nome,
    //     dia: item.dia,
    //     mes: item.mes,
    //     tipoMes: typeof item.mes,
    //     categoria: item.categoria
    // })))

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
                                onClick={() => setFiltro(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                {lista.length > 0 ? (
                    <div className="row g-4">
                        {lista.map(item => {
                            //const foto = `${imagem}/equipe/${item.nome.toLowerCase()}.${item.ext}`
                            const foto = `${item.foto}`
                            const hoje = item.categoria === 'birthday' &&
                                item.dia === new Date().getDate() &&
                                item.mes === mesAtual

                            return (
                                <div
                                    className="col-lg-4 col-md-6"
                                    key={item.id}
                                >
                                    <div className={`birthday-card ${hoje ? 'birthday-today' : ''}`}>

                                        <div className="birthday-photo">
                                            <img
                                                src={foto}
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
                            )
                        })}
                    </div>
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
