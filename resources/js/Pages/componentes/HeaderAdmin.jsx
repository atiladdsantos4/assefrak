
import React, { useEffect, useState } from 'react';
import axios from 'axios';

// Dynamic menu item
const ItemMenu = ({ item,handleClick }) => {
        if (!item.secondlevel || item.secondlevel.length === 0) {
            return null;
        }
        return (
            <li className="dropdown">

                <a href="#">
                    <span className={item.men_classe}>
                        {item.men_name}
                    </span>

                    <i className="bi bi-chevron-down toggle-dropdown"></i>
                </a>

                <ul className="ul_cab">

                    {item.secondlevel.map(child => {

                        if (
                            !child.secondlevel ||
                            child.secondlevel.length === 0
                        ) {
                            return (
                                <LastItemMenu
                                    key={child.men_id_men}
                                    item={child}
                                    handleClick={handleClick}
                                />
                            );
                        }

                        return (
                            <li
                                className="dropdown"
                                key={child.men_id_men}
                            >

                                <a href="#">
                                    <span>{child.men_name}</span>

                                    <i className="bi bi-chevron-down toggle-dropdown"></i>
                                </a>

                                <ul className="ul_cab">

                                    {child.secondlevel.map(subitem => (
                                        <LastItemMenu
                                            key={subitem.men_id_men}
                                            item={subitem}
                                            handleClick={handleClick}
                                        />
                                    ))}

                                </ul>
                            </li>
                        );
                    })}

                </ul>
            </li>
        );
};

// Menu leaf item
 const LastItemMenu = ({ item, handleClick }) => {

        return (
            <li>
                <a
                    href="#"
                    onClick={(e) => handleClick(e, item.men_click)}
                >
                    {item.men_name}
                </a>
            </li>
        );
};

