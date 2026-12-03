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
    CSpinner,
    CFormSelect,
    CToaster, CToast, CToastBody, CToastClose,
    CBadge
} from '@coreui/react'
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {  faPerson, faSave, faCheck, faFile, faTrash, faEdit } from '@fortawesome/free-solid-svg-icons';
import ModalDelete from '../componentes/ModalDelete';
// import { NavbarComp } from '../layouts/NavbarComp';
// import { SidebarComp } from '../layouts/SidebarComp';



// The Main component receives props passed from the Laravel controller
const ListaColaboradores = (props) => {
  const { tela, altera, alteraestado }  = props
  const token  = import.meta.env.VITE_APP_TOKEN
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
  const [listacolaborador,setListacolaborador] = useState([])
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
  const [load,setLoad] = useState(false)

  // Modal de exclusão
  const [openmodalconfirma,setOpenmodalconfirma] = useState(false)
  const [textomodal,setTextomodal] = useState('')
  const [iditemexclusao,setIditemexclusao] = useState(null)
  const toaster = useRef(null)
  const [toast,addToast] = useState()

  useEffect(()=>{
    setLoad(false)
     axios
       .get(`${endpoint}/colaborador?listagem=S`,{
           headers: {
              Accept: 'application/json',
              'Content-Type': 'multipart/form-data',
              Authorization: 'Bearer ' + token, //--> Dentro do Env <--//
           },
       })
       .then((result) => {
           altera(null)
           alteraestado(null)
           console.log(result)
           let vetor = result.data.data
           setListacolaborador(vetor.sort((a,b)=>a.cl_name > b.col_name))
           setListafiltro(result.data.data)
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

  //--> Exibe os dados da Tabela
  const CorpoTabela = (props) =>{
      let classe = null
      let cont = 0
      let tam = props.lista.length
      if( tam == 0){
          return(
               <CTableRow color={classe}>
                   <CTableDataCell colspan="12" style={{textAlign:'center'}}>Não há Registros para Listagem</CTableDataCell>
                </CTableRow>
           )
      }
      return(
         props.lista.filter((item)=>item.col_exclui == false).map((item,index)=>{
            cont++
            classe = index % 2 == 0 ? 'primary' : 'secondary'
            if(cont > qtderegistrospagina){
               return
            } else {
               return(
                <CTableRow color={classe}>
                    <CTableDataCell className='sticky-col'>#{'-'+item.col_id_col}</CTableDataCell>
                    <CTableDataCell className='sticky-col'>{item.col_name}</CTableDataCell>
                    <CTableDataCell>{item.col_titulo}</CTableDataCell>
                    {/* <CTableDataCell style={{textAlign:'center'}}>{item.col_palestrante}</CTableDataCell> */}
                    <CTableDataCell style={{textAlign:'center'}}>{item.col_palestrante == 'S' ? <CBadge color="primary">Sim</CBadge> : <CBadge color="danger">Não</CBadge> }</CTableDataCell>
                    <CTableDataCell>{item.col_email}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'center'}}>{item.col_sexo}</CTableDataCell>
                    <CTableDataCell>{item.col_telefone}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'center'}}>{item.col_ativo == 1 ? <CBadge color="success">Ativo</CBadge> : <CBadge color="danger">Inativo</CBadge> }</CTableDataCell>
                    <CTableDataCell style={{textAlign:'left'}}>{item.col_cidade+'/'+item.col_uf_sigla}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'left'}}>{item.col_desc_ocupacao}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'left'}}>{item.col_nascimento}</CTableDataCell>
                    <CTableDataCell>{item.col_created_at}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'center',whiteSpace:'nowrap'}}>{item.col_loadexclui ? <CSpinner className="spinner_div" size="sm"/> : <ItensAcao id={item.col_id_col} estvalor={item.col_estado}/>}</CTableDataCell>
                </CTableRow>
               )
            }
         })
      )
  }


  const pesquisarGrid = (event) => {
     //console.log(listafiltro)
     //console.log(event.target.value)
     let valor =  event.target.value
     if( valor.trim() != ''){
        let lista = listafiltro.filter(
            (item)=>item.col_name.toLowerCase().includes(valor.toLowerCase()) ||
                    item.col_email.toLowerCase().includes(valor.toLowerCase()) ||
                    item.col_cpf.toLowerCase().includes(valor.toLowerCase()) ||
                    item.col_desc_ocupacao.toLowerCase().includes(valor.toLowerCase())
        )
        //listafiltro.filter((item)=> item.tes_id_tes == event.target.value)
        console.log(lista)
        setListacolaborador(lista.slice(0,qtderegistrospagina))
     } else {
        setListacolaborador(listafiltro.slice(0,qtderegistrospagina))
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
    setListacolaborador(lista)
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
       <FontAwesomeIcon size="xl" style={{color:'red',cursor:'pointer'}} icon={faTrash} onClick={()=>Delete(props.id)}/>
       &nbsp;
       <FontAwesomeIcon size="xl" onClick={(e)=>EditaRegistro(e,props.id,props.estvalor)} style={{color:'blue',cursor:'pointer'}} icon={faEdit}/>
       </>
    )
  }

  const EditaRegistro = (event,valor,estvalor) =>{
      console.log('valorestado:'+estvalor)
      altera(valor)
      alteraestado(estvalor)
      tela('Colaborador')
  }

  const CompToast = (texto,color,autohide) => {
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
    setListacolaborador(prevItems =>
        prevItems.map(item =>
            item.col_id_col === idexclusao ? { ...item, col_loadexclui: true } : item
        )
    )
    axios.delete(`${endpoint}/colaborador/${idexclusao}`,{
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token,
        },
    })
    .then((result) => {
        setListacolaborador(prevItems =>
            prevItems.map(item =>
                item.col_id_col === idexclusao
                    ? { ...item, col_loadexclui: false, col_exclui: true }
                    : item
            )
        )
        addToast(CompToast('Exclusão realizada com sucesso !!!','success'))
        setTimeout(() => {
            const toastElement = document.getElementById('idtoast')
            if(toastElement){
                toastElement.classList.remove('show')
                toastElement.remove()
            }
        },2000)
    })
    .catch((error) => {
        setListacolaborador(prevItems =>
            prevItems.map(item =>
                item.col_id_col === idexclusao ? { ...item, col_loadexclui: false } : item
            )
        )
        addToast(CompToast('Não foi possível excluir o registro.','danger'))
        console.error(error)
    })
  }

  const ImageHeader = () =>{
     return(
        <div style={{position:'relative',top:'4px'}}>
        <img class="img-fluid" style={{borderRadius:'5px'}} src={imagem+'telas/logoheaderlistagem.png'}/>
        <div style={{fontSize:'24px',position:'relative',left:'-56px',top:'-38px',color:'white',fontWeight:'bold'}}>Colaboradores</div>
        </div>
    )
  }


  return(
    <div data-aos="zoom-in">
       <CToaster className="p-3" placement="middle-end" push={toast} ref={toaster} />
       <ModalDelete id={iditemexclusao} funcret={()=>excluirItemBanco(iditemexclusao)} open={openmodalconfirma} close={()=>setOpenmodalconfirma(false)} texto={textomodal}/>
       <section id="hero" class="hero section light-background">
        <div class="container section-title box-title mb-2" data-aos="fade-up">
          {/* <h2>Colaboradores</h2>
          <p>Listagem</p> */}
          <ImageHeader/>
        </div>
        <div class="container">
            <CCard>
                <CCardHeader className="fundo_head"><FontAwesomeIcon size="lg" icon={faPerson} />&nbsp;Listagem de Colaboradores</CCardHeader>
                <CCardBody className='mt-1 mb-4'>
                    <div className="mb-4" style={{display:'flex',justifyContent:'flex-end'}}>
                        <CButton color="primary" onClick={(e)=>tela('Colaborador')}>Novo Colaborador&nbsp;<FontAwesomeIcon size="lg" icon={faFile} /></CButton>
                    </div>
                    <div style={{display:'flex'}}>
                        <div style={{flex:'1'}}>
                              <CInputGroup style={{maxWidth:'200px',right:'0px',top:'0px'}} className="mb-2 mt-2">
                                    <CInputGroupText style={props.estilo} className="clinputtext">Qtde Registros</CInputGroupText>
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
                            </CInputGroup>
                        </div>
                        <div style={{justifySelf:'end',alignSelf:'end'}}>
                            <CInputGroup style={{maxWidth:'400px'}} className="mb-2 mt-2">
                                <CInputGroupText style={props.estilo} className="clinputtext">Pesquisar</CInputGroupText>
                                <CFormInput placeholder={'Digite um valor'} value={pesquisar} onChange={(e)=>pesquisarGrid(e)}/>
                            </CInputGroup>

                        </div>
                    </div>
                    <CTable className='tabela' responsive>
                        <CTableHead>
                            <CTableRow>
                                <CTableHeaderCell className='clthinputtext sticky-col'style={{borderRadius:'5px 0px 0px 0px',fontSize:'11px !important'}} scope="col">#</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno sticky-col' scope="col">Nome</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Titulo</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Palestrante</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Email</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Sexo</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Telefone</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Ativo</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Cidade/Uf</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Ocupacao</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Nascimento</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Criação</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' style={{textAlign:'center',borderRadius:'0px 5px 0px 0px'}} scope="col">Acão</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {load
                            ? (<CorpoTabela lista={listacolaborador} estado={est}/>)
                            : (<CTableRow><CTableDataCell colspan="12" style={{textAlign:'center'}}><CSpinner color="info"></CSpinner></CTableDataCell></CTableRow>)}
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

export default ListaColaboradores
