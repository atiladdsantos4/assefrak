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
    CToaster,
    CToast,
    CToastBody,
    CToastClose
} from '@coreui/react'
import axios from 'axios';
import ModalDelete from '../componentes/ModalDelete';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {  faPerson, faSave, faCheck, faFile, faTrash, faEdit } from '@fortawesome/free-solid-svg-icons';
// import { NavbarComp } from '../layouts/NavbarComp';
// import { SidebarComp } from '../layouts/SidebarComp';



// The Main component receives props passed from the Laravel controller
const ListaCursos = (props) => {
  const { tela, altera, alteraestado }  = props
  const token  = import.meta.env.VITE_APP_TOKEN
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
  const [listacursos,setListacursos] = useState([])
  const [listafiltro,setListafiltro] = useState([])
  const [est,setEst] = useState(false)
  const [numnpagination,setNumpagination] = useState(null)
  const [paginaatual,setPaginaatual] = useState(null)
  const [ultimapagina,setUltimapagina] = useState(null)
  const [registroini,setRegistroini] = useState(0)
  const [registrofim,setRegistrofim] = useState(0)
  const [qtderegistros,setQtderegistros] = useState(0)
  const [qtderegistrospagina,setQtderegistrospagina] = useState(5)
  const [pesquisar,setPesquisar] = useState(null)
  const [load,setLoad] = useState(false)
  const [openmodalconfirma,setOpenmodalconfirma] = useState(false)
  const [iditemexclusao,setIditemexclusao] = useState(null)
  const [textomodal,setTextomodal] = useState('')
  const toaster = useRef(null)
  const [toast, addToast] = useState()
  /*
  const [numnpagination,setNumpagination] = useState(null)
    const [paginaatual,setPaginaatual] = useState(null)
    const [ultimapagina,setUltimapagina] = useState(null)
    const [registroini,setRegistroini] = useState(0)
    const [registrofim,setRegistrofim] = useState(0)
    const [qtderegistros,setQtderegistros] = useState(0)
    const [qtderegistrospagina,setQtderegistrospagina] = useState(5)
  */
  useEffect(()=>{
    setLoad(false)
     axios
       .get(`${endpoint}/curso?listagem=S`,{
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
           setListacursos(result.data.data)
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
      return(
         props.lista.filter((item)=>item.cur_exclui == false).map((item,index)=>{
            cont++
            classe = index % 2 == 0 ? 'primary' : 'secondary'
            if(cont > qtderegistrospagina){
               return
            } else {
               return(
                //cur_id_cur,cur_id_puf,cur_estado,cur_cidade,cur_titulo,cur_foco,cur_data_inicio
                //cur_data_inicio,cur_data_fim,cur_hora_inicio,cur_hora_fim,cur_local,cur_concluido,cur_created_at,cur_updated_at,cur_deleted_at
                <CTableRow color={classe}>
                    <CTableDataCell>#</CTableDataCell>
                    <CTableDataCell>{item.cur_id_cur+' - '+item.cur_titulo}</CTableDataCell>
                    <CTableDataCell>{item.cur_colaborador}</CTableDataCell>
                    <CTableDataCell>{item.cur_publico}</CTableDataCell>
                    <CTableDataCell>{item.cur_categoria}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'center'}}>{item.cur_qtde_inscritos}</CTableDataCell>
                    <CTableDataCell>{item.cur_data_inicio}</CTableDataCell>
                    <CTableDataCell>{item.cur_data_fim}</CTableDataCell>
                    <CTableDataCell>{item.cur_hora_inicio}</CTableDataCell>
                    <CTableDataCell>{item.cur_hora_fim}</CTableDataCell>
                    <CTableDataCell>{item.cur_local}</CTableDataCell>
                    <CTableDataCell>{item.cur_concluido}</CTableDataCell>
                    <CTableDataCell style={{whiteSpace:'nowrap'}}>{item.cur_desc_cidade+'-'+item.cur_uf}</CTableDataCell>
                    {/* <CTableDataCell style={{textAlign:'center'}}>{item.aco_ativo}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'left'}}>{item.aco_cidade+'/'+item.aco_uf_sigla}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'left'}}>{item.aco_desc_faixa}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'left'}}>{item.aco_nascimento}</CTableDataCell> */}
                    <CTableDataCell>{item.aco_created_at}</CTableDataCell>
                    <CTableDataCell style={{textAlign:'center',whiteSpace:'nowrap'}}><ItensAcao id={item.cur_id_cur} estvalor={item.cur_estado} load={item.cur_loadexclui}/></CTableDataCell>
                    {/* <CTableDataCell style={{textAlign:'center'}}></CTableDataCell> */}
                    </CTableRow>
               )
            }
         })
      )
  }


  const pesquisarGrid = (curnt) => {
     console.log(listafiltro)
     //console.log(curnt.target.value)
     let valor =  curnt.target.value
     if( valor.trim() != ''){
        let lista = listafiltro.filter(
            (item)=>item.cur_titulo.toLowerCase().includes(valor.toLowerCase()) ||
                    item.cur_foco.toLowerCase().includes(valor.toLowerCase()) ||
                    item.cur_publico.toLowerCase().includes(valor.toLowerCase())
        )
        //listafiltro.filter((item)=> item.tes_id_tes == curnt.target.value)
        console.log(lista)
        setListacursos(lista.slice(0,qtderegistrospagina))
     } else {
        setListacursos(listafiltro.slice(0,qtderegistrospagina))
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

  const PreviousPage =(curnt)=>{
    let page = paginaatual
    console.log('paginaatual:'+paginaatual)
    console.log('ultimapagina:'+ultimapagina)
    if(paginaatual < ultimapagina){
       page = page + 1
       console.log('ultimapagina-entrei')
       clickPagination(curnt,page)
    }
  }

  const PriousPage =(curnt)=>{
    let page = paginaatual
    console.log('paginaatual:'+paginaatual)
    console.log('ultimapagina:'+ultimapagina)
    if(paginaatual > 1){
       page = page - 1
       console.log('ultimapagina-entrei')
       clickPagination(curnt,page)
    }
  }

  //--> Efetuar a pesquisa pelo click
  const clickPagination = (curnt,idx) =>{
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
    setListacursos(lista)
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

  const Delete = (id) => {
      setIditemexclusao(id)
      setTextomodal('Deseja Realmente excluir o registro?')
      setOpenmodalconfirma(true)
  }

  const excluirItemBanco = (idexclusao) => {
      setOpenmodalconfirma(false)
      setListacursos(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:true} : item))
      setListafiltro(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:true} : item))

      axios.delete(`${endpoint}/curso/${idexclusao}`,{
          headers: {
              Accept: 'application/json',
              'Content-Type': 'multipart/form-data',
              Authorization: 'Bearer ' + token,
          },
      }).then((result) => {
          if(result.data.status == true){
              setListacursos(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:false,cur_exclui:true} : item))
              setListafiltro(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:false,cur_exclui:true} : item))
              setQtderegistros(prev => prev - 1)
              addToast(CompToast('Exclusão Realizada com sucesso !!!', 'success'))
              setTimeout(() => {
                  document.getElementById('idtoast').classList.remove('show')
                  document.getElementById('idtoast').remove()
              }, 2000)
          } else {
              setListacursos(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:false} : item))
              setListafiltro(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:false} : item))
          }
      }).catch(() => {
          setListacursos(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:false} : item))
          setListafiltro(prev => prev.map(item => item.cur_id_cur == idexclusao ? {...item,cur_loadexclui:false} : item))
      })
  }

  const CompToast = (texto, color, autohide) => {
      return (
        <CToast style={{borderRadius:'5px',color:'white'}} id="idtoast" autohide={autohide}
          visible={false} color={color} delay="3000" className="text-white align-items-center">
          <div className="d-flex">
            <CToastBody style={{color:'white'}}>{texto}</CToastBody>
            <CToastClose className="me-2 m-auto" white />
          </div>
        </CToast>
      )
  }

  //--> Display dos Ícones no grid
  const ItensAcao = (props) => {
    return(
       <>
        {props.load ? <CSpinner className="spinner_div" color="danger" size="sm"/> : (<></>)}
        <FontAwesomeIcon size="xl" style={{color:'red',cursor:'pointer'}} icon={faTrash} onClick={()=>Delete(props.id)}/>
        &nbsp;
        <FontAwesomeIcon size="xl" onClick={(e)=>EditaRegistro(e,props.id,props.estvalor)} style={{color:'blue',cursor:'pointer'}} icon={faEdit}/>
       </>
    )
  }

  const EditaRegistro = (curnt,valor,estvalor) =>{
      console.log('valorestado:'+estvalor)
      altera(valor)
      alteraestado(estvalor)
      tela('Curso')
  }

  const ImageHeader = () =>{
     return(
        <div style={{position:'relative',top:'4px'}}>
        <img class="img-fluid" style={{borderRadius:'5px'}} src={imagem+'telas/logoheaderlistagem.png'}/>
        <div style={{fontSize:'24px',position:'relative',left:'-97px',top:'-35px',color:'white',fontWeight:'bold'}}>Cursos</div>
        </div>
    )
  }


  return(
    <>
    <CToaster className="p-3" placement="middle-end" push={toast} ref={toaster} />
    <ModalDelete
        id={iditemexclusao}
        funcret={() => excluirItemBanco(iditemexclusao)}
        open={openmodalconfirma}
        close={(e) => setOpenmodalconfirma(false)}
        texto={textomodal}
    />
    <div data-aos="zoom-in">
        <section id="hero" class="hero section light-background">
        <div class="container section-title box-title mb-2" data-aos="fade-up">
           <ImageHeader/>
          {/* <h2> Cursos </h2>
          <p>Listagem</p> */}
        </div>
        <div class="container">
            <CCard>
                <CCardHeader className="fundo_head"><FontAwesomeIcon size="lg" icon={faPerson} />&nbsp;Listagem de Cursos</CCardHeader>
                <CCardBody className='mt-1 mb-4'>
                    <div className="mb-4" style={{display:'flex',justifyContent:'flex-end'}}>
                        <CButton color="primary" onClick={(e)=>tela('Curso')}>Novo Curso&nbsp;<FontAwesomeIcon size="lg" icon={faFile} /></CButton>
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
                                <CTableHeaderCell className='clthinputtext'style={{borderRadius:'5px 0px 0px 0px',fontSize:'11px !important'}} scope="col">#</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Título</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Palestrante</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Publico</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Categoria</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">NºInscritos</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Inicio</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Fim</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Hora Ini</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Hora Fim</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Local</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Concluído</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Cidade/Uf</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' scope="col">Criação</CTableHeaderCell>
                                <CTableHeaderCell className='clthinterno' style={{textAlign:'center',borderRadius:'0px 5px 0px 0px'}} scope="col">Acão</CTableHeaderCell>
                            </CTableRow>
                        </CTableHead>
                        <CTableBody>
                            {load
                            ? (<CorpoTabela lista={listacursos} estado={est}/>)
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
    </>
  )

}

export default ListaCursos
