// Site public de Jourli : apparitions au défilement, sommaire actif, page « Rejoindre ».
(() => {
  "use strict";

  // 1. Les blocs apparaissent en douceur quand ils arrivent à l'écran.
  const blocs = document.querySelectorAll(".apparait");
  if ("IntersectionObserver" in window) {
    const observateur = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((entree) => {
          if (entree.isIntersecting) {
            entree.target.classList.add("visible");
            observateur.unobserve(entree.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    blocs.forEach((bloc) => observateur.observe(bloc));
  } else {
    blocs.forEach((bloc) => bloc.classList.add("visible"));
  }

  // 2. Sommaire de la politique : le point lu est surligné.
  const liensSommaire = document.querySelectorAll(".sommaire a");
  if (liensSommaire.length && "IntersectionObserver" in window) {
    const parId = {};
    liensSommaire.forEach((lien) => {
      parId[lien.getAttribute("href").slice(1)] = lien;
    });
    const suivi = new IntersectionObserver(
      (entrees) => {
        entrees.forEach((entree) => {
          if (!entree.isIntersecting) return;
          liensSommaire.forEach((l) => l.classList.remove("actif"));
          const lien = parId[entree.target.id];
          if (lien) lien.classList.add("actif");
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    document.querySelectorAll(".regle[id]").forEach((regle) => suivi.observe(regle));
  }

  // 3. Page « Rejoindre » : le code reçu (?code=… ou ?c=…) s'affiche en grand.
  const zoneCode = document.getElementById("code-invitation");
  if (!zoneCode) return;
  const params = new URLSearchParams(window.location.search);
  const brut = params.get("code") || params.get("c") || "";
  const code = brut.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
  const boutonCopier = document.getElementById("copier-code");
  const boutonOuvrir = document.getElementById("ouvrir-app");
  const message = document.getElementById("message-copie");
  const dire = (texte) => {
    if (message) message.textContent = texte;
  };
  if (code) {
    zoneCode.textContent = code;
    document.getElementById("avec-code").hidden = false;
    document.getElementById("sans-code").hidden = true;
    if (boutonOuvrir) boutonOuvrir.href = "jourli://rejoindre/" + encodeURIComponent(code);
  }
  if (boutonCopier) {
    boutonCopier.addEventListener("click", () => {
      const echec = () => dire("Copie impossible : recopie le code à la main.");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(code)
          .then(() => dire("Code copié. Colle-le dans Proches › Rejoindre par code."), echec);
      } else {
        echec();
      }
    });
  }
})();
