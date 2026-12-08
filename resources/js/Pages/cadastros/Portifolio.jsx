import { React, useEffect, useState, useRef } from 'react';
import { CCard, CCardBody,CCardHeader,CCol,CButton,
  CForm, CFormCheck,CFormFeedback,CFormInput,CSpinner,CFormLabel,CInputGroup,
  CToaster,CToast,CToastBody,CToastClose,CInputGroupText,CFormSelect, CPlaceholder,
  CRow,CContainer,
  CBadge} from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {  faList, faPerson, faSave, faArrowAltCircleDown, faCircleXmark, faNewspaper   } from '@fortawesome/free-solid-svg-icons';
import { IMaskInput,IMaskMixin } from 'react-imask';
import axios from 'axios';
import ModalCategoria from '../componentes/ModalCategoria';

const Portifolio = (props) => {
  console.log(props.param)
  const { tela,param } = props
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
  const token  = import.meta.env.VITE_APP_TOKEN
  const [validated, setValidated] = useState(false)
  const [loadpage, setLoadpage] = useState(false)
  const [loadsave, setLoadsave] = useState(false)
  const [loadcat, setLoadcat] = useState(false)
  const [atualizacategoria, setAtualizacategoria] = useState(false)
  const [estemural, setEstmural] =  useState(false)
  const [openmodal, setOpenmodal] =  useState(false)
  const [idmural, setIdmural] = useState(null)
  const [nomemural, setNomemural] = useState(null)
  const [categoria, setCategoria] = useState(null)
  const [descricaocategoria, setDescricaoCategoria] = useState(null)
  const [listamural, setListamural] = useState([])
  const [listacategoria, setListacategoria] = useState([])
  const [turvo,setTurvo] = useState('')
  const [toast, addToast] = useState()//toast
  const toaster = useRef(null)
  const [imagemAnimada, setImagemAnimada] = useState(null);
  const style_placeholder = {paddingBottom:'15px'}
  const primeiraExecucao = useRef(true);

  const config = {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
  };



useEffect(()=>{
    console.log('parametro:'+props.estadovalor)
    console.log('parametro_col:'+props.param)
    if( props.param != null){
        const fetchData = async () =>{
           try {
                setLoadpage(true)
                const requests = [
                    axios.get(`${endpoint}/categoriaportifolio?listagem=S`, config),
                    axios.get(`${endpoint}/portifolio/${param}`, config),
                 ]

                const responses = await Promise.all(requests);
                let result_categoria = responses[0]
                let result_por = responses[1]
                let lista = result_por.data.data.por_lista.meta
                console.log(lista)
                let categorias = result_categoria.data.data;
                setListamural(
                    lista.map(item => ({
                        ...item,
                        estilo: { maxWidth: '100%',maxHeight: '300px', objectFit: 'contain'},
                        aumenta:false
                    }))
                    //result_mural.data.data.mur_lista.meta
                )

                setListacategoria([
                    { cap_id_cap: '', cap_descricao: 'Selecione a categoria' },
                    ...categorias
                ]);

                setCategoria(String(result_por.data.data.por_id_cap));
                   const categoriaSelecionada = categorias.find(
                   item => String(item.cap_id_cap) === String(result_por.data.data.por_id_cap)
                );

                setDescricaoCategoria(
                    categoriaSelecionada?.cap_descricao.toLocaleLowerCase('pt-BR') ?? ''
                );

                //lista Portifolio
                setIdmural(result_por.data.data.por_id_por)
                //setNomemural(result_mural.data.data.mur_nome)
                //setListamural(result_mural.data.data.mur_lista.meta)
                setLoadpage(false)
            }
            catch (error) {
                console.error("One of the requests failed", error);
            }
        }
        fetchData()
    } else {
       const fetchData = async () =>{
           try {
                setLoadpage(true)
                const requests = [
                    axios.get(`${endpoint}/categoriaportifolio?listagem=S`, config),
                 ]

                const responses = await Promise.all(requests);
                let result_categoria = responses[0]
                let lista = result_categoria.data.data
                setListacategoria([
                    { cap_id_cap: '', cap_descricao: 'Selecione a categoria' },
                    ...lista.map(item => ({
                        ...item,
                    }))
                ])
                /*
                lista.map(item => ({
                        ...item,
                        mur_nome: Portifolio.mur_nome
                    }))
                */

                //lista Portifolio
                setIdmural(result_categoria.data.data.mur_id_mur)
                setNomemural(result_categoria.data.data.mur_nome)
                //setListamural(result_mural.data.data.mur_lista.meta)
                setLoadpage(false)
            }
            catch (error) {
                console.error("One of the requests failed", error);
            }
        }
        fetchData()
    }
},[])

useEffect(() =>{

    if (primeiraExecucao.current) {
        primeiraExecucao.current = false;
        return;
    }

    setLoadcat(true)
    axios.get(`${endpoint}/categoriaportifolio?listagem=S`, config)
    .then((result) => {
        let lista = result.data.data
        setListacategoria([
                { cap_id_cap: '', cap_descricao: 'Selecione a categoria' },
                ...lista.map(item => ({
                ...item,
            }))
        ])
        setLoadcat(false)
     })

},[atualizacategoria])

/*
        let lista  = MontaJsonMural()
          setLoadsave(true)
          const formData = new FormData()
          formData.append('por_id_cap', categoria)
          formData.append('por_ativo', 1)
          formData.append('por_lista', lista)
*/

const deleteImage = (id) =>{
    //let lista  = MontaJsonMural()
    const lista = MontaJsonMural(
        listamural.filter(item => item.id !== id)
    );
    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('item_id', id);
    formData.append('por_lista', lista)
    formData.append('delete_images', true);
        axios.post(`${endpoint}/portifolio/${idmural}`, formData, config)
        .then(() => {
            setListamural(prevItems =>
                prevItems.map(item =>
                    item.id === id
                        ? {
                            ...item,
                            load_exclui: false,
                            exclui: true
                        }
                        : item
                )
            );
            addToast(CompToast('Imagem excluida com sucesso!', 'success'));
            setTimeout(() => {
                  document.getElementById('idtoast').classList.remove('show')
                  document.getElementById('idtoast').remove()
             }, 2000)
             return;
        })

}

const scrollToId = (id) => {
       const element = document.getElementById(id);
       if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
       }
};

