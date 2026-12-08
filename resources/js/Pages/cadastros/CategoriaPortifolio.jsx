import { React, useEffect, useState, useRef } from 'react';
import { CCard, CCardBody,CCardHeader,CCol,CButton,
  CForm, CFormCheck,CFormFeedback,CFormInput,CSpinner,CFormLabel,CInputGroup,
  CToaster,CToast,CToastBody,CToastClose,CInputGroupText,CFormSelect, CPlaceholder,
  CRow} from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {  faList,faPerson,faSave } from '@fortawesome/free-solid-svg-icons';
import { IMaskInput,IMaskMixin } from 'react-imask';
import axios from 'axios';




// The Main component receives props Fortedicimentod from the Laravel controller
const Campo = ({ label, value, setter, turvo, required = false, feedbackInvalid }) => (
    <CFormInput
        label={label}
        value={value}
        className={turvo}
        onChange={(e) => setter(e.target.value)}
        autoComplete={turvo === 'texto-turvo' ? 'off' : undefined}
        required={required}
        feedbackInvalid={required ? feedbackInvalid : undefined}
    />
);


const CategoriaPortifolio = (props) => {
    console.log(props.param)
    const { tela, param, emodal, atualiza, close} = props
    console.log('emodal:', emodal);
    console.log('tela:', tela);
    console.log('param:', param);
    console.log('atualiza:', atualiza);
    const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
    const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
    const token  = import.meta.env.VITE_APP_TOKEN
    const [validated, setValidated] = useState(false)
    const [loadpage, setLoadpage] = useState(false)
    const [loadsave, setLoadsave] = useState(false)
    const [estemural, setEstmural] =  useState(false)
    const [idcategoria, setIdcategoria] = useState(null)
    const [cadastro, setCadastro] = useState(null)
    const [descricao, setDescricao] = useState('')
    const [listamural, setListamural] = useState([])
    const [frommodal, seFrommodal] = useState(false)
    const [turvo,setTurvo] = useState('')
    const [toast, addToast] = useState()//toast
    const toaster = useRef(null)
    const [imagemAnimada, setImagemAnimada] = useState(null);


    if (typeof emodal !== 'undefined') {
       console.log('// tela is set')
    } else {
       console.log('// tela is not set')
    }

    const config = {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
    };

    useEffect(()=>{
    let data = formatDate(new Date());
    setCadastro(data)
    if( props.param != null){
       setLoadpage(true)
       axios
        .get(`${endpoint}/categoriaportifolio/${param}`, config)
        .then((result) => {
            setIdcategoria(result.data.data.cap_id_cap)
            setDescricao(result.data.data.cap_descricao)
            setCadastro(result.data.data.cap_created_at)
            setLoadpage(false)
        })
    } else {
       setLoadpage(false)
    }
   },[])

   const formatDate = (date) => {
        const d = String(date.getDate()).padStart(2, '0');
        const m = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const yyyy = date.getFullYear();

        const hh = String(date.getHours()).padStart(2, '0');
        const mi = String(date.getMinutes()).padStart(2, '0');
        const ss = String(date.getSeconds()).padStart(2, '0');

        return `${d}/${m}/${yyyy} ${hh}:${mi}:${ss}`;
  };

    //--> Exibe o Toast
    const CompToast = (texto, color, autohide) => {
        return (
          <CToast
            style={{borderRadius:'5px',color:'white'}}
            id="idtoast"
            autohide={autohide}
            visible={false}
            color={color}
            delay="3000"
            className="text-white align-items-center"
          >
            <div className="d-flex">
              <CToastBody style={{color:'white'}}>{texto}</CToastBody>
              <CToastClose className="me-2 m-auto" white />
            </div>
          </CToast>
        )
    }

    const salvar = (e) => {

        e.preventDefault();
        e.stopPropagation();

        setValidated(true);

        if (!e.currentTarget.checkValidity()) return;

        setLoadsave(true);

        const f = new FormData();

        [
          ['cap_descricao', descricao],
        ].forEach(([k, v]) => f.append(k, v));

        if (idcategoria != null) f.append('_method', 'put');

        (
            idcategoria == null
                ? axios.post(`${endpoint}/categoriaportifolio`, f, config)
                : axios.post(`${endpoint}/categoriaportifolio/${idcategoria}`, f, config)
        )
            // .then(() => {
            //     addToast(
            //         CompToast('Informações salvas com sucesso!', 'success')
            //     );

            //     setTimeout(() => tela('ListaCategoriaPortifolio'), 1000);
            // })
            .then(() => {
                    addToast(
                        CompToast('Informações salvas com sucesso!', 'success')
                    );

                    if (emodal === true) {
                        atualiza(prev => prev + 1);
                        close()
                    } else {
                        setTimeout(() => tela('ListaCategoriaPortifolio'), 1000);
                    }
            })
            .catch(console.error)
            .finally(() => setLoadsave(false));
   };

   const ImageHeader = () =>{
        return(
           <div style={{position:'relative',top:'4px'}}>
           <img class="img-fluid" style={{borderRadius:'5px'}} src={imagem+'telas/logoheadercadastro.png'}/>
           <div style={{fontSize:'22px',position:'relative',left:'-56px',top:'-34px',color:'white',fontWeight:'bold'}}>Categoria Portifólio</div>
           </div>
       )
     }

     return (
       <div data-aos="zoom-in">
           <section id="hero" class="hero section light-background">
                <div class="container section-title box-title mb-2" data-aos="fade-up">
                    <ImageHeader/>
                </div>
                <div class="container">
                        <CToaster className="p-3" placement="middle-end" push={toast} ref={toaster} />
                        <CCard className='card_bottom'>
                           <CCardHeader className="fundo_head"><FontAwesomeIcon size="lg" icon={faPerson} />&nbsp;Cadastro de Categoria de Portifólio</CCardHeader>
                           <CCardBody>
                                <CForm
                                   className="row g-3 needs-validation"
                                   noValidate
                                   id="form-infassefrak"
                                   onSubmit={salvar}
                                   validated={validated}
                                >
                                <CRow className={`mt-3 ${turvo}`}>
                                    <CCol md={12} className={`${turvo} mb-3`}>
                                        <Campo
                                           label="Nome descricao"
                                           value={descricao}
                                           setter={setDescricao}
                                           required={true}
                                           feedbackInvalid="A descricao deve ser informada"
                                         />
                                    </CCol>
                                    <CCol md={12} className={`${turvo} mb-3`}>
                                        <Campo label="Cadastro" value={cadastro} setter={setCadastro} />
                                    </CCol>
                                </CRow>
                                <CCol>
                                    <CButton color="primary" type="submit">
                                        <FontAwesomeIcon size="lg" icon={faSave} />{' '}
                                        Salvar {loadsave ? <CSpinner size="sm" /> : ''}
                                    </CButton>
                                    {' '}
                                    {typeof emodal === 'undefined' && (
                                        <CButton color="warning" type="button" onClick={() => tela('ListaCategoriaPortifolio')}>
                                            Listagem <FontAwesomeIcon size="lg" icon={faList} />
                                        </CButton>
                                    )}
                                </CCol>
                                </CForm>

                          </CCardBody>
                        </CCard>
                </div>
            </section>
        </div>
    )
}

export default CategoriaPortifolio
