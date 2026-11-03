"use client";

// Basado en "Colourful Text" de Aceternity UI (https://ui.aceternity.com).
// Ajustes para FixMyCity: acentos técnicos de la marca, palabras que no se parten al saltar de
// línea, texto accesible para lectores de pantalla y sin animación si la persona pidió
// reducir el movimiento.

import React from "react";
import { motion, useReducedMotion } from "motion/react";

// Acentos técnicos con contraste suficiente sobre el fondo oscuro de la portada.
const BRAND_COLORS = [
  "#5b8cff",
  "#00c2e0",
  "#ffc21a",
  "#ff7a2f",
  "#9b9bff",
  "#7fe3f2",
];

export default function ColourfulText({
  text,
  colors = BRAND_COLORS,
}: {
  text: string;
  colors?: string[];
}) {
  const reducedMotion = useReducedMotion();
  const [currentColors, setCurrentColors] = React.useState(colors);
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    if (reducedMotion) return;
    const interval = setInterval(() => {
      const shuffled = [...colors].sort(() => Math.random() - 0.5);
      setCurrentColors(shuffled);
      setCount((prev) => prev + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, [colors, reducedMotion]);

  if (reducedMotion) {
    return <span style={{ color: colors[0] }}>{text}</span>;
  }

  let index = 0;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <React.Fragment key={`${w}-${word}`}>
            {w > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {word.split("").map((char) => {
                const i = index++;
                return (
                  <motion.span
                    key={`${char}-${count}-${i}`}
                    initial={{ y: 0 }}
                    animate={{
                      color: currentColors[i % currentColors.length],
                      y: [0, -3, 0],
                      scale: [1, 1.01, 1],
                      filter: ["blur(0px)", "blur(5px)", "blur(0px)"],
                      opacity: [1, 0.8, 1],
                    }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                    className="inline-block whitespace-pre"
                  >
                    {char}
                  </motion.span>
                );
              })}
            </span>
          </React.Fragment>
        ))}
      </span>
    </>
  );
}
