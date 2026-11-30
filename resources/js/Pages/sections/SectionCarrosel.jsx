import { React,useEffect,useState } from 'react';
import SwiperComp from '../componentes/SwiperComp';
import axios from 'axios';

// import { NavbarComp } from '../layouts/NavbarComp';
// import { SidebarComp } from '../layouts/SidebarComp';



// The Main component receives props passed from the Laravel controller
const SectionCarrosel = ({ appName }) => {
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
  const token  = import.meta.env.VITE_APP_TOKEN
  const [listamural,setListamural] = useState([])

  useEffect(() => {
      axios.get(`${endpoint}/mural?listagem=S`,{
        headers: {
            Accept: 'application/json',
            'Content-Type': 'multipart/form-data',
            Authorization: 'Bearer ' + token, //--> Dentro do Env <--//
        },
      })
      .then((result) => {
          setListamural(result.data.data[0].mur_lista.meta)
        //   setListamural(prevItems =>
        //     prevItems.map(item =>
        //        item.pal_id_pal === id ? { ...item, pal_load: false } : item
        //     )
        //   )
      })

    // const handleResize = () => {
    //     const viewportWidth = window.innerWidth;
    //     console.log('largura'+viewportWidth)
    //     let obj = null
    //     if(viewportWidth < 700){
    //        obj = document.getElementById('btn-app')
    //        obj.href="https://api.whatsapp.com/send/?phone=+5571987507658&text=Quero mais infomações&type=phone_number&app_absent=0"
    //     } else {
    //        obj = document.getElementById('btn-app')
    //        obj.href="https://web.whatsapp.com/send?phone=+5571987507658&text=Olá"
    //        obj.target="_blank"
    //     }
    //     //setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    // };
    // window.addEventListener('resize', handleResize);
    // return () => window.removeEventListener('resize', handleResize);
  },[])


  return (
    <section id="mural" className="hero section light-background">

      <div className="container section-title" data-aos="fade-up">
        <h2>Mural de Informações</h2>
        <p>Nosso Mural</p>
      </div>
      <div class="container">
           <SwiperComp path={imagem} lista={listamural}/>
        </div>

    </section>
  )
}
export default SectionCarrosel
