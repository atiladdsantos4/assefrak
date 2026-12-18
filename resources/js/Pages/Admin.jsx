
import { useEffect, useState, Suspense } from 'react';
import axios from 'axios';

import FooterAdmin from './componentes/FooterAdmin';
import HeaderAdmin from './componentes/HeaderAdmin';
import ModalPesquisa from './componentes/ModalPesquisa';

import {
    Acolhido,
    Passe,
    ListaAcolhidos,
    ListaPasses,
    ListaFocoEnergetico,
    FocoEnergetico,
    CondicaoEnergetica,
    ListaCondicaoEnergetica,
    ListaFortalecimento,
    Fortalecimento,
    ListaLimpeza,
    Limpeza,
    Alerta,
    ListaAlerta,
    TipoTratamento,
    ListaTipoTratamento,
    Ficha,
    Colaborador,
    ListaColaboradores,
    Tratamento,
    ListaTratamentos,
    Ocupacao,
    ListaOcupacao,
    ControlePresenca,
    ListaPublicoFoco,
    PubicoFoco,
    Evento,
    ListaEventos,
    ListaCategoriaEvento,
    CategoriaEvento,
    ListaPalestra,
    Palestra,
    ListaOcorrenciaPasse,
    OcorrenciaPasse,
    Cursos,
    ListaCursos,
    ListaAutores,
    Autor,
    ListaEditoras,
    Editora,
    ListaLivros,
    Livros,
    PrecoLivro,
    Pix,
    ListaStatusTratamento,
    Status,
    ListaPresenca,
    ListaCategoriaVideo,
    CategoriaVideo,
    Video,
    ListaVideo,
    ListaDepartamento,
    Departamento,
    ListaEntradasEstoque,
    EntradaEstoque,
    ListaSaidasEstoque,
    SaidaEstoque,
    Apresentacao,
    ListaApresentacao,
    FichaEntrevista,
    Humor,
    ListaHumor,
    Reativo,
    ListaReativo,
    ListaPassivos,
    Passivo,
    ListaSono,
    Sono,
    ListaGravidade,
    Gravidade,
    ListaRelatadas,
    Relatadas,
    DiaPasse,
    ListaDiaPasse,
    ListaOrientacaoCasa,
    OrientacaoCasa,
    OrientacaoExterna,
    ListaOrientacaoExterna,
    ListaFichaEntrevista,
    AssociarEntrevista,
    FaixaIdade,
    ListaFaixaIdade,
    TipoFuncionalidade,
    ListaTipoFuncionalidade,
    Funcionalidade,
    ListaFuncionalidade,
    Menu,
    ListaMenu,
    InfTecnica,
    ListaInfTecnica,
    InfAssefrak,
    ListaInfAssefrak,
    GraficoEntrevista,
    GraficoTratamento,
    Mural,
    ListaMural,
    CategoriaPortifolio,
    ListaCategoriaPortifolio,
    Portifolio,
    ListaPortifolio,
    CriarAtendimento,
    AtendimentosAgendados
} from './imports';

// The Main component receives props passed from the Laravel controller
const Main = ({ appName }) => {
  const theme_dark = import.meta.env.VITE_APP_THEME_DARK
  const theme_light = import.meta.env.VITE_APP_THEME_LIGHT
  const token  = import.meta.env.VITE_APP_TOKEN
  const imagem  = import.meta.env.VITE_APP_ENDPOINT_IMG
  const endpoint = import.meta.env.VITE_APP_ENDPOINT_API
  const [view,setView] = useState(null)
  const [telaatual,setTelaatual] = useState('CriarAtendimento');
  const [ambiente,setAmbiente] = useState(null);
  const [param,setParam] = useState(null);
  const [paramestado,setParamestado] = useState(null);
  const [paramacolhido,setParamacolhido] = useState(null);
  const [paramtratamento,setParamtratamento] = useState(null);
  const [novo,setNovo] = useState(false);
  const [loadmenu,setLoadmenu] = useState(false);
  const [openmodal,setOpenmodal] = useState(false);
  const [listamenu,setListamenu] = useState([]);
  let menuCache = null;


  useEffect(() => {
        if (menuCache) {
            setListamenu(menuCache);
            return;
        }

        axios
            .get(`${endpoint}/menu?listagem=S&menu=S`, {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'multipart/form-data',
                    Authorization: 'Bearer ' + token,
                },
            })
            .then((result) => {
                menuCache = result.data.data;
                setListamenu(menuCache);
                setLoadmenu(true)
            });
  }, [loadmenu]);
