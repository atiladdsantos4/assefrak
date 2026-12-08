import React, { useState,useEffect } from 'react'
import { CButton, CModal, CModalBody, CModalFooter, CModalHeader, CModalTitle } from '@coreui/react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {  faCircleExclamation, faFilePowerpoint, faPerson, faSave, faCircleXmark, faArrowAltCircleDown, faArrowAltCircleUp, faCircleArrowDown, faCircleArrowUp } from '@fortawesome/free-solid-svg-icons';
import { CategoriaPortifolio } from '../imports';

const ModalCategoria = (props) => {
  const {close, open, atualiza, texto, id} = props
  const [visible, setVisible] = useState(false)
  const [textomodal, setTexto] = useState(null)
  const [idexclusao, setIdexclusao] = useState(null)

  useEffect(()=>{
     setTexto(texto)
     setIdexclusao(id)
  },[texto])

  const RetFunction = (event) =>{
     funcret()
  }

  return (
    <>
      <CModal
        id="idCategoria"
        backdrop="static"
        visible={open}
        onClose={() => close()}
        aria-labelledby="StaticBackdropExampleLabel"
        size="lg"
      >
        <CModalHeader className='modal_head_categoria'>
             <CModalTitle id="LiveDemoExampleLabel" style={{color:'white'}}>
                 <FontAwesomeIcon style={{color:'white'}} size="lg" icon={faCircleExclamation} />Nova Categoria
             </CModalTitle>
        </CModalHeader>
        <CModalBody>
          <CategoriaPortifolio emodal={true} atualiza={atualiza} close={close}/>
        </CModalBody>
        <CModalFooter>
          <CButton color="secondary" onClick={() => close()}>
            Fechar
          </CButton>
          <CButton color="primary" onClick={(e) => RetFunction(e)}>
            Sim
          </CButton>
        </CModalFooter>
      </CModal>
    </>
  )
}
export default ModalCategoria
