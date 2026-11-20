// Cuándo se muestra la APP del celular y cuándo la web.
//
// La app (components/movil/) se ve SOLO cuando FixMyCity está instalada y se abre desde su
// ícono (modo "standalone"). En el navegador del celular se ve la web, igual que en la
// computadora. El servidor no puede saber si la página se abrió desde el ícono, así que:
// 1. La app instalada arranca en "/?origen=app" (ver app/manifest.ts) y el middleware deja
//    la cookie "fmc-app=1" para servir la versión app en las siguientes pantallas.
// 2. Este script corre antes de pintar y corrige la cookie si no coincide con cómo se abrió
//    (instalada sin cookie → la pone; navegador con cookie → la quita) y recarga una vez.
//
// Para probar la app sin instalarla: agregar ?probar-app=1 a la dirección (?probar-app=0 lo quita).

export const COOKIE_APP = "fmc-app";
export const ORIGEN_APP = "app";

export const MODO_APP_INICIAL = `try{var q=new URLSearchParams(location.search),p=q.get("probar-app");if(p==="1")localStorage.setItem("fmc:probar-app","1");if(p==="0")localStorage.removeItem("fmc:probar-app");var sa=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true,prueba=localStorage.getItem("fmc:probar-app")==="1",tiene=document.cookie.indexOf("${COOKIE_APP}=1")>=0,quiere=sa||prueba;if(quiere&&!tiene){document.cookie="${COOKIE_APP}=1;path=/;max-age=31536000;samesite=lax";window.__fmcRecarga=1;location.replace(location.href)}else if(!quiere&&tiene){document.cookie="${COOKIE_APP}=;path=/;max-age=0;samesite=lax";window.__fmcRecarga=1;location.replace(location.href)}}catch(e){}`;
