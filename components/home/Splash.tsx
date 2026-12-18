import { LogoMark } from "@/components/Logo";

/** Pantalla de entrada con el logo. Se muestra una vez por visita (sessionStorage). */
export function Splash() {
  return (
    <>
      <div id="splash" aria-hidden="true">
        <div className="sp-inner">
          <LogoMark className="sp-mark" draw />
          <div className="sp-div" />
          <div>
            <div className="sp-word"><span className="a">Soluciones</span></div>
            <div className="sp-word"><span className="b"><b>en</b> arquitectura</span></div>
            <div className="sp-word"><span className="b c"><b>e</b> inmobiliaria</span></div>
          </div>
        </div>
        <div className="sp-meta mono">
          <span>Arquitectura · Diseño · Construcción</span>
          <span className="sp-count">000</span>
        </div>
        <div className="sp-line" />
      </div>
      {/* Si ya se vio en esta visita, se oculta antes de pintar la página */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            "try{if(sessionStorage.getItem('ap-splash')){var s=document.getElementById('splash');s.classList.add('out','skip');document.body.classList.add('loaded')}}catch(e){}",
        }}
      />
    </>
  );
}
