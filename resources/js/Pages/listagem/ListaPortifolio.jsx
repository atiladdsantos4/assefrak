import { React,useEffect,useState,Suspense,useRef } from 'react';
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
    CCardText,
    CButton,
    CFormCheck,
    CSpinner,
    CFormSelect,
    CBadge,
    CToaster, CToast, CToastBody, CToastClose
} from '@coreui/react'
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {  faPerson, faSave, faCheck, faFile, faTrash, faEdit } from '@fortawesome/free-solid-svg-icons';
import ModalDelete from '../componentes/ModalDelete';
import DescricaoComp from '../componentes/DescricaoComp';
// import { NavbarComp } from '../layouts/NavbarComp';
// import { SidebarComp } from '../layouts/SidebarComp';



// The Main component receives props passed from the Laravel controller
const ListaPortifolio = (props) => {
  const { tela, altera }  = props
  const token  = import.meta.env.VITE_APP_TOKEN
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
  const [ListaPortifolio,setListaPortifolio] = useState([])
  const [listafiltro,setListafiltro] = useState([])
  const [est,setEst] = useState(false)
  const [numnpagination,setNumpagination] = useState(null)
  const [paginaatual,setPaginaatual] = useState(null)
  const [ultimapagina,setUltimapagina] = useState(null)
  const [registroini,setRegistroini] = useState(0)
  const [registrofim,setRegistrofim] = useState(0)
  const [qtderegistros,setQtderegistros] = useState(0)
  const [qtderegistrospagina,setQtderegistrospagina] = useState(10)
  const [pesquisar,setPesquisar] = useState(null)
  const [datacri,setDatacri] = useState(null)
  const [idportifolio,setIdportifolio] = useState(null)
  const [load,setLoad] = useState(false)
  // Exclusão
  const [openmodalconfirma,setOpenmodalconfirma] = useState(false)
  const [textomodal,setTextomodal] = useState('')
  const [iditemexclusao,setIditemexclusao] = useState(null)
  const toaster = useRef(null)
  const [toast, addToast] = useState()

  const config = {
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
  };

  useEffect(()=>{
     setLoad(false)
     axios
       .get(`${endpoint}/portifolio?listagem=S`,{
           headers: {
              Accept: 'application/json',
              'Content-Type': 'multipart/form-data',
              Authorization: 'Bearer ' + token, //--> Dentro do Env <--//
           },
       })
       .then((result) => {
           altera(null)
           console.log(result)
           const portifolio = result.data.data[0];
           const lista = result.data.data.flatMap(portifolio =>
                portifolio.por_lista.meta.map(item => ({
                    ...item,
                    por_id_por: portifolio.por_id_por,
                    por_id_cap: portifolio.por_id_cap
                }))
            );
            setListaPortifolio(lista);
            setListafiltro(lista);
            console.log('Unified Portfolio list:', lista);
            console.log('Total images:', lista.length);
           //setListafiltro(result.data.data[0].mur_lista.meta)
           setDatacri(result.data.data[0].mur_created_at)
           setIdportifolio(result.data.data[0].mur_id_mur)
           let tam = result.data.data.length
           setQtderegistros(tam)
           let res = tam / qtderegistrospagina
           let resposta = res.toString().split('.');
           if( parseInt(resposta[1]) === 0 || resposta[1] === undefined){
                setNumpagination(res)
           } else {
                res = parseInt(resposta[0]) + 1
                let numpag = res.toFixed(0)
                setNumpagination(numpag)
           }
           setUltimapagina(res)
           setPaginaatual(1)
           if( tam > 0){
               setRegistroini(1)
               setRegistrofim(qtderegistrospagina)
           }
           setLoad(true)
       })
  },[qtderegistrospagina])

  const CompCheck = ({id, idport, checked}) =>{

    function Muda(ck){
        setListaPortifolio(prevItems =>
            prevItems.map(item =>
                item.por_id_por === idport && item.id === id
                    ? { ...item, exibe: ck, load_exibe: true }
                    : item
            )
        );

        const formData = new FormData();

        formData.append('_method', 'PUT');
        formData.append('item_id', id);
        formData.append('exibe', ck);
         axios.post(`${endpoint}/portifolio/${idport}`, formData, config)
            .then(() => {
                setListaPortifolio(prevItems =>
                    prevItems.map(item =>
                        item.por_id_por === idport && item.id === id
                            ? { ...item, load_exibe: false }
                            : item
                    )
                )
                let mens = ck ? 'Item Reativado com sucesso' : 'Item Bloqueado com sucesso'
                     addToast(CompToast(mens, 'success'))
                     setTimeout(() => {
                        const toastElement = document.getElementById('idtoast')
                        if(toastElement){
                            toastElement.classList.remove('show')
                            toastElement.remove()
                        }
                }, 2000)
            })
            .catch(error => {
                console.error('Erro ao atualizar visibilidade:', error);

                setListaPortifolio(prevItems =>
                    prevItems.map(item =>
                        item.por_id_por === idport && item.id === id
                            ? { ...item, exibe: !ck, load_exibe: false }
                            : item
                    )
                );

                addToast(CompToast(
                    'Erro ao atualizar visibilidade',
                    'danger'
                ));
            });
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

  //--> Exibe os dados da Tabela
  const CorpoTabela = (props) =>{
      console.log('datacri:'+datacri)
      let classe = null
      let cont = 0
      let tam = props.lista.length
      if( tam == 0){
         return(
            <CTableRow color={classe}>
                <CTableDataCell colspan="4" style={{textAlign:'center'}}>Não há Registros para Listagem</CTableDataCell>
            </CTableRow>
        )
      }
      return(
         props.lista.map((item,index)=>{
            cont++
            classe = index % 2 == 0 ? 'primary' : 'secondary'
            if(cont > qtderegistrospagina){
               return
            } else {
               return(
                <CTableRow color={classe}>
                    <CTableDataCell>#</CTableDataCell>
                    <CTableDataCell>{item.categoria}</CTableDataCell>
                    <CTableDataCell>{item.id}</CTableDataCell>
                    <CTableDataCell>{item.posicao}</CTableDataCell>
                    <CTableDataCell>{item.nome}</CTableDataCell>
                    <CTableDataCell style={{ whiteSpace: 'nowrap' }}>
                        <CompCheck id={item.id} idport={item.por_id_por} checked={item.exibe} />&nbsp;
                        {item.load_exibe
                            ? <CSpinner size="sm" />
                            : item.exibe
                                ? <CBadge color="primary">Exibe</CBadge>
                                : <CBadge color="danger">Bloqueado</CBadge>
                        }
                    </CTableDataCell>
                    <CTableDataCell>{datacri}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'center'}}><ItensAcao load={item.ale_loadexclui} id={item.por_id_por}/></CTableDataCell>
                    {/* <CTableDataCell style={{textAlign:'center'}}></CTableDataCell> */}
                    </CTableRow>
               )
            }
         })
      )
  }


  const pesquisarGrid = (event) => {
     let valor =  event.target.value
     console.log(listafiltro)
     if( valor.trim() != ''){
        let lista = listafiltro.filter(
            (item)=>item.categoria.toLowerCase().includes(valor.toLowerCase())||
            item.nome.toLowerCase().includes(valor.toLowerCase())
        )
        console.log(lista)
        setListaPortifolio(lista.slice(0,qtderegistrospagina))
     } else {
        setListaPortifolio(listafiltro.slice(0,qtderegistrospagina))
     }
  }


  //--> Exibe o componente de paginação
  const PaginationExibe = (props) => {
     return(
        // <div style={{fontSize:'14px',paddingLeft:'3px',paddingRight:'3px',backgroundColor:'#722E56',color:'white',display:'flex',borderRadius:'5px 5px 5px 5px'}}>
        <div className='exibepagination'>
            <div>Pagina:&nbsp;{props.pagina}&nbsp;</div>
            <div>Regitros:&nbsp;{registroini+'...'+registrofim+' num Total de '+qtderegistros}</div>
       </div>
     )
  }

  const PreviousPage =(event)=>{
    let page = paginaatual
    console.log('paginaatual:'+paginaatual)
    console.log('ultimapagina:'+ultimapagina)
    if(paginaatual < ultimapagina){
       page = page + 1
       console.log('ultimapagina-entrei')
       clickPagination(event,page)
    }
  }

  const PriousPage =(event)=>{
    let page = paginaatual
    console.log('paginaatual:'+paginaatual)
    console.log('ultimapagina:'+ultimapagina)
    if(paginaatual > 1){
       page = page - 1
       console.log('ultimapagina-entrei')
       clickPagination(event,page)
    }
  }

  //--> Efetuar a pesquisa pelo click
  const clickPagination = (event,idx) =>{
    //  0,5,5,10
    setPaginaatual(idx)
    let ref = idx == 1 ? 0 : idx
    let inicio = ref == 0 ? ref : (ref * qtderegistrospagina) - qtderegistrospagina
    let fim = idx * qtderegistrospagina
    let lista = null
    lista = listafiltro.slice(inicio,fim)
    setRegistroini(inicio+1)
    if(fim > qtderegistros){
       setRegistrofim(qtderegistros)
    } else {
       setRegistrofim(fim)
    }
    setListaPortifolio(lista)
  }

  const Pagination = (props) => {
    let elemento = []

    for(let i = 1; i <= props.pages; i++ ){
      if( i == paginaatual){
         elemento.push(<CPaginationItem active={true} className='cpointer cl_pagination' onClick={(e)=>clickPagination(e,i)}>{i}</CPaginationItem>)
      } else {
         elemento.push(<CPaginationItem active={false} className='cpointer cl_pagination' onClick={(e)=>clickPagination(e,i)}>{i}</CPaginationItem>)
      }
    }

    return (
        <CPagination aria-label="Page navigation example">
            <CPaginationItem className='cpointer' aria-label="Previous" onClick={(e)=>PriousPage(e)}>
                <span aria-hidden="true">&laquo;</span>
            </CPaginationItem>
            { elemento }
            <CPaginationItem className='cpointer' aria-label="Next" onClick={(e)=>PreviousPage(e)}>
                <span aria-hidden="true">&raquo;</span>
            </CPaginationItem>
        </CPagination>
    )
  }

  //--> Display dos Ícones no grid
  const ItensAcao = (props) => {
    return(
       <>
       {props.load ? <CSpinner className="spinner_div" color="danger" size="sm"/> : (<></>)}
       <FontAwesomeIcon size="xl" style={{color:'red',cursor:'pointer'}} icon={faTrash} onClick={()=>Delete(props.id)}/>
       &nbsp;
       <FontAwesomeIcon size="xl" onClick={(e)=>EditaRegistro(e,props.id)} style={{color:'blue',cursor:'pointer'}} icon={faEdit}/>
       </>
    )
  }

  const EditaRegistro = (event,valor) =>{
      altera(valor)
      tela('Portifolio')
  }

  const QtdeRegistrosPagina = () =>{
          return(
              <CFormSelect
                  value={qtderegistrospagina}
                  onChange={(e)=>setQtderegistrospagina(e.target.value)}
                  >
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="15">15</option>
                  <option value="20">20</option>
                  <option value="25">25</option>
                  <option value="30">30</option>
              </CFormSelect>
          )
  }


 const ImageHeader = () =>{
     return(
        <div style={{position:'relative',top:'4px'}}>
        <img class="img-fluid" style={{borderRadius:'5px'}} src={imagem+'telas/logoheaderlistagem.png'}/>
        <div style={{fontSize:'20px',position:'relative',left:'-56px',top:'-30px',color:'white',fontWeight:'bold',lineHeight:'20px'}}>
            Portifólio de Imagens
         </div>
        </div>
    )
 }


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

  const Delete = (id) =>{
     setIditemexclusao(id)
     setTextomodal('Deseja Realmente excluir o registro?')
     setOpenmodalconfirma(true)
  }

  const excluirItemBanco = (idexclusao) =>{
    setOpenmodalconfirma(false)
    setListaPortifolio(prevItems =>
        prevItems.map(item =>
            item.ale_id_ale === idexclusao ? { ...item, ale_loadexclui: true } : item
        )
    )
    axios.delete(`${endpoint}/alerta/${idexclusao}`,{
        headers: {
           Accept: 'application/json',
           'Content-Type': 'multipart/form-data',
           Authorization: 'Bearer ' + token,
        },
     })
     .then((result) => {
        if(result.data.status === true){
            setListaPortifolio(prevItems =>
                prevItems.map(item =>
                    item.ale_id_ale === idexclusao
                    ? { ...item, ale_loadexclui: false, ale_exclui: true }
                    : item
                )
            )
            setListafiltro(prevItems =>
                prevItems.map(item =>
                    item.ale_id_ale === idexclusao
                    ? { ...item, ale_loadexclui: false, ale_exclui: true }
                    : item
                )
            )
            addToast(CompToast('Exclusão Realizada com sucesso !!!', 'success'))
            setTimeout(() => {
                const toastElement = document.getElementById('idtoast')
                if(toastElement){
                    toastElement.classList.remove('show')
                    toastElement.remove()
                }
            }, 2000)
        }
     })
  }

  return(
    <div data-aos="zoom-in">
        <CToaster className="p-3" placement="middle-end" push={toast} ref={toaster} />
        <ModalDelete id={iditemexclusao} funcret={()=>excluirItemBanco(iditemexclusao)} open={openmodalconfirma} close={(e)=>setOpenmodalconfirma(false)} texto={textomodal}/>
        <section id="hero" class="hero section light-background">
        <div class="container section-title box-title mb-2"  data-aos="fade-up">
          <ImageHeader/>
          {/* <h2>Alertas de Segurança</h2>
          <p>Listagem</p> */}
        </div>
        <div class="container">
            <CCard>
                <CCardHeader className="fundo_head"><FontAwesomeIcon size="lg" icon={faPerson} />&nbsp;Listagem de Imagens Portifólio</CCardHeader>
                <CCardBody className='mt-1 mb-4'>
                    {/* <div className="mb-4" style={{display:'flex',justifyContent:'flex-end'}}>
                        <CButton color="primary" onClick={(e)=>tela('Alerta')}>Novo Alerta&nbsp;<FontAwesomeIcon size="lg" icon={faFile} /></CButton>
                    </div> */}
                    <div className="mb-4 d-flex align-items-center gap-2">
                         {/* <DescricaoComp title="Novo Tratamento" text={'Alertas Segurança'}/> */}
                         <CButton
                                color="primary"
                                className="ms-auto flex-shrink-0"
                                onClick={(e)=>tela('Portifolio')}
                         >
                            Novo portifolio&nbsp;
                            <FontAwesomeIcon size="lg" icon={faFile} />
                         </CButton>
                    </div>
                    <div style={{display:'flex'}}>
                        <div style={{flex:'1'}}>
                            <CInputGroup style={{maxWidth:'400px'}} className="mb-2 mt-2">
                                <CInputGroupText style={props.estilo} className="clinputtext">Pesquisar</CInputGroupText>
                                <CFormInput placeholder={'Digite um valor'} value={pesquisar} onChange={(e)=>pesquisarGrid(e)}/>
                            </CInputGroup>
                        </div>
                        <div style={{justifySelf:'end',alignSelf:'end'}}>
                            <CInputGroup style={{maxWidth:'200px'}} className="mb-2 mt-2">
                                <CInputGroupText style={props.estilo} className="clinputtext">Qtde Registros</CInputGroupText>
                                <QtdeRegistrosPagina/>
                            </CInputGroup>
                        </div>
                    </div>
                    <CTable className='tabela' responsive>
                        <CTableHead style={{fontSize:'11px !important'}}>
                            <CTableRow>
                                <CTableHeaderCell className='clthinputtext'style={{borderRadius:'5px 0px 0px 0px',fontSize:'11px !important'}} scope="col">#</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Categoria</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Id</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Posição</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Nome</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Exibe</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Criação</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' style={{textAlign:'center',borderRadius:'0px 5px 0px 0px'}} scope="col">Acão</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {load
                            ? (<CorpoTabela lista={ListaPortifolio} estado={est}/>)
                            : (<CTableRow><CTableDataCell colspan="9" style={{textAlign:'center'}}><CSpinner color="info"></CSpinner></CTableDataCell></CTableRow>)}
                        </CTableBody>
                    </CTable>
                    <div>
                        <div style={{display:'flex',justifyContent:'flex-start'}}>
                            <PaginationExibe pagina={paginaatual}/>
                        </div>
                        <div style={{display:'flex',justifyContent:'flex-end',top:'-5px'}}>
                            <Pagination pages={numnpagination}/>
                        </div>
                    </div>
                </CCardBody>
            </CCard>
        </div>
        </section>
    </div>
  )

}

export default ListaPortifolio
