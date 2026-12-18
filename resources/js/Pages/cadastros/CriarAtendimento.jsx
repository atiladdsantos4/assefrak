
import { React, useState, useRef, useEffect  } from 'react';
import {
    CCard,
    CCardBody,
    CCardHeader,
    CRow,
    CCol,
    CButton,
    CForm,
    CFormInput,
    CSpinner,
    CToaster,
    CToast,
    CToastBody,
    CToastClose,
    CFormSelect,
    CFormLabel
} from '@coreui/react';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faPerson,
    faSave,
    faList,
} from '@fortawesome/free-solid-svg-icons';
import DatePicker, { registerLocale } from "react-datepicker";
import ptBR from "date-fns/locale/pt-BR";
import "react-datepicker/dist/react-datepicker.css";
import { format } from 'date-fns';
registerLocale("ptBR", ptBR);


import axios from 'axios';

const CriarAtendimento = (props) => {

    const { tela } = props;

    const endpoint = import.meta.env.VITE_APP_ENDPOINT_API;
    const token = import.meta.env.VITE_APP_TOKEN;
    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG;

    const [loadsave, setLoadsave] = useState(false);
    const [validated, setValidated] = useState(false);
    const [toast, addToast] = useState();

    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');
    const [expiresAt, setExpiresAt] = useState('');
    const [listaAcolhidos, setListaAcolhidos] = useState([]);
    const [acolhidoSelecionado, setAcolhidoSelecionado] = useState('');
    const [listaColaboradores, setListaColaboradores] = useState([]);
    const [colaboradorSelecionado, setColaboradorSelecionado] = useState('');
    const [Loadpage ,setLoadpage ] = useState('');

    const [tokenConvite, setTokenConvite] = useState('');

    const toaster = useRef(null);

    const headers = {
        Accept: 'application/json',
        'Content-Type': 'multipart/form-data',
        Authorization: 'Bearer ' + token,
    };

    const config = {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
    };

    useEffect(() => {

        const fetchData = async () => {

            try {
                setLoadpage(true);

                const requests = [
                    axios.get(`${endpoint}/atendimento?atendimento=S`, config),
                    axios.get(`${endpoint}/colaborador?listagem=S`, config)
                ];

                const responses = await Promise.all(requests);

                let result_acolhido = responses[0];
                let result_colaborador = responses[1];

                setListaAcolhidos(result_acolhido.data.data);
                setListaColaboradores(result_colaborador.data.data);

                setLoadpage(false);

            } catch (error) {
                console.error("Error loading acolhidos:", error);
                setLoadpage(false);
            }
        };

        fetchData();

    }, []);

    const CompToast = (texto, color) => (
        <CToast
            autohide
            visible={true}
            color={color}
            delay={3000}
            className="text-white align-items-center"
        >
            <div className="d-flex">
                <CToastBody>{texto}</CToastBody>
                <CToastClose className="me-2 m-auto" white />
            </div>
        </CToast>
    );

    const salvar = (e) => {

        e.preventDefault();
        e.stopPropagation();

        setValidated(true);

        if (!e.currentTarget.checkValidity()) return;

        setLoadsave(true);

        const f = new FormData();

        [
            ['ate_id_acolhido', acolhidoSelecionado === 'novo' ? '' : acolhidoSelecionado],
            ['ate_id_col', colaboradorSelecionado],
            ['ate_existente', acolhidoSelecionado !== 'novo' && acolhidoSelecionado !== '' ? '1' : '0'],
            ['ate_nome', nome],
            ['ate_telefone', telefone],
            ['ate_expires_at', expiresAt ? format(expiresAt, 'yyyy-MM-dd HH:mm:ss') : ''],
        ].forEach(([key, value]) => f.append(key, value));

        axios.post(`${endpoint}/atendimento`, f, { headers })
            .then((r) => {

                const d = r.data;

                setTokenConvite(d.token ?? '');

                addToast(
                    CompToast(
                        d.mensagem || 'Atendimento criado com sucesso!',
                        'success'
                    )
                );

                setNome('');
                setTelefone('');
                setExpiresAt('');

            })
            .catch((e) => {
                console.error(e);
   
                const mensagem =
                    Object.values(e.response?.data?.errors || {}).flat()[0] ||
                    e.response?.data?.mensagem ||
                    'Erro ao criar atendimento.';

                addToast(CompToast(mensagem, 'danger'));
            })
            .finally(() => setLoadsave(false));
    };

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

    return (
        <div data-aos="zoom-in">

            <section id="atendimento-id" className="hero section light-background">
                <div
                    className="container section-title box-title mb-2"
                    data-aos="fade-up"
                >
                  <ImageHeader />
                </div>

                <div className="container">

                    <CToaster
                        className="p-3"
                        placement="middle-end"
                        push={toast}
                        ref={toaster}
                    />

                    <CCard>

                        <CCardHeader className="fundo_head">
                            <FontAwesomeIcon size="lg" icon={faPerson} />{' '}
                            Criar Atendimento Virtual
                        </CCardHeader>

                        <CCardBody>

                            <CForm
                                className="row g-3 needs-validation"
                                noValidate
                                id="form-atendimento"
                                onSubmit={salvar}
                                validated={validated}
                            >

                                <CRow className="mt-3">
                                    <CCol md={6} className="mb-3">
                                        <CFormSelect
                                            label="Selecionar Acolhido"
                                            value={acolhidoSelecionado}
                                            onChange={(e) => {
                                                const id = e.target.value;

                                                setAcolhidoSelecionado(id);

                                                if (id === 'novo' || id === '') {
                                                    setNome('');
                                                    setTelefone('');
                                                    return;
                                                }

                                                const acolhido = listaAcolhidos.find(
                                                    item => String(item.aco_id_aco) === id
                                                );

                                                if (acolhido) {
                                                    setNome(acolhido.aco_name);
                                                    setTelefone(acolhido.aco_telefone);
                                                }
                                            }}
                                        >
                                            <option value="">Selecione um acolhido</option>
                                            <option value="novo">Ainda não é acolhido</option>
                                            {listaAcolhidos.map(item => (
                                                <option key={item.aco_id_aco} value={item.aco_id_aco}>
                                                    {item.aco_name}
                                                </option>
                                            ))}


                                        </CFormSelect>
                                    </CCol>
                                      <CCol md={6} className="mb-3">
                                        <CFormSelect
                                            label="Selecionar Colaborador"
                                            value={colaboradorSelecionado}
                                            onChange={(e) => {
                                                setColaboradorSelecionado(e.target.value);
                                            }}
                                        >
                                            <option value="">Selecione um colaborador</option>

                                            {listaColaboradores.map(item => (
                                                <option key={item.col_id_col} value={item.col_id_col}>
                                                    {item.col_name}
                                                </option>
                                            ))}
                                        </CFormSelect>
                                    </CCol>
                                    <CCol md={6} className="mb-3">
                                        <CFormInput
                                            label="Nome do participante"
                                            value={nome}
                                            required
                                            maxLength={255}
                                            onChange={(e) => setNome(e.target.value)}
                                            feedbackInvalid="Informe o nome do participante."
                                        />
                                    </CCol>

                                    <CCol md={6} className="mb-3">
                                        <CFormInput
                                            label="Telefone / WhatsApp"
                                            value={telefone}
                                            required
                                            maxLength={30}
                                            onChange={(e) => setTelefone(e.target.value)}
                                            feedbackInvalid="Informe o telefone do participante."
                                        />
                                    </CCol>

                                    <CCol md={6} className="mb-3">
                                        <CFormLabel htmlFor="exampleFormControlInput1">Hora Início do Palestra</CFormLabel><br/>
                                        <DatePicker
                                            showYearDropdown
                                            showMonthDropdown
                                            peekNextMonth
                                            showTimeSelect
                                            dropdownMode="select"
                                            locale="ptBR"
                                            //dateFormat="dd/MM/yyyy"
                                            dateFormat="dd/MM/yyyy HH:mm"
                                            showIcon
                                            selected={expiresAt}
                                            timeIntervals={15}
                                            popperPlacement="bottom-start"
                                            calendarClassName="form-control"
                                            onChange={(date) => setExpiresAt(date)}
                                            />
                                            {
                                            validated && expiresAt == null
                                            ? (<div style={{color:'red',fontSize:'14px'}} id="data-addon1">A Hora de Início da Palestra deve ser prenchida </div>)
                                            : (<></>)
                                            }
                                        {/* <CFormInput
                                            type="datetime-local"
                                            label="Validade do convite"
                                            value={expiresAt}
                                            onChange={(e) => setExpiresAt(e.target.value)}
                                        /> */}
                                    </CCol>

                                </CRow>

                                <CCol md={12}>

                                    <CButton
                                        color="primary"
                                        type="submit"
                                        disabled={loadsave}
                                    >
                                        <FontAwesomeIcon size="lg" icon={faSave} />{' '}
                                        Criar Atendimento{' '}
                                        {loadsave ? <CSpinner size="sm" /> : ''}
                                    </CButton>

                                    {' '}

                                    <CButton
                                        color="warning"
                                        type="button"
                                        onClick={() => tela('AtendimentosAgendados')}
                                    >
                                        Listagem{' '}
                                        <FontAwesomeIcon size="lg" icon={faList} />
                                    </CButton>

                                </CCol>

                                {tokenConvite && (
                                    <CCol md={12} className="mt-4">
                                        <div className="alert alert-success">
                                            <strong>Convite criado!</strong>
                                            <p className="mb-1">
                                                Token de autorização:
                                            </p>
                                            <code>{tokenConvite}</code>
                                        </div>
                                    </CCol>
                                )}

                            </CForm>

                        </CCardBody>

                    </CCard>

                </div>

            </section>

        </div>
    );
};

export default CriarAtendimento;
