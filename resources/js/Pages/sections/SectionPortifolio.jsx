import { React, useEffect, useState, useCallback, useMemo  } from 'react';
import axios from 'axios';
import echo from '../../echo';

//outside declare to avoid recalculation of componete

const CompFilters = ({ listafiltros, isoFiltro, handleFilterKeyChange }) => {
    return (
        <div className="filter-header" data-aos="fade-up" data-aos-delay="100">
            <ul className="portfolio-filters isotope-filters">
                <li
                    data-filter="*"
                    className={isoFiltro === '*' ? 'filter-active' : ''}
                    onClick={() => handleFilterKeyChange('*')}
                >
                    Tudo
                </li>

                {listafiltros.map((item, index) => {
                    const filtro = `.${item.filtro}`;

                    return (
                        <li
                            key={index}
                            data-filter={filtro}
                            className={isoFiltro === filtro ? 'filter-active' : ''}
                            onClick={() => handleFilterKeyChange(filtro)}
                        >
                            {item.descricao}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};


// The Main component receives props passed from the Laravel controller
const SectionPortifolio = ( props ) => {
  const { estado,muda } = props
  const theme_dark = import.meta.env.VITE_APP_THEME_DARK
  const theme_light = import.meta.env.VITE_APP_THEME_LIGHT
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
  const token  = import.meta.env.VITE_APP_TOKEN
  const [loading, setLoading] = useState(false);
  const [listaportifolio,setListaPortifolio] = useState([])
  const [listafiltros, setListaFiltros] = useState([]);
  const [iso, setIso] = useState('*');
  const [isoFiltro, setIsoFiltro] = useState('*');

 const config = useMemo(() => ({
    headers: {
        Accept: 'application/json',
        'Content-Type': 'multipart/form-data',
        Authorization: 'Bearer ' + token,
    },
 }), [token]);
//   useEffect(() => {
//      if(estado == false){
//         setLoading(true);
//         axios
//             .get(`${endpoint}/portifolio?listagem=S`,config)
//             .then((result) => {
//             console.log(result)
//             const portifolio = result.data.data;
//             const lista = result.data.data.flatMap(portifolio =>
//             portifolio.por_lista.meta
//                     .filter(item => item.exibe === true)
//                     .map(item => ({
//                         ...item,
//                         por_id_por: portifolio.por_id_por,
//                         por_id_cap: portifolio.por_id_cap,
//                         filtro: `filter-${item.categoria}`,
//                         descricao: item.categoria.charAt(0).toUpperCase() + item.categoria.slice(1)
//                     }))
//                 );

//                 setListaPortifolio(lista);
//                 console.log(lista)
//                 //filtros//
//                 const filtros = [...new Map(
//                         lista.map(item => [item.filtro, {
//                             filtro: item.filtro,
//                             descricao: item.descricao
//                         }])
//                     ).values()];
//                 setListaFiltros(filtros)
//                 console.log(filtros);
//                 setTimeout(() => {

//                     const container = document.querySelector('.isotope-container');

//                     if (!container) return;

//                     let gal = Isotope.data(container);

//                     if (gal) {
//                         gal.reloadItems();
//                         gal.arrange();
//                     } else {
//                         gal = new Isotope(container, {
//                             itemSelector: '.isotope-item',
//                             layoutMode: 'masonry',
//                             sortBy: 'original-order'
//                         });
//                     }

//                     setIso(gal);

//                 }, 200);
//             })
//             .finally(() => {
//                 setLoading(false);
//             });
//      }
//   },[estado])

//   const CompFilters = ({ listafiltros, handleFilterKeyChange, iso }) => {
//     return (
//         <div className="filter-header" data-aos="fade-up" data-aos-delay="100">
//             <ul className="portfolio-filters isotope-filters">

//                 <li
//                     data-filter="*"
//                     className={iso === '*' ? 'filter-active' : ''}
//                     onClick={() => handleFilterKeyChange('*')}
//                 >
//                     Tudo
//                 </li>

//                 {listafiltros.map((item, index) => {
//                     const filtro = `.${item.filtro}`;

//                     return (
//                         <li
//                             key={index}
//                             data-filter={filtro}
//                             className={iso === filtro ? 'filter-active' : ''}
//                             onClick={() => handleFilterKeyChange(filtro)}
//                         >
//                             {item.descricao}
//                         </li>
//                     );
//                 })}

//             </ul>
//         </div>
//     );
//   };

  const handleFilterKeyChange = (filtro) => {
    if (!iso || typeof iso.arrange !== 'function') return;

    iso.arrange({
        filter: filtro
    });

    setIsoFiltro(filtro);
};

  const carregaPortifolio = useCallback(() => {
        setLoading(true);
        console.log('Starting Axios request');
        return axios
            .get(`${endpoint}/portifolio?listagem=S`, config)
            .then((result) => {
                const lista = result.data.data.flatMap(portifolio =>
                    portifolio.por_lista.meta
                        .filter(item => item.exibe === true)
                        .map(item => ({
                            ...item,
                            por_id_por: portifolio.por_id_por,
                            por_id_cap: portifolio.por_id_cap,
                            filtro: `filter-${item.categoria}`,
                            descricao: item.categoria.charAt(0).toUpperCase() + item.categoria.slice(1)
                        }))
                );

                setListaPortifolio(lista);

                const filtros = [...new Map(
                    lista.map(item => [item.filtro, {
                        filtro: item.filtro,
                        descricao: item.descricao
                    }])
                ).values()];

                setListaFiltros(filtros);

            })
            .finally(() => {
                console.log('Axios finished');
                setLoading(false);
                muda(true)
            });

  }, [endpoint, config]);

  useEffect(() => {
    const container = document.querySelector('.isotope-container');

    if (!container || listaportifolio.length === 0) return;

    let gal = Isotope.data(container);

    if (gal) {
        gal.reloadItems();
        gal.arrange();
    } else {
        gal = new Isotope(container, {
            itemSelector: '.isotope-item',
            layoutMode: 'masonry',
            sortBy: 'original-order'
        });
    }

    setIso(gal);

  }, [listaportifolio]);

  useEffect(() => {
     console.log('ESTADO:', estado);
     if (estado === false) {
        carregaPortifolio();
    }
  }, [estado, carregaPortifolio]);

  useEffect(() => {  //listen//
    const channel = echo.channel('portfolio');

    channel.listen('.portfolio.updated', (event) => {
        console.log('Portfolio updated:', event.portfolioId);
        carregaPortifolio();
    });

    return () => {
        echo.leaveChannel('portfolio');
    };
  }, [carregaPortifolio]);

  return (
    loading ? (
        <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
            </div>
        </div>
    ) : (
     <section id="portfolio" class="portfolio section">

      {/* <!-- Section Title --> */}
      <div class="container section-title" data-aos="fade-up">
        <h2>Portfólio</h2>
        <p>Banners Diversos</p>
      </div>{/* <!-- End Section Title --> */}

      <div class="container">

        <div class="isotope-layout" data-default-filter="*" data-layout="masonry" data-sort="original-order">

          <CompFilters
               listafiltros={listafiltros}
               handleFilterKeyChange={handleFilterKeyChange}
               isoFiltro={isoFiltro}
          />

          <div class="row g-4 isotope-container" data-aos="fade-up" data-aos-delay="200">
            {listaportifolio.map((item, index) => (
                    <div
                        key={`${item.por_id_por}-${item.id}`}
                        className={`col-lg-6 col-md-6 portfolio-item isotope-item ${item.filtro}`}
                    >
                        <div className="portfolio-card">
                            <div className="portfolio-image">

                                <img
                                    src={imagem + item.path}
                                    className="img-fluid"
                                    alt={item.nome}
                                    loading="lazy"
                                />

                                <div className="portfolio-overlay">
                                    <div className="overlay-actions">

                                        <a
                                            href={imagem + item.path}
                                            target="_blank"
                                            title={item.nome}
                                            data-gallery="portfolio-gallery"
                                            className="glightbox action-btn"
                                        >
                                            <i className="bi bi-arrows-fullscreen"></i>
                                        </a>

                                        <a
                                            href="portfolio-details.html"
                                            target="_blank"
                                            title="View Project"
                                            className="action-btn"
                                        >
                                            <i className="bi bi-arrow-right"></i>
                                        </a>

                                    </div>
                                </div>
                            </div>

                            <div className="portfolio-content">
                                <span className="portfolio-category">
                                    {item.descricao}
                                </span>

                                <h4 className="portfolio-title">
                                    {item.nome}
                                </h4>
                            </div>
                        </div>
                    </div>
                ))}

          </div>

        </div>
      </div>
    </section>
    )
  )
}
export default SectionPortifolio
