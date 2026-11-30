
import { useEffect } from 'react';

const SectionHero = (props) => {
    const { mudatela } = props;

    const theme_dark = import.meta.env.VITE_APP_THEME_DARK;
    const theme_light = import.meta.env.VITE_APP_THEME_LIGHT;
    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG;

    useEffect(() => {
        const handleResize = () => {
            const viewportWidth = window.innerWidth;
            mudatela(viewportWidth);
            console.log('largura' + viewportWidth);

            let obj = null;

            if (viewportWidth < 700) {
                obj = document.getElementById('btn-app');
                obj.href = "https://api.whatsapp.com/send/?phone=+5571987507658&text=Quero mais infomações&type=phone_number&app_absent=0";
            } else {
                obj = document.getElementById('btn-app');
                obj.href = "https://web.whatsapp.com/send?phone=+5571987507658&text=Olá";
                obj.target = "_blank";
            }
        };

        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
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

                            <div className="action-row">
                                <a href="#services" className="btn-get-started">
                                    Ver Serviços
                                </a>

                                <a href="" id="btn-app" className="btn-contact">
                                    <i className="bi bi-whatsapp" style={{ color: 'green' }}></i>
                                    <span>Marque uma Visita</span>
                                </a>
                            </div>

                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default SectionHero;
