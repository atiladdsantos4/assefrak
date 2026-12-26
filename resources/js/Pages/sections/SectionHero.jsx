
import { useEffect, useState } from 'react';
import { CPopover, CButton, CFormSelect, CSpinner  } from '@coreui/react';
import axios from 'axios';
import ModalExibe from '../componentes/ModalExibe';
import echo from '../../echo';


const SectionHero = (props) => {
    const { mudatela,openmodal,dados } = props;
    const endpoint = import.meta.env.VITE_APP_ENDPOINT_API;
    const token = import.meta.env.VITE_APP_TOKEN;
    const [role, setRole] = useState('acolhido');
    const [codigoAcesso, setCodigoAcesso] = useState('');
    const [colaboradores, setColaboradores] = useState([]);
    const [loadingColaboradores, setLoadingColaboradores] = useState(false);
    const [exibeColaboradores, setExibeColaboradores] = useState(false);
    const [loadColaboradores, setLoadColaboradores] = useState(false);
    const [colaboradorSelecionado, setColaboradorSelecionado] = useState('');
    const [popoverVisible, setPopoverVisible] = useState(false);
    const [atendimentos, setAtendimentos] = useState([]);
    const [atendimentoSelecionado, setAtendimentoSelecionado] = useState('');
    const [entrevistaAutorizada, setEntrevistaAutorizada] = useState(false);
    //modal senha
    const [openmodalsenha, setOpenmodalsenha] = useState(false);

    const theme_dark = import.meta.env.VITE_APP_THEME_DARK;
    const theme_light = import.meta.env.VITE_APP_THEME_LIGHT;
    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG;


    const config = {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
    };

    useEffect(() => {
        const handleResize = () => {
            const viewportWidth = window.innerWidth;
            mudatela(viewportWidth);
            console.log('largura' + viewportWidth);

            let obj = null;
            if (!obj) return;
            if (viewportWidth < 700) {
                obj = document.getElementById('btn-app');
                obj.href = "https://api.whatsapp.com/send/?phone=+5571987507658&text=Quero mais infomações&type=phone_number&app_absent=0";
            } else {
                obj = document.getElementById('btn-app');
                obj.href = "https://web.whatsapp.com/send?phone=+5571987507658&text=Olá";
                obj.target = "_blank";
            }
        };
        handleResize();
        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
    }, []);


    useEffect(() => {
        if (!exibeColaboradores || loadColaboradores) return;
         setLoadingColaboradores(true);

        axios.get(`${endpoint}/colaborador?listagem=S&atendimento=S`, config)
            .then((response) => {
                console.log('COLABORADORES:', response.data.data);
                console.log('IS ARRAY:', Array.isArray(response.data.data));
                setColaboradores(response.data.data);
                setLoadColaboradores(true);
                setLoadingColaboradores(false);
            });
    }, [exibeColaboradores, loadColaboradores]);

   useEffect(() => {
        const channel = echo.channel('atendimentos');

        channel.listen('.AtendimentoCriado', (event) => {
            console.log('Novo atendimento:', event.ate_id);
            setLoadColaboradores(false);
        });

        channel.listen('.AtendimentoAtualizado', (event) => {
            console.log('Atendimento atualizado:', event.ate_id);
            setLoadColaboradores(false);
        });

        return () => {
            echo.leaveChannel('atendimentos');
        };
    }, []);

    const continuarAtendimento = () => {
        if (role === 'colaborador') {
            // Next step: collaborator selection
            setPopoverVisible(false);
            openmodal(true);
            console.log('Colaborador selecionado');
            return;
        }

        if (role === 'acolhido') {
            // Next step: validate authorization token
            console.log('Validar código:', token);
        }
   };

    return (
        <>
        <ModalExibe
            open={openmodalsenha}
            close={(e)=>setOpenmodalsenha(false)}
            onSuccess={() => {
                setEntrevistaAutorizada(true);
                setPopoverVisible(true);
            }}
        />
        <section id="hero" className="hero section light-background">

            <div className="container">

                <div className="row">
                    <div className="col-12" data-aos="fade-down">
                        <div className="hero-header">
                            <h1>
                                Para o coração que está cansado a
                                <span className="highlight"> Assefrak</span>
                                {' '}é o hospital de sua Alma
                            </h1>
                        </div>
                    </div>
                </div>

                <div className="row g-4 mt-4 align-items-stretch">

                    {/* Image and statistics */}
                    <div className="col-lg-7" data-aos="fade-up" data-aos-delay="100">
                        <div className="media-block hero-media">
                            <img
                                src={imagem + 'preces.png'}
                                alt="Reunião de Preces e Irradiações da Assefrak"
                                className="img-fluid"
                            />

                            <div className="overlay-content">
                                <div className="stats-item">
                                    <span className="number">6000+</span>
                                    <span className="label">Pessoas Acolhidas</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Information and actions */}
                    <div className="col-lg-5" data-aos="fade-up" data-aos-delay="200">
                        <div className="info-block hero-info">

                            <p className="lead-text">
                                Seu coração está cansado? O centro espírita é um hospital
                                de almas. Oferecemos atendimento fraterno, passes e
                                tratamento espiritual e escuta amiga para aliviar suas
                                dores com muito amor e respeito. Venha receber um
                                abraço espiritual.
                            </p>

                            <ul className="feature-list">
                                <li><i className="bi bi-check-circle-fill"></i> Atendimento Fraterno</li>
                                <li><i className="bi bi-check-circle-fill"></i> Passes Magnéticos</li>
                                <li><i className="bi bi-check-circle-fill"></i> Passes Espirituais</li>
                                <li><i className="bi bi-check-circle-fill"></i> Reuniões Doutrinárias</li>
                            </ul>

                                    <div id="idatendimento" className="action-row d-flex align-items-center flex-wrap gap-2">

                                        <a href="#services" className="btn-get-started">
                                            Ver Serviços
                                        </a>

                                        <a href="" id="btn-app" className="btn-contact">
                                            <i className="bi bi-whatsapp" style={{ color: 'green' }}></i>
                                            <span>Marque uma Visita</span>
                                        </a>

                                    {/* <button
                                        type="button"
                                        className="btn-get-started"
                                        onClick={() => openmodal(true)}
                                    >
                                        <i className="bi bi-camera-video me-2"></i>
                                        Entrevista
                                    </button> */}

                                    <CPopover
                                        visible={popoverVisible}
                                        onShow={() => setPopoverVisible(true)}
                                        onHide={() => setPopoverVisible(false)}
                                        title="Atendimento Virtual"
                                        content={
                                            <div className="p-2">

                                                <div className="d-flex gap-4 mb-3">

                                                    <label className="form-check">
                                                        <input
                                                            type="radio"
                                                            className="form-check-input"
                                                            name="attendanceRole"
                                                            value="colaborador"
                                                            checked={role === 'colaborador'}
                                                            onChange={() => {
                                                                setRole('colaborador');
                                                                setCodigoAcesso('');
                                                                setExibeColaboradores(true);
                                                            }}
                                                        />
                                                        <span className="form-check-label">
                                                            Colaborador
                                                        </span>
                                                    </label>

                                                    <label className="form-check">
                                                        <input
                                                            type="radio"
                                                            className="form-check-input"
                                                            name="attendanceRole"
                                                            value="acolhido"
                                                            checked={role === 'acolhido'}
                                                            onChange={() => {
                                                                setRole('acolhido');
                                                                setExibeColaboradores(false);
                                                            }}
                                                        />
                                                        <span className="form-check-label">
                                                            Acolhido
                                                        </span>
                                                    </label>

                                                </div>
                                                {role === 'colaborador' && exibeColaboradores && (
                                                    <div className="mb-3">
                                                        <label className="form-label">Selecione o colaborador</label>

                                                        {loadingColaboradores ? (
                                                            <div className="text-center p-2">
                                                                <CSpinner size="sm" color="primary" />
                                                                <span className="ms-2">Carregando colaboradores...</span>
                                                            </div>
                                                        ) : (
                                                            <CFormSelect
                                                                size="sm"
                                                                value={colaboradorSelecionado}
                                                                onChange={(e) => {
                                                                    const id = e.target.value;

                                                                    setColaboradorSelecionado(id);
                                                                    setAtendimentoSelecionado('');
                                                                    setAtendimentos([]);
                                                                    dados(null);

                                                                    const colaborador = colaboradores.find(
                                                                        (item) => String(item.col_id_col) === id
                                                                    );

                                                                    setAtendimentos(colaborador?.col_atendimentos || []);
                                                                }}
                                                                options={[
                                                                    { label: 'Selecione...', value: '' },
                                                                    ...colaboradores.map((item) => ({
                                                                        label: item.col_name,
                                                                        value: String(item.col_id_col)
                                                                    }))
                                                                ]}
                                                            />
                                                        )}
                                                        {colaboradorSelecionado && (
                                                            <div className="mb-3">
                                                                <label className="form-label">
                                                                    Selecione o atendimento
                                                                </label>

                                                                <CFormSelect
                                                                    size="sm"
                                                                    value={atendimentoSelecionado}
                                                                    onChange={(e) => {

                                                                        const id = e.target.value;

                                                                        setAtendimentoSelecionado(id);

                                                                        const atendimento = atendimentos.find(
                                                                            (item) => String(item.ate_id) === id
                                                                        );
                                                                        dados(atendimento
                                                                            ? { ...atendimento, tipoParticipante: 'colaborador' }
                                                                            : null
                                                                        );

                                                                      console.log('ATENDIMENTO SELECIONADO:', atendimento);
                                                                    }}
                                                                    options={[
                                                                        { label: 'Selecione...', value: '' },
                                                                        ...atendimentos.map((item) => ({
                                                                            label: item.ate_nome,
                                                                            value: String(item.ate_id)
                                                                        }))
                                                                    ]}
                                                                />
                                                            </div>
                                                        )}
                                                </div>
                                                )}
                                                {role === 'acolhido' && (
                                                    <div className="mb-3">
                                                        <label className="form-label">
                                                            Código de autorização
                                                        </label>

                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            value={codigoAcesso}
                                                            onChange={(e) => setCodigoAcesso(e.target.value)}
                                                            placeholder="Informe o código recebido"
                                                        />
                                                    </div>
                                                )}

                                                <button
                                                    type="button"
                                                    className="btn btn-primary w-100"
                                                    disabled={
                                                        (role === 'colaborador' &&
                                                            (!colaboradorSelecionado || !atendimentoSelecionado)) ||
                                                        (role === 'acolhido' && !codigoAcesso.trim())
                                                    }
                                                    onClick={continuarAtendimento}
                                                >
                                                    Continuar
                                                </button>

                                            </div>
                                        }
                                        placement="bottom"
                                        trigger="manual"
                                    >
                                        <button
                                            type="button"
                                            className="btn-get-started"
                                            onClick={() => {
                                                if (entrevistaAutorizada) {
                                                    setPopoverVisible(prev => !prev);
                                                } else {
                                                    setOpenmodalsenha(true);
                                                }
                                            }}
                                        >
                                            <i className="bi bi-camera-video me-2"></i>
                                            Entrevista
                                        </button>
                                    </CPopover>

                                </div>

                                {/* <VideoModal
                                    open={openVideo}
                                    close={() => setOpenVideo(false)}
                                /> */}
                       </div>
                    </div>

                </div>
            </div>
        </section>
        </>
    );
};

export default SectionHero;
