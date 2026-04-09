"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/ui/components/container/container";
import { Typography } from "@/ui/design-system/typography/typography";
import { Button } from "@/ui/design-system/button/button";

type Slide = {
  id: number;
  src: string;
  alt: string;
  tournoi: string;
};

const localImages: Slide[] = [
  { id: 1, src: "/assets/images/pexels-kampus.jpg", alt: "Tournoi 2023", tournoi: "Tournoi 2023" },
  { id: 2, src: "/assets/images/pexels-styves.jpg", alt: "Tournoi 2024", tournoi: "Tournoi 2024" },
  { id: 3, src: "/assets/images/pexels-kampus1.jpg", alt: "Affrontement", tournoi: "Finale" },
  { id: 4, src: "/assets/images/pexels-kindelmedia.jpg", alt: "Clope de Gof", tournoi: "Clope de Gof" },
  { id: 5, src: "/assets/images/pexels-kindelmedia1.jpg", alt: "Star", tournoi: "Star" },
  { id: 6, src: "/assets/images/pexels-kindelmedia2.jpg", alt: "Préparation du champion 2026", tournoi: "Préparation du champion 2026" },
  { id: 7, src: "/assets/images/pexels-marcus.jpg", alt: "Saison 2026", tournoi: "Saison 2026" },
  { id: 8, src: "/assets/images/pexels-nadim.jpg", alt: "Equipements", tournoi: "Equipements" },
];

export const Diaporama = () => {
  // Mélange aléatoire une seule fois au chargement
  const shuffledSlides = useMemo(() => {
    return [...localImages].sort(() => Math.random() - 0.5);
  }, []);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!shuffledSlides.length) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % shuffledSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [shuffledSlides.length]);

  const current = shuffledSlides[index];

  if (!current) return null;

  return (
    <Container className="w-full max-w-none ">
      <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch">
        {/* Gauche: image */}
        <div className="relative min-h-[320px] overflow-hidden">
          <Image
            src={current.src}
            alt={current.alt}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute bottom-3 left-3 rounded bg-black/60 px-3 py-1 text-white text-sm">
            {current.tournoi}
          </div>
        </div>

        {/* Droite: texte */}
        <div className="flex flex-col bg-black justify-center gap-4 p-6 text-center">
          <Typography variant="h5" component="h2" theme="septenary">
            Galerie du tournoi
          </Typography>

          <Typography variant="body-lg" component="p" theme="septenary">
            Découvrez nos photos classées par tournoi, par année et par catégorie.
            Accédez à la galerie complète pour revivre les meilleurs moments.
          </Typography>

          <div className="flex gap-3 items-center justify-center">
            <Link href="/galerie">
              <Button size="medium" variant="secondary">
                Voir la galerie
              </Button>
            </Link>
            <Button
              size="medium"
              variant="accent"
              action={() => setIndex((prev) => (prev + 1) % shuffledSlides.length)}
            >
              Image suivante
            </Button>
          </div>
        </div>
      </div>
    </Container>
  );
};