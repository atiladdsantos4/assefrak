
import { React, useEffect, useState, useRef } from 'react';

import {
    CTable,
    CTableRow,
    CTableHeaderCell,
    CTableBody,
    CTableDataCell,
    CTableHead,
    CCard,
    CCardBody,
    CCardHeader,
    CInputGroup,
    CInputGroupText,
    CFormInput,
    CPagination,
    CPaginationItem,
    CSpinner,
    CFormSelect,
    CToaster,
    CToast,
    CToastBody,
    CToastClose,
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CModalFooter,
    CButton,
    CFormTextarea,
    CBadge
} from '@coreui/react';

import axios from 'axios';

import ModalDelete from '../componentes/ModalDelete';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faWhatsapp } from '@fortawesome/free-brands-svg-icons';
import { labelsBadge,labelsBadgeStatus } from '@/Pages/constantes/labelsBadge';

import {
    faList,
    faFile,
    faTrash,
    faEye,
    faCopy,
    faEdit
} from '@fortawesome/free-solid-svg-icons';


const AtendimentosAgendados = (props) => {

    const { tela, altera } = props;

    const token = import.meta.env.VITE_APP_TOKEN;
    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG;
    const endpoint = import.meta.env.VITE_APP_ENDPOINT_API;

    const [listaate, setListaate] = useState([]);
    const [listafiltro, setListafiltro] = useState([]);

    const [numnpagination, setNumpagination] = useState(1);
    const [paginaatual, setPaginaatual] = useState(1);
    const [ultimapagina, setUltimapagina] = useState(1);

    const [registroini, setRegistroini] = useState(0);
    const [registrofim, setRegistrofim] = useState(0);

    const [qtderegistros, setQtderegistros] = useState(0);
    const [qtderegistrospagina, setQtderegistrospagina] = useState(10);

    const [pesquisar, setPesquisar] = useState('');

    const [load, setLoad] = useState(false);

    const [openmodalconfirma, setOpenmodalconfirma] = useState(false);
    const [textomodal, setTextomodal] = useState('');
    const [iditemexclusao, setIditemexclusao] = useState(null);

    const [modalConvite, setModalConvite] = useState(false);
    const [dadosConvite, setDadosConvite] = useState(null);
    const [loadConvite, setLoadConvite] = useState(false);

    const toaster = useRef(null);
    const [toast, addToast] = useState();

    const config = {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
    };

const headers= {
      Accept: 'application/json',
     'Content-Type': 'multipart/form-data',
      Authorization: 'Bearer ' + token,
};

    // Pagination

    const atualizaPaginacao = (lista, pagina = 1) => {

        const total = lista.length;

        const paginas = Math.max(
            1,
            Math.ceil(total / Number(qtderegistrospagina))
        );

        const inicio = (pagina - 1) * Number(qtderegistrospagina);

        const fim = Math.min(
            inicio + Number(qtderegistrospagina),
            total
        );

        setQtderegistros(total);
        setNumpagination(paginas);
        setUltimapagina(paginas);
        setPaginaatual(pagina);

        setRegistroini(total > 0 ? inicio + 1 : 0);
        setRegistrofim(fim);

        setListaate(lista.slice(inicio, fim));
    };

    // Load data

    useEffect(() => {

        setLoad(false);

        axios.get(`${endpoint}/atendimento?listagem=S`, config)
            .then((result) => {

                altera(null);

                const lista = result.data.data || [];

                setListafiltro(lista);

                atualizaPaginacao(lista, 1);

                setLoad(true);
            })
            .catch((error) => {

                console.error(error);

                setLoad(true);
            });

    }, [qtderegistrospagina]);

    // Search

    const filtraLista = (valor) => {

        const pesquisa = valor.toLowerCase();

        return listafiltro.filter((item) =>

            String(item.ate_id ?? '').toLowerCase().includes(pesquisa) ||

            String(item.ate_id_col ?? '').toLowerCase().includes(pesquisa) ||

            String(item.ate_nome ?? '').toLowerCase().includes(pesquisa) ||

            String(item.ate_telefone ?? '').toLowerCase().includes(pesquisa) ||

            String(item.ate_status ?? '').toLowerCase().includes(pesquisa) ||

            String(item.ate_expires_at ?? '').toLowerCase().includes(pesquisa) ||

            String(item.ate_created_at ?? '').toLowerCase().includes(pesquisa)
        );
    };

    const pesquisarGrid = (event) => {

        const valor = event.target.value;

        setPesquisar(valor);

        atualizaPaginacao(filtraLista(valor), 1);
    };

    // Pagination controls

    const clickPagination = (event, pagina) => {

        event?.preventDefault();

        const lista = pesquisar.trim() !== ''
            ? filtraLista(pesquisar)
            : listafiltro;

        atualizaPaginacao(lista, pagina);
    };

    const ProximaPagina = (event) => {

        if (paginaatual < ultimapagina) {
            clickPagination(event, paginaatual + 1);
        }
    };

    const PaginaAnterior = (event) => {

        if (paginaatual > 1) {
            clickPagination(event, paginaatual - 1);
        }
    };

    const Pagination = () => {

        const elementos = [];

        for (let i = 1; i <= numnpagination; i++) {

            elementos.push(
                <CPaginationItem
                    key={i}
                    active={i === paginaatual}
                    className="cpointer cl_pagination"
                    onClick={(e) => clickPagination(e, i)}
                >
                    {i}
                </CPaginationItem>
            );
        }

        return (
            <CPagination aria-label="Page navigation">

                <CPaginationItem
                    className="cpointer"
                    aria-label="Previous"
                    onClick={PaginaAnterior}
                >
                    <span aria-hidden="true">&laquo;</span>
                </CPaginationItem>

                {elementos}

                <CPaginationItem
                    className="cpointer"
                    aria-label="Next"
                    onClick={ProximaPagina}
                >
                    <span aria-hidden="true">&raquo;</span>
                </CPaginationItem>

            </CPagination>
        );
    };

    // Toast

    const CompToast = (texto, color) => (

        <CToast
            id="idtoast"
            visible={false}
            color={color}
            delay={3000}
            className="text-white align-items-center"
            style={{
                borderRadius: '5px',
                color: 'white'
            }}
        >
            <div className="d-flex">

                <CToastBody style={{ color: 'white' }}>
                    {texto}
                </CToastBody>

                <CToastClose className="me-2 m-auto" white />

            </div>
        </CToast>
    );

    // Delete

    const Delete = (id) => {

        setIditemexclusao(id);

        setTextomodal('Deseja Realmente excluir o atendimento?');

        setOpenmodalconfirma(true);
    };



const excluirItemBanco = (idexclusao) => {

    setOpenmodalconfirma(false);

    const atualizaLoading = (loading) => {
        setListaate((prevItems) => prevItems.map((item) =>
            item.ate_id === idexclusao
                ? { ...item, ate_loadexclui: loading }
                : item
        ));

        setListafiltro((prevItems) => prevItems.map((item) =>
            item.ate_id === idexclusao
                ? { ...item, ate_loadexclui: loading }
                : item
        ));
    };

    atualizaLoading(true);

    axios.delete(`${endpoint}/atendimento/${idexclusao}`, config)

        .then((result) => {

            if (result.data.status === true) {

                setListaate((prevItems) => prevItems.map((item) =>
                    item.ate_id === idexclusao
                        ? { ...item, ate_loadexclui: false, ate_exclui: true }
                        : item
                ));

                setListafiltro((prevItems) => prevItems.map((item) =>
                    item.ate_id === idexclusao
                        ? { ...item, ate_loadexclui: false, ate_exclui: true }
                        : item
                ));

                addToast(CompToast(
                    'Atendimento excluído com sucesso!',
                    'success'
                ));

            } else {
                atualizaLoading(false);
            }
        })

        .catch((error) => {

            const status = error.response?.status;

            const mensagem = error.response?.data?.mensagem
                || 'Erro ao excluir atendimento.';

            console.log('DELETE ERROR:', error.response?.status);
            console.log('TOAST MESSAGE:', mensagem);

            addToast(CompToast(
                mensagem,
                'danger'
            ));

            atualizaLoading(false);
        });
};

    // Table actions

   const VisualizarConvite = (id) => {

    setLoadConvite(true);

    axios.get(`${endpoint}/atendimento/${id}/convite`, { headers })
        .then((r) => {
            setDadosConvite(r.data.data);
            setModalConvite(true);
        })
        .catch((error) => {
            addToast(CompToast(
                error.response?.data?.mensagem || 'Erro ao recuperar convite.',
                'danger'
            ));
        })
        .finally(() => {
            setLoadConvite(false);
        });
  };

   const CopiarConvite = async () => {
        try {
            await navigator.clipboard.writeText(dadosConvite.convite);

            addToast(CompToast(
                'Convite copiado com sucesso!',
                'success'
            ));
        } catch (error) {
            addToast(CompToast(
                'Não foi possível copiar o convite.',
                'danger'
            ));
        }
  };

  const EnviarWhatsApp = () => {
     const telefone = dadosConvite.ate_telefone.replace(/\D/g, '');

     const url = `https://wa.me/55${telefone}?text=${encodeURIComponent(dadosConvite.convite)}`;

     window.open(url, '_blank');
 };

 const EditaRegistro = (event,valor) =>{
      altera(valor)
      tela('CriarAtendimento')
 }

//   const ItensAcao = ({ id, exclui, loadexclui,status }) => (
//      <>
//         {loadexclui
//             ? <CSpinner className="spinner_div" size="sm" />

//             : exclui
//                 ? <span style={{ color: 'red' }}>Excluído</span>

//                 : <>
//                     <FontAwesomeIcon
//                         size="xl"
//                         title="Visualizar convite"
//                         onClick={() => VisualizarConvite(id)}
//                         className="acao-visualizar"
//                         style={{ cursor: 'pointer', marginRight: '12px' }}
//                         icon={faEye}
//                     />

//                     <FontAwesomeIcon
//                         size="xl"
//                         title="Copiar convite"
//                         onClick={() => CopiarConvite(id)}
//                         className="acao-copiar"
//                         style={{ cursor: 'pointer', marginRight: '12px' }}
//                         icon={faCopy}
//                     />

//                     <FontAwesomeIcon
//                         size="xl"
//                         title="Enviar WhatsApp"
//                         onClick={() => EnviarWhatsApp(id)}
//                         className="acao-whatsapp"
//                         style={{ color: '#25D366', cursor: 'pointer', marginRight: '12px' }}
//                         icon={faWhatsapp}
//                     />

//                     {status === 'created' && (
//                         <FontAwesomeIcon
//                             size="xl"
//                             title="Excluir"
//                             onClick={(e) => EditaRegistro(e,id)}
//                             className="acao-editar"
//                             style={{cursor: 'pointer' }}
//                             icon={faEdit}
//                         />
//                     )}

//                     <FontAwesomeIcon
//                         size="xl"
//                         title="Excluir"
//                         onClick={() => Delete(id)}
//                         className="acao-excluir"
//                         style={{ color: 'red', cursor: 'pointer' }}
//                         icon={faTrash}
//                     />
//                 </>
//         }
//     </>
//   );
       // Table body

const ItensAcao = ({ id, exclui, loadexclui, status }) => (
    <>
        {loadexclui
            ? <CSpinner className="spinner_div" size="sm" />

            : exclui
                ? <span style={{ color: 'red' }}>Excluído</span>

                : (
                    <div className="acoes-atendimento">

                        <span className="acao-slot">
                            <FontAwesomeIcon
                                size="xl"
                                title="Visualizar convite"
                                onClick={() => VisualizarConvite(id)}
                                className="acao-visualizar"
                                icon={faEye}
                            />
                        </span>

                        <span className="acao-slot">
                            <FontAwesomeIcon
                                size="xl"
                                title="Copiar convite"
                                onClick={() => CopiarConvite(id)}
                                className="acao-copiar"
                                icon={faCopy}
                            />
                        </span>

                        <span className="acao-slot">
                            <FontAwesomeIcon
                                size="xl"
                                title="Enviar WhatsApp"
                                onClick={() => EnviarWhatsApp(id)}
                                className="acao-whatsapp"
                                style={{ color: '#25D366' }}
                                icon={faWhatsapp}
                            />
                        </span>

                        <span className="acao-slot">
                            {status === 'created' && (
                                <FontAwesomeIcon
                                    size="xl"
                                    title="Editar atendimento"
                                    onClick={(e) => EditaRegistro(e, id)}
                                    className="acao-editar"
                                    icon={faEdit}
                                />
                            )}
                        </span>

                        <span className="acao-slot">
                            <FontAwesomeIcon
                                size="xl"
                                title="Excluir"
                                onClick={() => Delete(id)}
                                className="acao-excluir"
                                style={{ color: 'red' }}
                                icon={faTrash}
                            />
                        </span>

                    </div>
                )
        }
    </>
);

const CorpoTabela = ({ lista }) => {
    let idx = null;
    let classe = null;

    if (lista.length === 0) {
        return (
            <CTableRow>
                <CTableDataCell colSpan="8" style={{ textAlign: 'center' }}>
                    Não há Registros para Listagem
                </CTableDataCell>
            </CTableRow>
        );
    }

    return lista.map((item, index) => {

        idx = item.ate_status;
        classe = labelsBadgeStatus[item.ate_status];
        console.log('classe:'+classe)


        return (
            <CTableRow
                key={item.ate_id}
                color={index % 2 === 0 ? 'primary' : 'secondary'}
            >
                <CTableDataCell className="sticky-col">
                    {item.ate_id}
                </CTableDataCell>

                <CTableDataCell>{item.ate_nome}</CTableDataCell>

                <CTableDataCell>{item.ate_telefone}</CTableDataCell>

                <CTableDataCell>{item.ate_id_col}</CTableDataCell>

                <CTableDataCell>
                    <CBadge className={classe}>
                         {item.ate_status}
                    </CBadge>
                </CTableDataCell>

                <CTableDataCell>
                    {item.ate_expires_at || 'Não informado'}
                </CTableDataCell>

                <CTableDataCell>{item.ate_created_at}</CTableDataCell>

                <CTableDataCell
                    style={{ textAlign: 'center', whiteSpace: 'nowrap' }}
                >
                    <ItensAcao
                        id={item.ate_id}
                        exclui={item.ate_exclui}
                        loadexclui={item.ate_loadexclui}
                        status={item.ate_status}
                    />
                </CTableDataCell>
            </CTableRow>
        );
    });
  };

    // Header image

    const ImageHeader = () => (

        <div style={{ position: 'relative', top: '4px' }}>

            <img
                className="img-fluid"
                style={{ borderRadius: '5px' }}
                src={imagem + 'telas/logoheaderlistagem.png'}
            />

            <div
                style={{
                    lineHeight: '0.95',
                    fontSize: '24px',
                    position: 'relative',
                    left: '-56px',
                    top: '-45px',
                    color: 'white',
                    fontWeight: 'bold'
                }}
            >
                Atendimentos<br />Virtuais
            </div>

        </div>
    );

    // Render

    return (
        <>
        <CModal
            visible={modalConvite}
            onClose={() => setModalConvite(false)}
            alignment="center"
            size="lg"
            className="modal-convite"
        >
            <CModalHeader>
                <CModalTitle>
                    <FontAwesomeIcon icon={faFile} className="me-2" />
                    Convite para atendimento
                </CModalTitle>
            </CModalHeader>

            <CModalBody>
                {dadosConvite && (
                    <>
                        <div className="convite-participante">
                            <small>PARTICIPANTE</small>
                            <h5>{dadosConvite.ate_nome}</h5>
                            <span>{dadosConvite.ate_telefone}</span>
                        </div>

                        <div className="convite-conteudo">
                            <CFormTextarea
                                rows={10}
                                value={dadosConvite.convite}
                                readOnly
                            />
                        </div>
                    </>
                )}
            </CModalBody>

            <CModalFooter>
                <CButton
                    color="secondary"
                    variant="outline"
                    onClick={() => setModalConvite(false)}
                >
                    Fechar
                </CButton>

                <CButton color="primary" onClick={CopiarConvite}>
                    <FontAwesomeIcon icon={faCopy} className="me-2" />
                    Copiar convite
                </CButton>

                <CButton color="success" onClick={EnviarWhatsApp}>
                    <FontAwesomeIcon icon={faWhatsapp} className="me-2" />
                    WhatsApp
                </CButton>
            </CModalFooter>
        </CModal>
        <CToaster
            className="p-3"
            placement="middle-end"
            push={toast}
            ref={toaster}
        />
        <div data-aos="zoom-in">

            <section id="hero" className="hero section light-background">

                <div
                    className="container section-title box-title mb-2"
                    data-aos="fade-up"
                >
                    <ImageHeader />
                </div>

                <div className="container">

                    <CCard>

                        <CCardHeader className="fundo_head">

                            <FontAwesomeIcon size="lg" icon={faList} />
                            &nbsp;Atendimentos Agendados

                        </CCardHeader>

                        <CCardBody className="mt-1 mb-4">

                            <div
                                className="mb-4"
                                style={{
                                    display: 'flex',
                                    justifyContent: 'flex-end'
                                }}
                            >

                                <CButton
                                    color="primary"
                                    onClick={() => tela('CriarAtendimento')}
                                >
                                    Criar Atendimento&nbsp;
                                    <FontAwesomeIcon size="lg" icon={faFile} />
                                </CButton>

                            </div>

                            <div style={{ display: 'flex' }}>

                                <div style={{ flex: '1' }}>

                                    <CInputGroup
                                        style={{ maxWidth: '200px' }}
                                        className="mb-2 mt-2"
                                    >

                                        <CInputGroupText className="clinputtext">
                                            Qtde Registros
                                        </CInputGroupText>

                                        <CFormSelect
                                            value={qtderegistrospagina}
                                            onChange={(e) =>
                                                setQtderegistrospagina(
                                                    Number(e.target.value)
                                                )
                                            }
                                        >
                                            {[5, 10, 15, 20, 25, 30].map((qtd) => (
                                                <option key={qtd} value={qtd}>
                                                    {qtd}
                                                </option>
                                            ))}
                                        </CFormSelect>

                                    </CInputGroup>

                                </div>

                                <div
                                    style={{
                                        justifySelf: 'end',
                                        alignSelf: 'end'
                                    }}
                                >

                                    <CInputGroup
                                        style={{ maxWidth: '400px' }}
                                        className="mb-2 mt-2"
                                    >

                                        <CInputGroupText className="clinputtext">
                                            Pesquisar
                                        </CInputGroupText>

                                        <CFormInput
                                            placeholder="Digite um valor"
                                            value={pesquisar}
                                            onChange={pesquisarGrid}
                                        />

                                    </CInputGroup>

                                </div>

                            </div>

                            <CTable className="tabela" responsive>

                                <CTableHead>

                                    <CTableRow>

                                        <CTableHeaderCell
                                            className="clthinputtext sticky-col"
                                            style={{
                                                borderRadius: '5px 0px 0px 0px'
                                            }}
                                            scope="col"
                                        >
                                            ID
                                        </CTableHeaderCell>

                                        <CTableHeaderCell className="clthinterno">
                                            Participante
                                        </CTableHeaderCell>

                                        <CTableHeaderCell className="clthinterno">
                                            Telefone
                                        </CTableHeaderCell>

                                        <CTableHeaderCell className="clthinterno">
                                            Colaborador
                                        </CTableHeaderCell>

                                        <CTableHeaderCell className="clthinterno">
                                            Status
                                        </CTableHeaderCell>

                                        <CTableHeaderCell className="clthinterno">
                                            Validade
                                        </CTableHeaderCell>

                                        <CTableHeaderCell className="clthinterno">
                                            Cadastro
                                        </CTableHeaderCell>

                                        <CTableHeaderCell
                                            className="clthinterno"
                                            style={{
                                                textAlign: 'center',
                                                borderRadius: '0px 5px 0px 0px'
                                            }}
                                        >
                                            Ação
                                        </CTableHeaderCell>

                                    </CTableRow>

                                </CTableHead>

                                <CTableBody>

                                    {load

                                        ? <CorpoTabela lista={listaate} />

                                        : (
                                            <CTableRow>
                                                <CTableDataCell
                                                    colSpan="8"
                                                    style={{ textAlign: 'center' }}
                                                >
                                                    <CSpinner color="info" />
                                                </CTableDataCell>
                                            </CTableRow>
                                        )
                                    }

                                </CTableBody>

                            </CTable>

                            <div>

                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'flex-start'
                                    }}
                                >

                                    <div className="exibepagination">

                                        <div>
                                            Pagina:&nbsp;{paginaatual}&nbsp;
                                        </div>

                                        <div>
                                            Registros:&nbsp;
                                            {registroini + '...' + registrofim +
                                                ' num Total de ' + qtderegistros}
                                        </div>

                                    </div>

                                </div>

                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'flex-end',
                                        top: '-5px'
                                    }}
                                >
                                    <Pagination />
                                </div>

                            </div>

                        </CCardBody>

                    </CCard>

                </div>

            </section>

            <CToaster ref={toaster} placement="top-end">
                {toast}
            </CToaster>

            <ModalDelete
                id={iditemexclusao}
                funcret={() => excluirItemBanco(iditemexclusao)}
                open={openmodalconfirma}
                close={() => setOpenmodalconfirma(false)}
                texto={textomodal}
                canDeleteAtendimento={true}
            />

        </div>
        </>
    );
};

export default AtendimentosAgendados;
