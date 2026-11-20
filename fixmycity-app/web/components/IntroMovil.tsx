"use client";

// Intro de entrada en el celular: el logo "FIX MY CITY" entra gigante y se comprime hasta
// quedar al centro, con dos ecos detrás que dan profundidad. Es solo CSS (transform y
// opacity, que el celular anima sin esfuerzo) y no descarga ninguna imagen: el JavaScript
// solo la quita al terminar o al tocarla.
//
// Se muestra una vez por sesión, solo en pantallas de celular, nunca en el panel municipal y
// nunca si el sistema pide "reducir movimiento". Lo decide INTRO_INICIAL antes de pintar la
// página (así no se ve un parpadeo del contenido antes de la intro).

import { useEffect } from "react";

const CLASE = "intro-movil";
const DURACION_MS = 2900;

export const INTRO_INICIAL = `try{var d=document.documentElement;if(!window.__fmcRecarga&&innerWidth<768&&!/^\\/(municipalidad|mapa-municipal|cola-prioridad|analiticas|configuracion)/.test(location.pathname)&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!sessionStorage.getItem("fmc:intro")){d.classList.add("${CLASE}");sessionStorage.setItem("fmc:intro","1")}}catch(e){}`;

function Logo({ className }: { className: string }) {
  return (
    <p className={className}>
      Fix
      <br />
      My
      <br />
      City
    </p>
  );
}

export function IntroMovil() {
  useEffect(() => {
    const raiz = document.documentElement;
    if (!raiz.classList.contains(CLASE)) return;
    const t = window.setTimeout(() => raiz.classList.remove(CLASE), DURACION_MS);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      className="intro"
      aria-hidden="true"
      onClick={() => document.documentElement.classList.remove(CLASE)}
    >
      <div className="intro-escena">
        <Logo className="intro-logo intro-eco intro-eco-2" />
        <Logo className="intro-logo intro-eco intro-eco-1" />
        <Logo className="intro-logo intro-principal" />
        <span className="intro-ate">Ate</span>
      </div>
      <p className="intro-lema">Tu barrio reporta · Ate lo resuelve</p>
    </div>
  );
}
