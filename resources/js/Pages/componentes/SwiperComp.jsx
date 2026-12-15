
import React from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';

import { Pagination, Navigation, Autoplay } from 'swiper/modules';

import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

export default function SwiperComp(props) {

    const { path, lista } = props;

    if (!lista || lista.length < 2) return null;

    return (
        <Swiper
            key={lista.map(item => item.id).join('-')}
            pagination={{ type: 'progressbar' }}
            navigation={true}
            loop={true}
            updateOnWindowResize={true}
            spaceBetween={20}
            breakpoints={{
                0: {
                    slidesPerView: 1.05,
                    spaceBetween: 15
                },
                768: {
                    slidesPerView: 1,
                    spaceBetween: 20
                }
            }}
            autoplay={{
                delay: 2500,
                disableOnInteraction: false,
                pauseOnMouseEnter: false
            }}
            modules={[Autoplay, Pagination, Navigation]}
            className="mySwiper"
        >
            {lista.map((item, index) => (
                <SwiperSlide key={item.id ?? index}>
                    <img
                        src={path + item.path}
                        alt={item.nome || 'Mural'}
                        className="img_swiper img-fluid"
                        loading="lazy"
                    />
                </SwiperSlide>
            ))}
        </Swiper>
    );
}
