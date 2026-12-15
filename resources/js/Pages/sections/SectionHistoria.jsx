
import React, { useState } from 'react';

const SectionHistoria = () => {

    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG
    const video = import.meta.env.VITE_APP_ENDPOINT_VIDEO
    const [showVideo, setShowVideo] = useState(false);

    return (
        <section id="historia" className="about section" style={{ paddingTop: '110px' }}>

            <div className="container">

                <div className="row g-5 align-items-start">

                    {/* History */}
                    <div className="col-lg-6" data-aos="fade-up">

                        <div className="section-heading mb-4">
                            <span className="section-subtitle">Nossa História</span>

                            <h2>
                                Associação Espírita Fraternidade
                                Kardecista de Camaçari
                            </h2>

                            <div className="heading-line"></div>
                        </div>

                        <p className="about-description">
                            Fundamenta sua atuação nos seguintes valores:
                            Amor, Caridade, Fraternidade, Humildade,
                            Responsabilidade, Respeito e Serviço ao próximo.
                            Em síntese, nossos valores são o Amor que acolhe,
                            a Caridade que serve, a Fraternidade que une e o
                            Evangelho que transforma. Oferecemos atendimento
                            fraterno, passes e tratamento espiritual e escuta
                            amiga para aliviar suas dores com muito amor e
                            respeito. Venha receber um abraço espiritual.
                        </p>

                        <div className="history-timeline mt-5">

                            <div className="timeline-item">
                                <span className="timeline-year">1979</span>
                                <p>Foi fundada Associação Espírita Fraternidade Kardecista de Camaçari - Assefrak.</p>
                            </div>

                            <div className="timeline-item">
                                <span className="timeline-year">2008</span>
                                <p>Foi reformada e construída a sede atual.</p>
                            </div>

                            <div className="timeline-item">
                                <span className="timeline-year">2018</span>
                                <p>Realizada palestra comemorativa na Câmara de Vereadores de Camaçari pelos 10 anos de existência e prestação de serviços à comunidade.</p>
                            </div>

                            <div className="timeline-item">
                                <span className="timeline-year">2026</span>
                                <p>Atualmente seguimos atendendo a população sobre os ensinamentos cristãos à luz do Espiritismo para esclarecer e consolar.</p>
                            </div>

                        </div>

                    </div>

                    {/* Image, Mission and Vision */}
                    <div className="col-lg-6" data-aos="fade-up" data-aos-delay="150">

                        <div className="history-image mb-4">

                            <img
                                src={imagem + 'estrutura/fachada.png'}
                                alt="Sede da Associação Espírita Fraternidade Kardecista"
                                className="img-fluid"
                            />

                            <button
                                type="button"
                                className="history-play-btn"
                                aria-label="Assistir vídeo sobre a ASSEFRAK"
                                onClick={() => setShowVideo(true)}
                            />

                            <div className="history-image-caption">
                                <i className="bi bi-heart-fill"></i>
                                <span>Fraternidade, amor e caridade</span>
                            </div>

                        </div>

                        <div className="row g-3">

                            <div className="col-md-6">
                                <div className="history-info-card h-100">
                                    <div className="history-card-icon">
                                        <i className="bi bi-heart"></i>
                                    </div>
                                    <h4>Nossa Missão</h4>
                                    <p>
                                        Ser reconhecida como espaço de acolhimento,
                                        fraternidade, serviço à comunidade, ética,
                                        aberta a todos, reconhecer que somos todos
                                        aprendizes no processo de conhecimento
                                        espiritual evolutivo.
                                    </p>
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="history-info-card h-100">
                                    <div className="history-card-icon">
                                        <i className="bi bi-eye"></i>
                                    </div>
                                    <h4>Nossa Visão</h4>
                                    <p>
                                        A Associação Espírita Fraternidade Kardecista
                                        existe para promover o despertar espiritual
                                        e a transformação moral, oferecendo à
                                        comunidade um espaço de fraternidade, estudo,
                                        oração, orientação e prática da caridade,
                                        tendo como fundamento os ensinamentos de
                                        Jesus e os princípios da Doutrina Espírita.
                                    </p>
                                </div>
                            </div>

                        </div>

                    </div>

                </div>

            </div>

            {/* Video Modal */}
            {showVideo && (
                <div
                    className="history-video-modal"
                    onClick={() => setShowVideo(false)}
                >
                    <button
                        type="button"
                        className="history-video-close"
                        aria-label="Fechar vídeo"
                        onClick={() => setShowVideo(false)}
                    >
                        &times;
                    </button>

                    <div
                        className="history-video-container"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <video
                            src={video + 'assefrak.mp4'}
                            controls
                            autoPlay
                            playsInline
                            preload="none"
                        />
                    </div>
                </div>
            )}

        </section>
    );
};

export default SectionHistoria;
