import { React,useEffect, useState } from 'react';
import Carrosel from '../componentes/Carrosel';
// import { NavbarComp } from '../layouts/NavbarComp';
// import { SidebarComp } from '../layouts/SidebarComp';



// The Main component receives props passed from the Laravel controller
const SectionOurStory = (props) => {
  const {mudatela} = props
  const theme_dark = import.meta.env.VITE_APP_THEME_DARK
  const theme_light = import.meta.env.VITE_APP_THEME_LIGHT
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const [screen,setScreen] = useState(null)

//   useEffect(() => {
//       const handleResize = () => {
//           const viewportWidth = window.innerWidth;
//           mudatela(viewportWidth)
//           console.log('largura'+viewportWidth)
//           let obj = null
//           if(viewportWidth < 700){
//              obj = document.getElementById('btn-app')
//              obj.href="https://api.whatsapp.com/send/?phone=+5571987507658&text=Quero mais infomações&type=phone_number&app_absent=0"
//           //    document.querySelectorAll('.faq-item h3, .faq-item .faq-toggle, .faq-item .faq-header').forEach((faqItem) => {
//           //         faqItem.addEventListener('click', () => {
//           //         faqItem.parentNode.classList.toggle('faq-active');
//           //         });
//           //    });

//           } else {
//              obj = document.getElementById('btn-app')
//              //obj = document.getElementsByClassName('btn-contact')
//              obj.href="https://web.whatsapp.com/send?phone=+5571987507658&text=Olá"
//              obj.target="_blank"
//           //    document.querySelectorAll('.faq-item h3, .faq-item .faq-toggle, .faq-item .faq-header').forEach((faqItem) => {
//           //         faqItem.addEventListener('click', () => {
//           //           faqItem.parentNode.classList.toggle('faq-active');
//           //         });
//           //    });

//           }
//           //setWindowSize({ width: window.innerWidth, height: window.innerHeight });
//       };
//       window.addEventListener('resize', handleResize);
//       return () => window.removeEventListener('resize', handleResize);
//   },[])

  return (
    <>
    <section id="ourstory" class="ourstory section mt-0">
      <div class="container" data-aos="fade-up" data-aos-delay="100">

<div className="row mt-5">
    <div className="col-lg-12">

        <div className="core-values" data-aos="fade-up" data-aos-delay="500">

            <h3 className="text-center mb-4">Princípios e Valores</h3>

            <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">

                <div className="col">
                    <div className="value-card">
                        <div className="value-icon">
                            <i className="bi bi-bag-heart-fill"></i>
                        </div>
                        <h4>Amor, Caridade, Fraternidade</h4>
                        <p className="text-start">
                            <b>Amor:</b> O sentimento maior que resume os ensinamentos de Jesus;<br />
                            <b>Caridade:</b> A prática do bem ao próximo sem condições.<br />
                            <b>Fraternidade:</b> A convivência harmoniosa e o respeito mútuo como irmãos.
                        </p>
                    </div>
                </div>

                <div className="col">
                    <div className="value-card">
                        <div className="value-icon">
                            <i className="bi bi-universal-access"></i>
                        </div>
                        <h4>Humildade</h4>
                        <p>
                            É a virtude essencial que representa a consciência real do ser perante o Criador e o Universo, rompendo com as ilusões do orgulho e da vaidade.
                        </p>
                    </div>
                </div>

                <div className="col">
                    <div className="value-card">
                        <div className="value-icon">
                            <i className="bi bi-bluesky"></i>
                        </div>
                        <h4>Responsabilidade Respeito</h4>
                        <p>
                            A convivência exige aceitação das diferenças, empatia e autorrespeito, pilares essenciais na prática da caridade e da mediunidade com ética.
                        </p>
                    </div>
                </div>

                <div className="col">
                    <div className="value-card">
                        <div className="value-icon">
                            <i className="bi bi-people"></i>
                        </div>
                        <h4>Serviço ao Próximo</h4>
                        <p>
                            Cada participante ou trabalhador responde pelos conhecimentos adquiridos e pelos compromissos assumidos com o Evangelho e com o progresso coletivo.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    </div>
</div>

      </div>
    <Carrosel/>
    </section>

    </>


  )
}
export default SectionOurStory