//   useEffect(() => {
//      document.documentElement.setAttribute('data-coreui-theme', theme_light);
//      //setTelaatual()
//   })

  const scrollToId = (id) => {
       const element = document.getElementById(id);
       if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
       }
  };

  const AtualizaTela = () =>{
    setNovo(!novo)
  }

  const ExibeLayout = (props) => {
    console.log(props)
    let dados = null
    let id = null
    scrollToId('idmain')
    switch( props.tela) {

        case "Acolhido":
            return(<Acolhido tela={setTelaatual} param={param} estadovalor={paramestado} altera={setParam} setacolhido={setParamacolhido}/>)
        break
        case "ListaAcolhidos":
            return(<ListaAcolhidos tela={setTelaatual} altera={setParam} alteraestado={setParamestado}/>)
        break
        case "Passes":
            return(<Passe tela={setTelaatual} param={param} altera={setParam}/>)
        break
        case "ListaPasses":
            return(<ListaPasses tela={setTelaatual} altera={setParam}/>)
        break
        case "FocoEnergetico":
            return(<FocoEnergetico tela={setTelaatual} param={param}/>)
        break
        case "ListaFocoEnergeticos":
            return(<ListaFocoEnergetico tela={setTelaatual} altera={setParam}/>)
        break
        case "CondicaoEnergetica":
            return(<CondicaoEnergetica tela={setTelaatual} param={param}/>)
        break
        case "ListaCondicaoEnergeticas":
            return(<ListaCondicaoEnergetica tela={setTelaatual} altera={setParam}/>)
        break
        case "Fortalecimento":
            return(<Fortalecimento tela={setTelaatual} param={param}/>)
        break
        case "ListaFortalecimentos":
            return(<ListaFortalecimento tela={setTelaatual} altera={setParam}/>)
        break
        case "Limpeza":
            return(<Limpeza tela={setTelaatual} param={param}/>)
        break
        case "ListaLimpezas":
            return(<ListaLimpeza tela={setTelaatual} altera={setParam}/>)
        break
        case "Alerta":
            //const Alerta = lazy(() => import('./cadastros/Alerta'))
            return(<Alerta tela={setTelaatual} param={param}/>)
        break
        case "ListaAlertas":
            //const ListaAlerta = lazy(() => import('./listagem/ListaAlerta'))
            return(<ListaAlerta tela={setTelaatual} altera={setParam}/>)
        break
        case "TipoTratamento":
            //const Alerta = lazy(() => import('./cadastros/Alerta'))
            return(<TipoTratamento tela={setTelaatual} param={param}/>)
        break
        case "ListaTipoTratamentos":
            //const ListaAlerta = lazy(() => import('./listagem/ListaAlerta'))
            return(<ListaTipoTratamento tela={setTelaatual} altera={setParam}/>)
        break
        case "Colaborador":
            return(<Colaborador tela={setTelaatual} param={param} estadovalor={paramestado}/>)
        break
        case "ListaColaboradores":
            return(<ListaColaboradores tela={setTelaatual} altera={setParam} alteraestado={setParamestado}/>)
        break
        case "Ficha":
            return(<Ficha/>)
        break
        case "Tratamento":
            return(<Tratamento tela={setTelaatual} param={param} setacolhido={setParamacolhido} setratamento={setParamtratamento}/>)
        break
        case "ListaTratamentos":
            return(<ListaTratamentos tela={setTelaatual} altera={setParam} setacolhido={setParamacolhido}/>)
        break
        case "Ocupacao":
            return(<Ocupacao tela={setTelaatual} param={param}/>)
        break
        case "ListaOcupacao":
            return(<ListaOcupacao tela={setTelaatual} altera={setParam}/>)
        break
        case "ControlePresenca":
            return(<ControlePresenca tela={setTelaatual} altera={setParam} setacolhido={setParamacolhido} acolhidoparam={paramacolhido} tratamento={paramtratamento}/>)
        break
        case "ListaPublicoFoco":
            return(<ListaPublicoFoco tela={setTelaatual} altera={setParam}/>)
        break
        case "PublicoAlvo":
            return(<PubicoFoco tela={setTelaatual} param={param}/>)
        break
        case "Evento":
            return(<Evento tela={setTelaatual} param={param} estadovalor={paramestado}/>)
        break
        case "ListaEventos":
            return(<ListaEventos tela={setTelaatual} altera={setParam} alteraestado={setParamestado}/>)
        break
        case "ListaCategoriaEvento":
            return(<ListaCategoriaEvento tela={setTelaatual} altera={setParam}/>)
        break
        case "CategoriaEvento":
            return(<CategoriaEvento tela={setTelaatual} param={param}/>)
        break
        case "ListaPalestras":
            return(<ListaPalestra tela={setTelaatual} altera={setParam} alteraestado={setParamestado}/>)
        break
        case "Palestra":
            return(<Palestra tela={setTelaatual} param={param} estadovalor={paramestado}/>)
        break
        case "ListaOcorrencias":
            return(<ListaOcorrenciaPasse tela={setTelaatual} altera={setParam}/>)
        break
        case "Ocorrencia":
            return(<OcorrenciaPasse tela={setTelaatual} param={param}/>)
        break
        case "Curso":
            return(<Cursos tela={setTelaatual} param={param} estadovalor={paramestado}/>)
        break
        case "ListaCursos":
            return(<ListaCursos tela={setTelaatual} altera={setParam} alteraestado={setParamestado}/>)
        break
        case "Autor":
            return(<Autor tela={setTelaatual} param={param}/>)
        break
        case "ListaAutores":
            return(<ListaAutores tela={setTelaatual} altera={setParam}/>)
        break
        case "Editora":
            return(<Editora tela={setTelaatual} param={param}/>)
        break
        case "ListaEditoras":
            return(<ListaEditoras tela={setTelaatual} altera={setParam}/>)
        break
        case "ListaLivros":
            return(<ListaLivros tela={setTelaatual} altera={setParam}/>)
        break
        case "Livro":
            return(<Livros tela={setTelaatual} param={param}/>)
        break
        case "PrecoLivro":
            return(<PrecoLivro tela={setTelaatual} param={param}/>)
        break
        case "Pix":
            return(<Pix tela={setTelaatual} param={param}/>)
        break
        case "ListaStatusTratamentos":
            return(<ListaStatusTratamento tela={setTelaatual} altera={setParam}/>)
        break
        case "Status":
            return(<Status tela={setTelaatual} param={param}/>)
        break
        case "ListaPresenca":
            return(<ListaPresenca tela={setTelaatual} altera={setParam}/>)
        break
        case "ListaCategoriaVideo":
            return(<ListaCategoriaVideo tela={setTelaatual} altera={setParam}/>)
        break
        case "CategoriaVideo":
            return(<CategoriaVideo tela={setTelaatual} param={param}/>)
        break
        case "Video":
            return(<Video tela={setTelaatual} param={param}/>)
        break
        case "ListaVideos":
            return(<ListaVideo tela={setTelaatual} altera={setParam}/>)
        break
        case "ListaDepartamento":
            return(<ListaDepartamento tela={setTelaatual} altera={setParam}/>)
        break
        case "Departamento":
            return(<Departamento tela={setTelaatual} param={param}/>)
        break
        case "ListaEntradasEstoque":
            return(<ListaEntradasEstoque tela={setTelaatual} altera={setParam}/>)
        break
        case "EntradaEstoque":
            return(<EntradaEstoque tela={setTelaatual} param={param}/>)
        break
        case "ListaSaidasEstoque":
            return(<ListaSaidasEstoque tela={setTelaatual} altera={setParam}/>)
        break
        case "SaidaEstoque":
            return(<SaidaEstoque tela={setTelaatual} param={param}/>)
        break
        case "Apresentacao":
            return(<Apresentacao tela={setTelaatual} param={param}/>)
        break
        case "ListaApresentacao":
        return(<ListaApresentacao tela={setTelaatual} altera={setParam}/>)
        break
        case "Humor":
            return(<Humor tela={setTelaatual} param={param}/>)
        break
        case "ListaHumor":
        return(<ListaHumor tela={setTelaatual} altera={setParam}/>)
        break
        case "Reativo":
            return(<Reativo tela={setTelaatual} param={param}/>)
        break
        case "ListaReativo":
        return(<ListaReativo tela={setTelaatual} altera={setParam}/>)
        break
        case "ListaPassivo":
        return(<ListaPassivos tela={setTelaatual} altera={setParam}/>)
        break
        case "Passivo":
        return(<Passivo tela={setTelaatual} param={param}/>)
        break
        case "ListaSono":
        return(<ListaSono tela={setTelaatual} altera={setParam}/>)
        break
        case "Sono":
        return(<Sono tela={setTelaatual} param={param}/>)
        break
        case "ListaGravidade":
        return(<ListaGravidade tela={setTelaatual} altera={setParam}/>)
        break
        case "Gravidade":
        return(<Gravidade tela={setTelaatual} param={param}/>)
        break
        case "ListaRelatadas":
        return(<ListaRelatadas tela={setTelaatual} altera={setParam}/>)
        break
        case "Relatadas":
        return(<Relatadas tela={setTelaatual} param={param}/>)
        break
        case "ListaDiaPasse":
        return(<ListaDiaPasse tela={setTelaatual} altera={setParam}/>)
        break
        case "DiaPasse":
        return(<DiaPasse tela={setTelaatual} param={param}/>)
        break
        case "ListaOrientacaoCasa":
        return(<ListaOrientacaoCasa tela={setTelaatual} altera={setParam}/>)
        break
        case "OrientacaoCasa":
        return(<OrientacaoCasa tela={setTelaatual} param={param}/>)
        break
        case "ListaOrientacaoExterna":
        return(<ListaOrientacaoExterna tela={setTelaatual} altera={setParam}/>)
        break
        case "OrientacaoExterna":
        return(<OrientacaoExterna tela={setTelaatual} param={param}/>)
        break
        case "FichaEntrevista":
        return(<FichaEntrevista tela={setTelaatual} param={param}/>)
        break
        case "ListaFichaEntrevista":
        return(<ListaFichaEntrevista tela={setTelaatual} altera={setParam}/>)
        break
        case 'AssociarEntrevista':
        return(<AssociarEntrevista tela={setTelaatual} param={param}/>)
        break
        case "FaixaIdade":
        return(<FaixaIdade tela={setTelaatual} param={param}/>)
        break

        case "ListaFaixaIdade":
            return(<ListaFaixaIdade tela={setTelaatual} altera={setParam} />)
        break

        case "TipoFuncionalidade":
            return(<TipoFuncionalidade tela={setTelaatual} param={param}/>)
        break

        case "ListaTipoFuncionalidade":
            return(<ListaTipoFuncionalidade tela={setTelaatual} altera={setParam}/>)
        break

        case "Funcionalidade":
            return(<Funcionalidade tela={setTelaatual} param={param}/>)
        break

        case "ListaFuncionalidade":
            return(<ListaFuncionalidade tela={setTelaatual} altera={setParam} />)
        break

        case "Menu":
            return(<Menu tela={setTelaatual} param={param} atualizamenu={setLoadmenu}/>)
        break

        case "ListaMenu":
            return(<ListaMenu tela={setTelaatual} altera={setParam}/>)
        break

        case "InfTecnica":
          return (
            <InfTecnica tela={setTelaatual} param={param} mudaambiente={setAmbiente}/>
          )
        break

        case "ListaInfTecnica":
            return (
                <ListaInfTecnica tela={setTelaatual} altera={setParam}/>
        );

        case "InfAssefrak":
            return (<InfAssefrak tela={setTelaatual} param={param} />)
        break;

        case "ListaInfAssefrak":
           return (<ListaInfAssefrak tela={setTelaatual} altera={setParam} />);
        break;

        case "PesquisaSistema":
           console.log('okdfdffddffd')
           setOpenmodal(true)
           setTelaatual('')
           //return(<ModalPesquisa open={openmodal} close={setOpenmodal(false)}/>)
        break;

        case "GrafEntrevistas":
            return (<GraficoEntrevista tela={setTelaatual} param={param} />)
        break;

        case "GrafTratamentos":
            return (<GraficoTratamento tela={setTelaatual} param={param} />)
        break;

        case "Mural":
            return (<Mural tela={setTelaatual} param={param} />)
        break;

        case "ListaMural":
            return(<ListaMural tela={setTelaatual} altera={setParam}/>)
        break

        case "CategoriaPortifolio":
            return (<CategoriaPortifolio tela={setTelaatual} param={param} />)
        break;

        case "ListaCategoriaPortifolio":
            return(<ListaCategoriaPortifolio tela={setTelaatual} altera={setParam}/>)
        break

        case "Portifolio":
            return (<Portifolio tela={setTelaatual} param={param} />)
        break;

        case "ListaPortifolio":
            return (<ListaPortifolio tela={setTelaatual} altera={setParam}/>)
        break;

        case "CriarAtendimento":
            return (<CriarAtendimento tela={setTelaatual} altera={setParam}/>)
        break;

        case "AtendimentosAgendados":
            return (<AtendimentosAgendados tela={setTelaatual} altera={setParam}/>)
        break;

     }
  }


if (listamenu.length === 0) {
    return <div>Loading menu...</div>;
}

    return (
        <>
            <ModalPesquisa open={openmodal} close={() => setOpenmodal(false)} ExibeTela={setTelaatual}/>
            <HeaderAdmin
                amb={ambiente}
                lista={listamenu}
                tela={setTelaatual}
                alteraficha={setParamacolhido}
                altera={setParam}
                mudatela={AtualizaTela}
                pesquisa={(e)=>setOpenmodal(true)}
            />

            <main id="idmain" className="main">
                <Suspense fallback={<div>Loading dashboard view...</div>}>
                    <ExibeLayout muda={novo} tela={telaatual}/>
                </Suspense>
            </main>

            <FooterAdmin/>
        </>
    )

}

export default Main