const getLastIndexMural = (listamural) => {
    //console.log(listamural)
    if (listamural.length === 0) return 0;
    let index = Math.max(...listamural.map(item => item.id)) + 1
    //console.log(index)
    return index;
};

const getLastPosMural = (listamural) => {
    //console.log(listamural)
    if (listamural.length === 0) return 0;
    let index = Math.max(...listamural.map(item => item.posicao)) + 1
    //console.log(index)
    return index;
};


  const NovoMural = (event) => {
    let obj = {
        id: getLastIndexMural(listamural),
        posicao:getLastPosMural(listamural),
        nome: '',
        path:'',
        imagesaved:false,
        exibe_mural:false,
        exibe: true,
        exclui: false
    };

    setListamural(prevItems => [...prevItems, obj]);
    console.log(listamural)
    setEstmural(!estemural);
    scrollToId('idlista')
  };

  const MontaJsonMural = (lista = listamural) => {

    const meta = lista
        .filter(item => item.exibe === true)
        .map((item, index) => ({
            ...item,
            id: index + 1,
            categoria:descricaocategoria,
            posicao:item.posicao,
            nome: item.nome,
            path: item.path,
            file:item.file,
            exibe_mural: item.exibe_mural,
            exibe: true,
            load_exibe: false,
            exclui: false,
            load_exclui:false
        }));

    const objfinal = {
        meta: meta
    };

    console.log(JSON.stringify(objfinal));

    return JSON.stringify(objfinal);
  };

   const CompCheck = ({id, checked}) =>{

    function Muda(ck){
        setListamural(prevItems =>
            prevItems.map(item =>
                item.id === id
                    ? { ...item, exibe: ck, load_exibe: true }
                    : item
            )
        );

        const formData = new FormData();

        formData.append('_method', 'PUT');
        formData.append('item_id', id);
        formData.append('exibe', ck);
         axios.post(`${endpoint}/portifolio/1`, formData, config)
            .then(() => {
                setListamural(prevItems =>
                    prevItems.map(item =>
                        item.id === id
                            ? { ...item, load_exibe: false }
                            : item
                    )
                );
            })


     }
     return(
         <CFormCheck
            inline
            name="flexRadioDefault"
            id="flexRadioDefault2"
            label=""
            checked={checked}
            onChange={(e) => Muda(e.target.checked)}
        />
     )
  }

  const expande = (event, id) => {
    setImagemAnimada(id);

    setListamural(prevItems =>
        prevItems.map(item => {
            if (item.id !== id) return item;

            const aumenta = !item.aumenta;

            return {
                ...item,
                aumenta,
                estilo: aumenta
                    ? { maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }
                    : { maxWidth: '100%', maxHeight: '300px', objectFit: 'contain' }
            };
        })
    );
};

  const ItemMural = ({ est, listamural, setListamural }) => {

      return (
          listamural
              .filter((item) => item.exclui === false)
              .map((item, index) => {
                  return (
                      <CRow key={item.id} className='mb-2 align-items-start'>

                          <CCol md={2}>
                              <CampoPosicao
                                  id={item.id}
                                  texto={item.posicao}
                                  setListamural={setListamural}
                                  lista={listamural}
                              />
                          </CCol>
                          <CCol md={3}>
                              <CampoImagem
                                  id={item.id}
                                  texto={item.path}
                                  setListamural={setListamural}
                                  lista={listamural}
                              />
                              {item.file  instanceof File ? <CBadge color="primary">{item.nome}&nbsp;<FontAwesomeIcon onClick={()=>removeImage(item.id,setListamural)} style={{cursor:'pointer'}} icon={faCircleXmark}/></CBadge> : <></>}
                          </CCol>
                          <CCol md={2} style={{position:'relative',top:'13px'}} className='mt-4'>
                              <CompCheck
                                  id={item.id}
                                  checked={item.exibe}
                              />&nbsp;
                              {item.load_exibe
                                ? <CSpinner size="sm" />
                                : item.exibe
                                    ? <CBadge color="primary">Exibe</CBadge>
                                    : <CBadge color="danger">Bloqueado</CBadge>
                              }
                          </CCol>
                          <CCol md={4} className="d-flex justify-content-center align-items-center mb-3">
                            <div
                                //data-aos="zoom-in"
                                //data-aos-duration="700"
                                data-aos={imagemAnimada === item.id ? "zoom-in" : undefined}
                                style={{
                                    border: '2px solid #007bff',
                                    padding: '6px',
                                    borderRadius: '5px',
                                    position: 'relative',
                                    zIndex: item.aumenta ? 10 : 1
                                }}
                            >
                                {item.file && (
                                    <img
                                        src={
                                            item.file instanceof File
                                                ? URL.createObjectURL(item.file)
                                                : `${imagem}/${item.path}`
                                        }
                                        alt={item.nome}
                                        style={{
                                            ...item.estilo,
                                            maxWidth: item.aumenta ? '600px' : '100%',
                                            maxHeight: item.aumenta ? '80vh' : 'auto',
                                            height: 'auto',
                                            objectFit: 'contain',
                                            cursor: 'pointer',
                                            transition: 'all 0.3s ease'
                                        }}
                                        onClick={(e) => expande(e, item.id)}
                                    />
                                )}
                             </div>
                          </CCol>
                          <CCol
                                md={1}
                                className="mt-5"
                                style={{ position: 'relative', top: '-10px' }}
                            >
                                {item.load_exclui ? (
                                    <CSpinner
                                        size="sm"
                                        color="danger"
                                    />
                                ) : (
                                    <FontAwesomeIcon
                                        style={{
                                            color: 'red',
                                            cursor: 'pointer'
                                        }}
                                        size="sm"
                                        icon={faCircleXmark}
                                        onClick={(e) => RemoveItemMural(e, setListamural, item.id)}
                                    />
                                )}
                            </CCol>

                      </CRow>
                  );
              })
      );
  };

  const CampoPosicao = ({ id, texto, setListamural, lista, turvo }) => {
    // console.log(id)
    // console.log(texto)
    const Muda = (valor) => {
        setListamural(prevItems =>
            prevItems.map(item =>
                item.id === id
                    ? { ...item, posicao: valor }
                    : item
            )
        );
    };

     return (
         <CFormInput
             label="Posição Slide"
             size="sm"
             type="number"
             min="1"
             max="30"
             value={texto}
             onChange={(e) => Muda(e.target.value)}
             autoComplete={turvo === 'texto-turvo' ? 'off' : undefined}
         />
     );
 };

 const CampoImagem = ({ id, texto, setListamural, lista, turvo }) => {
    // console.log(id)
    // console.log(texto)
    const Muda = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setListamural(prevItems =>
                prevItems.map(item =>
                    item.id === id
                        ? {
                            ...item,
                            path: 'portifolio/'+descricaocategoria+'/'+event.target.files[0].name,
                            nome: event.target.files[0].name,
                            file:file
                        }
                        : item
                )
            );
        }
    };

     return (
         <CFormInput
             label="Imagem Slide"
             size="sm"
             type="file"
             onChange={(e) => Muda(e)}
             autoComplete={turvo === 'texto-turvo' ? 'off' : undefined}
         />
     );
 };

 const RemoveItemMural = (event, setListamural, id) => {

    const excluiImagem = listamural.filter(
       item => item.id === id && item.imagesaved === false
    );
    console.log(excluiImagem);

    if(excluiImagem.length == 0){
       setListamural(prevItems =>
            prevItems.map(item =>
                item.id === id
                    ? { ...item, load_exclui: true }
                    : item
            )
       );
       deleteImage(id)
    } else {
        setListamural(prevItems =>
            prevItems.map(item =>
                item.id === id ? { ...item, exclui: true } : item
            )
        );
    }

 };

 const removeImage = (id,setListamural) => {

    setListamural(prevItems =>
         prevItems.map(item =>
            item.id === id
                ? {
                    ...item,
                    path: '',
                    nome: '',
                    file:null
                }
                : item
         )
    );

};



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

  const CompCategoria = () =>{
    return(
        listacategoria.map((item,index)=>{
        return(
            <option key={index} value={item.cap_id_cap}>{item.cap_descricao}</option>
            )
        })
    )
 }

  //--> Efetua a validação do form e envoia os dados
  const handleSubmit = (event) => {
        console.log('submit')
        const form = event.currentTarget
        let erro = false
        if (form.checkValidity() === false) {
            event.preventDefault()
            event.stopPropagation()
            erro = true
        }
        event.preventDefault()
        setValidated(true)
        if(erro == false){
           handleSave(erro)
           // let valor = CriaJsonItens()
           // console.log(valor)
        }
  }

  const  handleSave = (erro) =>{

        if( erro == false && idmural == null) {
            const arquivos = listamural.filter(
            item => item.file instanceof File
        );

        if (arquivos.length === 0) {
             addToast(CompToast('Selecione pelo menos uma imagem!', 'warning'));
             setTimeout(() => {
                  document.getElementById('idtoast').classList.remove('show')
                  document.getElementById('idtoast').remove()
                  tela(valor)
             }, 2000)
             return;
        }
          let lista  = MontaJsonMural()
          setLoadsave(true)
          const formData = new FormData()
          formData.append('por_id_cap', categoria)
          formData.append('por_ativo', 1)
          formData.append('por_lista', lista)
          listamural.forEach((item, index) => {
                if (item.file) {
                    formData.append('file[]', item.file);
                }
          });
        //   if(folder != null){
        //      let pal_dados_inf =  MontaJsonImagem()
        //      formData.append('col_imagem', pal_dados_inf)
        //      formData.append('has_image', true)
        //      formData.append('file', imagefolder)
        //   }
          axios
          .post(`${endpoint}/portifolio`, formData, {
              headers: {
              Accept: 'application/json',
              'Content-Type': 'multipart/form-data',
              Authorization: 'Bearer ' + token,//dentro do env//
              },
          })
          .then((result) => {
              //setSaved(!saved)
              let valor = 'ListaPortifolio'
              setLoadsave(false)
              addToast(CompToast('Dados Gravados com sucesso !!!', 'success')) //--> usa toast
              setTimeout(() => {
                  document.getElementById('idtoast').classList.remove('show')
                  document.getElementById('idtoast').remove()
                  tela(valor)
              }, 2000)
          })
      } else {
          setLoadsave(true)
          let lista  = MontaJsonMural()
          const formData = new FormData()
          formData.append('por_id_cap', categoria)
          formData.append('por_ativo', 1)
          formData.append('por_lista', lista)
          listamural.forEach((item, index) => {
                if (item.file) {
                    formData.append('file[]', item.file);
                }
          });
          formData.append('_method', 'put')
          axios
           .post(`${endpoint}/portifolio/${idmural}`, formData, {
              headers: {
              Accept: 'application/json',
              'Content-Type': 'multipart/form-data',
              Authorization: 'Bearer ' + token,//dentro do env//
              },
          })
          .then((result) => {
              setLoadsave(false)
              addToast(CompToast('Dados Atualizados com sucesso !!!', 'success')) //--> usa toast
              setTimeout(() => {
                  document.getElementById('idtoast').classList.remove('show')
                  document.getElementById('idtoast').remove()
                  tela('ListaPortifolio')
              }, 2000)
          })
      }
   }

  const handleClick = (event,valor) =>{
     event.preventDefault();
     console.log('teste:'+valor)
     tela(valor)
  }

  const ImageHeader = () =>{
     return(
        <div style={{position:'relative',top:'4px'}}>
        <img class="img-fluid" style={{borderRadius:'5px'}} src={imagem+'telas/logoheadercadastro.png'}/>
        <div style={{fontSize:'20px',position:'relative',left:'-60px',top:'-28px',color:'white',fontWeight:'bold',lineHeight:'20px'}}>
            Portifólio Site
         </div>
        </div>
    )
  }

  return(
     <div data-aos="zoom-in">
        <section id="hero" class="hero section light-background">
        <div class="container section-title box-title mb-2"  data-aos="fade-up">
           <ImageHeader/>
        </div>
        <div class="container">
            <ModalCategoria
              open={openmodal}
              close={()=>setOpenmodal(false)}
              atualiza={setAtualizacategoria}
            />
            <CToaster className="p-3" placement="middle-end" push={toast} ref={toaster} />
            <CCard className='card_bottom'>
            <CCardHeader className="fundo_head"><FontAwesomeIcon size="lg" icon={faPerson} />&nbsp;Cadastros Itens Portifolio</CCardHeader>
                <CCardBody>
                    <CForm className="row g-3 needs-validation" noValidate  id="form-acolhido" onSubmit={handleSubmit} validated={validated}>
                    <CRow>
                    <CCol md={12} className='mt-3'>
                            {/* <CFormLabel>Carrosel</CFormLabel> */}
                                { loadpage || loadcat
                                ? (<div style={style_placeholder}><CPlaceholder className='grad68full' xs={12} size="lg"/></div>)
                                : (
                                <CFormSelect
                                        className='mb-2'
                                        id="idCategoria"
                                        label="Categoria"
                                        value={categoria}
                                        feedbackInvalid="O Categoria deve ser informada"
                                        onChange={(e) => {
                                            setCategoria(e.target.value);
                                            setDescricaoCategoria(e.target.selectedOptions[0].text.toLocaleLowerCase('pt-BR'));
                                        }}
                                        required
                                    >
                                    <CompCategoria/>
                                </CFormSelect>)}

                                <CContainer
                                    className='mt-3'
                                    style={{
                                        borderRadius:'5px',
                                        border:'1px solid #6895C1',
                                        padding:'4px'
                                    }}
                                >
                                    <CRow className='mb-2 mt-2'>
                                        <CCol md="2">
                                            <CButton
                                                size="sm"
                                                color='primary'
                                                onClick={(e) => NovoMural(e)}
                                                disabled={turvo === 'texto-turvo'}
                                            >
                                                Adicionar Item&nbsp;
                                                <FontAwesomeIcon
                                                    size="lg"
                                                    icon={faArrowAltCircleDown}
                                                />
                                            </CButton>
                                        </CCol>
                                    </CRow>

                                    <ItemMural
                                        est={estemural}
                                        listamural={listamural}
                                        setListamural={setListamural}
                                    />
                                    <div id="idlista"></div>
                                </CContainer>
                        </CCol>
                        <CCol xs={12} className='mt-3'>
                            <CButton color="primary" type="submit">
                            <FontAwesomeIcon size="lg" icon={faSave} />&nbsp;Salvar
                            {' '}
                            {loadsave? <CSpinner size="sm" /> : ''}
                            </CButton>
                            {' '}
                            <CButton color="warning" type="button" onClick={(e)=>handleClick(e,'ListaPortifolio')}>
                                Listar&nbsp;<FontAwesomeIcon size="lg" icon={faList}/>
                            </CButton>
                            {' '}
                            <CButton color="info" type="button" onClick={()=>setOpenmodal(true)}>
                                Nova Categoria&nbsp;<FontAwesomeIcon size="lg" icon={faNewspaper}/>
                            </CButton>
                        </CCol>
                    </CRow>
                    </CForm>
                </CCardBody>
            </CCard>
        </div>
        </section>
     </div>
  )
}

export default Portifolio
