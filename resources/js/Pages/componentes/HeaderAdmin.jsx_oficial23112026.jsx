
import React, { useEffect, useState } from 'react';
import ListaAcolhidos from '../listagem/ListaAcolhidos';
import { CBadge } from '@coreui/react';
import axios from 'axios';

// The Main component receives props passed from the Laravel controller
const HeaderAdmin = (props) => {

  console.log('HeaderAdmin rendered');
  console.log(props);
  const {
    tela,
    mudatela,
    altera,
    alteraficha,
    lista,
    pesquisa,
    amb,
    databaseMode = 'production',
    canManageDatabaseMode = false
  } = props;

  const [changingMode, setChangingMode] = useState(false);
  const [ambiente,setAmbiente]  = useState(false);
  const [refreshMenu, setRefreshMenu] = useState(false);

  const theme_dark = import.meta.env.VITE_APP_THEME_DARK;
  const theme_light = import.meta.env.VITE_APP_THEME_LIGHT;
  const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG;
  const link = import.meta.env.VITE_APP_ENDPOINT;

  const configAmbiente = {
    headers: {
        Accept: 'application/json',
    },
    withCredentials: true,
  };

 //cacth screen resizes//
const [mobile, setMobile] = useState(window.innerWidth < 1200);

useEffect(() => {

     const handleResize = () => {
         setMobile(window.innerWidth < 1200);
     };

     window.addEventListener('resize', handleResize);

     return () => {
         window.removeEventListener('resize', handleResize);
     };

}, []);

// useEffect(() => {
//     console.log('Menu received:', lista.length);
//     console.log('DOM elements:', document.querySelectorAll('.navmenu .toggle-dropdown').length);
// }, [lista]);

useEffect(() => {

    if (!lista || lista.length === 0) return;

    const navmenu = document.querySelector('#navmenu');

    if (!navmenu) return;

    const dropdowns = navmenu.querySelectorAll('.toggle-dropdown');

    console.log('Menu DOM confirmed');
    console.log('Dropdowns found:', dropdowns.length);

    // Register your existing event listeners here.

}, [lista]);


//   useEffect(() => {

//     axios.get(`${link}/test-database`, configAmbiente)
//         .then(response => {
//             setAmbiente(response.data.environment);
//         })
//         .catch(error => {
//             console.log(error);
//         });



//         const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

//         const anchors = document.querySelectorAll('#navmenu a');

//         const dropdowns = document.querySelectorAll('.navmenu .toggle-dropdown');

//         function mobileNavToogle() {
//             document.querySelector('body').classList.toggle('mobile-nav-active');
//             mobileNavToggleBtn.classList.toggle('bi-list');
//             mobileNavToggleBtn.classList.toggle('bi-x');
//         }

//         if (mobileNavToggleBtn) {
//             mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
//         }

//         document.querySelectorAll('#navmenu a').forEach(navmenu => {
//             navmenu.addEventListener('click', (e) => {
//                 console.log('ANCHOR CLICK:', e.target);
//                 console.log('MOBILE ACTIVE:',
//                     document.body.classList.contains('mobile-nav-active')
//                 );
//                 if (
//                     document.querySelector('.mobile-nav-active') &&
//                     !navmenu.classList.contains('toggle-dropdown')
//                 ) {
//                     mobileNavToogle();
//                 }
//             });
//         });

//         document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
//             navmenu.addEventListener('click', function(e) {
//                 e.preventDefault();
//                 this.parentNode.classList.toggle('active');
//                 this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
//                 e.stopImmediatePropagation();
//             });
//         });

//         return () => {
//             if (mobileNavToggleBtn) {
//                 mobileNavToggleBtn.removeEventListener('click', mobileNavToogle);
//             }

//             anchors.forEach(anchor => {
//                 anchor.removeEventListener('click', handleAnchorClick);
//             });

//             dropdowns.forEach(dropdown => {
//                 dropdown.removeEventListener('click', handleDropdownClick);
//             });
//         };


//   }, [lista,mobile]);


useEffect(() => {
    console.log('renderizerei useEffect HeaderAdmin');
    console.log('MOBILE:', mobile);
    console.log('LISTA:', lista);
    axios.get(`${link}/test-database`, configAmbiente)
        .then(response => {
            setAmbiente(response.data.environment);
        })
        .catch(error => {
            console.log(error);
        });

    const mobileNavToggleBtn = document.querySelector('.mobile-nav-toggle');

    const anchors = document.querySelectorAll('#navmenu a');

    const dropdowns = document.querySelectorAll('.navmenu .toggle-dropdown');

    function mobileNavToogle() {
        document.querySelector('body').classList.toggle('mobile-nav-active');

        if (mobileNavToggleBtn) {
            mobileNavToggleBtn.classList.toggle('bi-list');
            mobileNavToggleBtn.classList.toggle('bi-x');
        }
    }

    function handleAnchorClick(e) {
        console.log('DROPDOWN CLICK:', this);
        console.log('ANCHOR CLICK:', e.target);

        console.log('MOBILE ACTIVE:',
            document.body.classList.contains('mobile-nav-active')
        );

        if (
            document.body.classList.contains('mobile-nav-active') &&
            !e.currentTarget.querySelector('.toggle-dropdown')
        ) {
            mobileNavToogle();
        }
    }

    function handleDropdownClick(e) {
        console.log('REAL DROPDOWN HANDLER FIRED');

        e.preventDefault();

        this.parentNode.classList.toggle('active');
        this.parentNode.nextElementSibling.classList.toggle('dropdown-active');

        //e.stopImmediatePropagation();
        console.log('PARENT:', this.parentNode);
        console.log('NEXT ELEMENT:', this.parentNode.nextElementSibling);
    }

    // Mobile navigation toggle
    if (mobileNavToggleBtn) {
        mobileNavToggleBtn.addEventListener('click', mobileNavToogle);
    }

    // Menu anchor clicks
    anchors.forEach(anchor => {
        anchor.addEventListener('click', handleAnchorClick);
    });

    // Dropdown clicks
    dropdowns.forEach(dropdown => {
        dropdown.addEventListener('click', handleDropdownClick);
    });

    console.log('REGISTERING DROPDOWNS:', dropdowns.length);

    // Cleanup
    return () => {

        if (mobileNavToggleBtn) {
            mobileNavToggleBtn.removeEventListener('click', mobileNavToogle);
        }

        anchors.forEach(anchor => {
             anchor.removeEventListener('click', handleAnchorClick);
        });

        dropdowns.forEach(dropdown => {
             dropdown.removeEventListener('click', handleDropdownClick);
         });
        console.log('CLEANING UP DROPDOWN LISTENERS');

    };

}, [lista, mobile, refreshMenu]);

const handleClick = (event, valor) => {
    event.preventDefault();
    altera(null);
    alteraficha(null);
    mudatela();
    tela(valor);
    setRefreshMenu(prev => !prev);
};

  const LastItemMenu = ({ item }) => {
    return (
      <li>
        <a href="#" onClick={(e) => handleClick(e, item.men_click)}>
          {item.men_name}
        </a>
      </li>
    );
  };

  const ItemMenu = ({ item, itemchildren }) => {

    if (item.secondlevel.length > 0) {

      let lista = item.secondlevel;

      return (
        <li class="dropdown">
          <a href="#">
            <span className={item.men_classe}>{item.men_name}</span>
            <i class="bi bi-chevron-down toggle-dropdown"></i>
          </a>

          <ul className="ul_cab">
            {
              lista.map((item, index) => {

                if (item.secondlevel.length === 0) {
                  return (
                    <LastItemMenu key={item.men_id_men} item={item} />
                  );
                } else {
                  return (
                    <li class="dropdown" key={item.men_id_men}>
                      <a href="#">
                        <span>{item.men_name}</span>
                        <i class="bi bi-chevron-down toggle-dropdown"></i>
                      </a>

                      <ul className='ul_cab'>
                        {
                          item.secondlevel.map((item, index) => {
                            return (
                              <LastItemMenu key={item.men_id_men} item={item} />
                            );
                          })
                        }
                      </ul>
                    </li>
                  );
                }
              })
            }
          </ul>
        </li>
      );
    }
  };

  const ItemMenu1 = ({ item, itemchildren }) => {
    return (
      <li class="dropdown">
        <a href="#">
          <span className={item.men_classe}>{item.men_name}</span>
          <i class="bi bi-chevron-down toggle-dropdown"></i>
        </a>

        <ul className="ul_cab">
          {
            itemchildren.map((item, index) => {
              return (
                <LastItemMenu key={item.men_id_men} item={item} />
              );
            })
          }
        </ul>
      </li>
    );
  };

  return (
    <header id="header" class="header d-flex align-items-center fixed-top fundo_header">

      <div class="container position-relative d-flex align-items-center justify-content-between">

        <a href={link} target="_blank" class="logo d-flex align-items-center me-auto me-xl-0">

          <h1 class="sitename" style={{ color: '#6895C1' }}>Assefrak</h1>

          &nbsp;

          <img
            src={imagem + 'assefrak_img_round.jpeg'}
            style={{ borderRadius: '50px' }}
            alt="Assefrak Image"
            class="img-fluid"
          />

        </a>

        <nav id="navmenu" class="navmenu">

          <ul>
            {
              lista.map((item, index) => {
                return (
                  <ItemMenu
                    key={item.men_id_men}
                    item={item}
                    itemchildren={item.secondlevel}
                  />
                );
              })
            }
          </ul>

          <i class="mobile-nav-toggle d-xl-none bi bi-list"></i>

        </nav>

        <div class="header-social-links d-flex align-items-center">

          {ambiente && (
            <span
                style={{
                    backgroundColor:
                        ambiente === 'production' ? '#198754' :
                        ambiente === 'homologation' ? '#FF5F1F' :
                        '#1c059f',
                    color: '#fff',
                    padding: '3px 5px',
                    borderRadius: '4px',
                    fontSize: '11px',
                    fontWeight: 'bold',
                    marginRight: '10px',
                    whiteSpace: 'nowrap',
                     border: '2px solid white',
                }}
            >
                {ambiente.toUpperCase()}
            </span>
          )}

          <a
            href="#"
            class="search"
            onClick={(e) => {
              e.preventDefault();
              pesquisa();
            }}
          >
            <i class="bi bi-search"></i>
          </a>

          <a href="#" class="facebook">
            <i class="bi bi-facebook"></i>
          </a>

          <a
            target="_blank"
            href="https://www.instagram.com/assefrak?igsh=MW94NDAzOXYyMGtvdA=="
            class="instagram"
          >
            <i class="bi bi-instagram"></i>
          </a>

        </div>

      </div>

    </header>
  );
};

export default HeaderAdmin;