const HeaderAdmin = (props) => {

    const {
        tela,
        mudatela,
        altera,
        alteraficha,
        lista,
        pesquisa,
    } = props;

    const [ambiente, setAmbiente] = useState(false);
    const [refreshMenu, setRefreshMenu] = useState(false);
    const [mobile, setMobile] = useState(window.innerWidth < 1200);

    const imagem = import.meta.env.VITE_APP_ENDPOINT_IMG;
    const link = import.meta.env.VITE_APP_ENDPOINT;

    const configAmbiente = {
        headers: {
            Accept: 'application/json',
        },
        withCredentials: true,
    };

    // Detect responsive changes
    useEffect(() => {

    const handleResize = () => {
            const isMobile = window.innerWidth < 1200;

            setMobile(isMobile);

            // Always close the mobile navigation after resize
            document.body.classList.remove('mobile-nav-active');

            const toggle = document.querySelector('.mobile-nav-toggle');

            if (toggle) {
                    toggle.classList.remove('bi-x');
                    toggle.classList.add('bi-list');
                }
            };

            window.addEventListener('resize', handleResize);

            return () => {
                window.removeEventListener('resize', handleResize);
            };
    }, []);

    // Get environment
    useEffect(() => {

        axios.get(`${link}/test-database`, configAmbiente)
            .then(response => {
                setAmbiente(response.data.environment);
            })
            .catch(error => {
                console.log(error);
            });

    }, []);

    // Mobile navigation and dropdown events
    useEffect(() => {

        if (!lista || lista.length === 0) return;

        const navmenu = document.querySelector('#navmenu');

        if (!navmenu) return;

        const mobileNavToggleBtn =
            navmenu.querySelector('.mobile-nav-toggle');

        const anchors = navmenu.querySelectorAll('a');

        const dropdowns =
            navmenu.querySelectorAll('.toggle-dropdown');

        function mobileNavToogle() {

            document.body.classList.toggle('mobile-nav-active');

            if (mobileNavToggleBtn) {
                mobileNavToggleBtn.classList.toggle('bi-list');
                mobileNavToggleBtn.classList.toggle('bi-x');
            }
        }

        function handleAnchorClick(e) {

            if (
                document.body.classList.contains('mobile-nav-active') &&
                !e.currentTarget.querySelector('.toggle-dropdown')
            ) {
                mobileNavToogle();
            }
        }

        function handleDropdownClick(e) {

            e.preventDefault();

            this.parentNode.classList.toggle('active');

            this.parentNode.nextElementSibling
                .classList.toggle('dropdown-active');
        }

        if (mobileNavToggleBtn) {
            mobileNavToggleBtn.addEventListener(
                'click',
                mobileNavToogle
            );
        }

        anchors.forEach(anchor => {
            anchor.addEventListener('click', handleAnchorClick);
        });

        dropdowns.forEach(dropdown => {
            dropdown.addEventListener('click', handleDropdownClick);
        });

        // Cleanup
        return () => {

            if (mobileNavToggleBtn) {
                mobileNavToggleBtn.removeEventListener(
                    'click',
                    mobileNavToogle
                );
            }

            anchors.forEach(anchor => {
                anchor.removeEventListener(
                    'click',
                    handleAnchorClick
                );
            });

            dropdowns.forEach(dropdown => {
                dropdown.removeEventListener(
                    'click',
                    handleDropdownClick
                );
            });

        };

    }, [lista, mobile, refreshMenu]);

    // Menu option selection
    const handleClick = (event, valor) => {

        event.preventDefault();

        altera(null);
        alteraficha(null);
        mudatela();
        tela(valor);

        setRefreshMenu(prev => !prev);
    };



    // Dynamic menu item
    /*
    const ItemMenu = ({ item }) => {

        if (!item.secondlevel || item.secondlevel.length === 0) {
            return null;
        }

        return (
            <li className="dropdown">

                <a href="#">
                    <span className={item.men_classe}>
                        {item.men_name}
                    </span>

                    <i className="bi bi-chevron-down toggle-dropdown"></i>
                </a>

                <ul className="ul_cab">

                    {item.secondlevel.map(child => {

                        if (
                            !child.secondlevel ||
                            child.secondlevel.length === 0
                        ) {
                            return (
                                <LastItemMenu
                                    key={child.men_id_men}
                                    item={child}
                                />
                            );
                        }

                        return (
                            <li
                                className="dropdown"
                                key={child.men_id_men}
                            >

                                <a href="#">
                                    <span>{child.men_name}</span>

                                    <i className="bi bi-chevron-down toggle-dropdown"></i>
                                </a>

                                <ul className="ul_cab">

                                    {child.secondlevel.map(subitem => (
                                        <LastItemMenu
                                            key={subitem.men_id_men}
                                            item={subitem}
                                        />
                                    ))}

                                </ul>
                            </li>
                        );
                    })}

                </ul>
            </li>
        );
    };
    */

    return (

        <header
            id="header"
            className="header d-flex align-items-center fixed-top fundo_header"
        >

            <div className="container position-relative d-flex align-items-center justify-content-between">

                <a
                    href={link}
                    target="_blank"
                    className="logo d-flex align-items-center me-auto me-xl-0"
                >

                    <h1
                        className="sitename"
                        style={{ color: '#6895C1' }}
                    >
                        Assefrak
                    </h1>

                    &nbsp;

                    <img
                        src={imagem + 'assefrak_img_round.jpeg'}
                        style={{ borderRadius: '50px' }}
                        alt="Assefrak Image"
                        className="img-fluid"
                    />

                </a>

                <nav id="navmenu" className="navmenu">

                    <ul>
                        {lista.map(item => (
                            <ItemMenu
                                key={item.men_id_men}
                                item={item}
                                handleClick={handleClick}
                            />
                        ))}
                    </ul>

                    <i className="mobile-nav-toggle d-xl-none bi bi-list"></i>

                </nav>

                <div className="header-social-links d-flex align-items-center">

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
                        className="search"
                        onClick={(e) => {
                            e.preventDefault();
                            pesquisa();
                        }}
                    >
                        <i className="bi bi-search"></i>
                    </a>

                    <a href="#" className="facebook">
                        <i className="bi bi-facebook"></i>
                    </a>

                    <a
                        target="_blank"
                        href="https://www.instagram.com/assefrak?igsh=MW94NDAzOXYyMGtvdA=="
                        className="instagram"
                    >
                        <i className="bi bi-instagram"></i>
                    </a>

                </div>

            </div>

        </header>
    );
};

export default HeaderAdmin;
