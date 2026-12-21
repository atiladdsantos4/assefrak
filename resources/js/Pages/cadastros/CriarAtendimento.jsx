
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
    CFormLabel,
    CPlaceholder,
    CFormFeedback
} from '@coreui/react';
import { IMaskInput,IMaskMixin } from 'react-imask';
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

    const { tela, param } = props;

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
    const [idatendimento, setIdatendimento] = useState(null);
    const [acolhidoSelecionado, setAcolhidoSelecionado] = useState('');
    const [listaColaboradores, setListaColaboradores] = useState([]);
    const [colaboradorSelecionado, setColaboradorSelecionado] = useState('');
    const [loadpage ,setLoadpage ] = useState('');

    const [tokenConvite, setTokenConvite] = useState('');

    const toaster = useRef(null);
    const style_placeholder = {paddingBottom:'15px'}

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

        if( param == null ){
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
        } else {
            const fetchData = async () => {

                try {
                    setLoadpage(true);

                    const requests = [
                        axios.get(`${endpoint}/atendimento?atendimento=S`, config),
                        axios.get(`${endpoint}/colaborador?listagem=S`, config),
                        axios.get(`${endpoint}/atendimento/${param}`, config)
                    ];

                    const responses = await Promise.all(requests);

                    let result_acolhido = responses[0];
                    let result_colaborador = responses[1];
                    let result_atend = responses[2];

                    setListaAcolhidos(result_acolhido.data.data);
                    setListaColaboradores(result_colaborador.data.data);
                    setIdatendimento(result_atend.data.data.ate_id)
                    setAcolhidoSelecionado( String(result_atend.data.data.ate_id_acolhido ?? ''))
                    setColaboradorSelecionado(result_atend.data.data.ate_id_col)
                    setNome(result_atend.data.data.ate_nome)
                    setTelefone(result_atend.data.data.ate_telefone)
                    setExpiresAt(new Date(result_atend.data.data.ate_expires_at_format))
                    setLoadpage(false);

                } catch (error) {
                    console.error("Error loading acolhidos:", error);
                    setLoadpage(false);
                }
            };

            fetchData();
        }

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

    const CelularInput = (props) => {
          const [value, setValue] = useState(props.telefone)
            return (
                <IMaskInput
                    className="form-control"
                    mask='(00)00000-0000' // Define o tipo da máscara como numérico
                    signed={false} // Se permite números negativos
                    // Captura o valor aceito (pode ser unmasked ou typed)
                    onAccept={(value, mask) => {
                       setValue(value);
                    }}
                    //onBlur = {(e)=>handleBlur(e,'desconto')}
                    onBlur = {()=>setTelefone(value)}
                    defaultValue={value}
                    placeholder="(00)00000-0000"
                    required
                    feedbackInvalid="Informe o telefone do participante."
                />
            );
   }


    // const salvar = (e) => {

    //     e.preventDefault();
    //     e.stopPropagation();

    //     setValidated(true);

    //     if (!e.currentTarget.checkValidity()) return;

    //     setLoadsave(true);

    //     const f = new FormData();

    //     [
    //         ['ate_id_acolhido', acolhidoSelecionado === 'novo' ? '' : acolhidoSelecionado],
    //         ['ate_id_col', colaboradorSelecionado],
    //         ['ate_existente', acolhidoSelecionado !== 'novo' && acolhidoSelecionado !== '' ? '1' : '0'],
    //         ['ate_nome', nome],
    //         ['ate_telefone', telefone],
    //         ['ate_expires_at', expiresAt ? format(expiresAt, 'yyyy-MM-dd HH:mm:ss') : ''],
    //     ].forEach(([key, value]) => f.append(key, value));

    //     axios.post(`${endpoint}/atendimento`, f, { headers })
    //         .then((r) => {

    //             const d = r.data;

    //             setTokenConvite(d.token ?? '');

    //             addToast(
    //                 CompToast(
    //                     d.mensagem || 'Atendimento criado com sucesso!',
    //                     'success'
    //                 )
    //             );

    //             setNome('');
    //             setTelefone('');
    //             setExpiresAt('');

    //         })
    //         .catch((e) => {
    //             console.error(e);

    //             const mensagem =
    //                 Object.values(e.response?.data?.errors || {}).flat()[0] ||
    //                 e.response?.data?.mensagem ||
    //                 'Erro ao criar atendimento.';

    //             addToast(CompToast(mensagem, 'danger'));
    //         })
    //         .finally(() => setLoadsave(false));
    // };

    const salvar = (e) => {

        e.preventDefault();
        e.stopPropagation();

        setValidated(true);

        if (!e.currentTarget.checkValidity()) return;

        setLoadsave(true);

        const editando = idatendimento != null;

        const f = new FormData();

        [
            ['ate_id_acolhido', acolhidoSelecionado === 'novo' ? '' : acolhidoSelecionado],
            ['ate_id_col', colaboradorSelecionado],
            ['ate_existente', acolhidoSelecionado !== 'novo' && acolhidoSelecionado !== '' ? '1' : '0'],
            ['ate_nome', nome],
            ['ate_telefone', telefone],
            ['ate_expires_at', expiresAt ? format(expiresAt, 'yyyy-MM-dd HH:mm:ss') : ''],
        ].forEach(([key, value]) => f.append(key, value));

        // Laravel method spoofing for multipart FormData
        if (editando) {
            f.append('_method', 'PUT');
        }

        const url = editando
            ? `${endpoint}/atendimento/${idatendimento}`
            : `${endpoint}/atendimento`;

        axios.post(url, f, { headers })
            .then((r) => {

                const d = r.data;

                if (d.token) {
                    setTokenConvite(d.token);
                }

                addToast(
                    CompToast(
                        d.mensagem || (
                            editando
                                ? 'Atendimento atualizado com sucesso!'
                                : 'Atendimento criado com sucesso!'
                        ),
                        'success'
                    )
                );



                // Clear fields only after creating
                if (editando) {
                    setTimeout(() => {
                       tela('AtendimentosAgendados');
                    }, 2000);
                } else {
                    setNome('');
                    setTelefone('');
                    setExpiresAt('');
                }

            })
            .catch((e) => {
                console.error(e);

                const mensagem =
                    Object.values(e.response?.data?.errors || {}).flat()[0] ||
                    e.response?.data?.mensagem ||
                    `Erro ao ${editando ? 'atualizar' : 'criar'} atendimento.`;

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
                                        { loadpage
                                          ? (<div style={style_placeholder}><CPlaceholder className='grad68full' xs={12} size="lg"/></div>)
                                        : (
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
                                            {listaAcolhidos.map(item =>(
                                                 <option key={item.aco_id_aco} value={item.aco_id_aco}>
                                                     {item.aco_name}
                                                 </option>
                                            ))}


                                        </CFormSelect>)}
                                    </CCol>
                                      <CCol md={6} className="mb-3">
                                        { loadpage
                                          ? (<div style={style_placeholder}><CPlaceholder className='grad68full' xs={12} size="lg"/></div>)
                                        : (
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
                                        </CFormSelect>)}
                                    </CCol>
                                    <CCol md={6} className="mb-3">
                                        { loadpage
                                          ? (<div style={style_placeholder}><CPlaceholder className='grad68full' xs={12} size="lg"/></div>)
                                        : (
                                        <CFormInput
                                            label="Nome do participante"
                                            value={nome}
                                            required
                                            maxLength={255}
                                            onChange={(e) => setNome(e.target.value)}
                                            feedbackInvalid="Informe o nome do participante."
                                        />)}
                                    </CCol>

                                    <CCol md={6} className="mb-3">
                                        { loadpage
                                          ? (<div style={style_placeholder}><CPlaceholder className='grad68full' xs={12} size="lg"/></div>)
                                        : (
                                           <>
                                           <CFormLabel htmlFor="exampleForm">Telefone / WhatsApp</CFormLabel>
                                           <CelularInput telefone={telefone}/>
                                           <CFormFeedback invalid>{'Digite o Telefone do Acolhido'}</CFormFeedback>
                                        {/* // <CFormInput
                                        //     label="Telefone / WhatsApp"
                                        //     value={telefone}
                                        //     required
                                        //     maxLength={30}
                                        //     onChange={(e) => setTelefone(e.target.value)}
                                        //     feedbackInvalid="Informe o telefone do participante."
                                        // /> */}
                                           </>
                                        )}
                                    </CCol>

                                    <CCol md={6} className="mb-3">
                                        { loadpage
                                          ? (<div style={style_placeholder}><CPlaceholder className='grad68full' xs={12} size="lg"/></div>)
                                        : (<>
                                        <CFormLabel htmlFor="exampleFormControlInput1">Data Expiração Atendimento</CFormLabel><br/>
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
                                            </>)}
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
