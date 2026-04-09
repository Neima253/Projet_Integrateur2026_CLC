"use client";

import { Container } from "@/ui/components/container/container";
import { Logo } from "@/ui/design-system/logo/logo";
import Image from "next/image";
import Link from "next/link";

interface commanditaireItem {

    IdCommanditaire: number;
    NomEntreprise: string;
    Image: string;
    baseUrl?: string;
    className?: string;
};
 
const commanditairesList : commanditaireItem[] = [

    {
        IdCommanditaire: 1,
        NomEntreprise: "Association des Etudiants de La Cité",
        Image: "/assets/images/logo-aecite.jpg",
        baseUrl: "https://www.aecite.ca/"
    },
    {
        IdCommanditaire: 2,
        NomEntreprise: "Le Bistrot",
        Image: "/assets/images/logo-le-bistrot.avif",
        baseUrl: "https://www.le801.ca/"
    },
    {
        IdCommanditaire: 3,
        NomEntreprise: "Les Coyotes",
        Image: "/assets/images/logo-les-coyotes.png",
        baseUrl: "https://www.mescoyotes.ca/landing/index"
    },
    {
        IdCommanditaire: 4,
        NomEntreprise: "Desjardins",
        Image: "/assets/images/desjardins-logo.png",
        baseUrl: "https://www.desjardins.com/"
    },
   

];

export const CommanditairesView = () => {

    const commanditairesDataList = commanditairesList.map((item) => (
        <div key={item.IdCommanditaire} className="flex flex-col items-center gap-4">
            <Link href={item.baseUrl || "#"} target="_blank" rel="noopener noreferrer">
                <Image src={item.Image} alt={item.NomEntreprise} width={150} height={150} className="object-contain" />
            </Link>
            <h3 className="text-lg font-bold text-[var(--text-primary-color)]">{item.NomEntreprise}</h3>
        </div>
    ))
    
    return (
            <Container className="grid  grid-cols-4 gap-20 text-center p-20 lg:items-center justify-center grid-flow-col bg-[var(--secondary-color)]">

                {commanditairesDataList}

            </Container>

    )
}