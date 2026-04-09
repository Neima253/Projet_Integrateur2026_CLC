"use client";

import { CommanditairesView } from "./commanditaires/commanditaires.view";
import { Diaporama } from "./diaporama/diaporama.view"
import { FeaturedView } from "./featured/featured.view"
import { HeroTopView } from "./hero-top/hero-top.view"
import { InscriptionDescriptionView } from "./inscriptionDescription/inscriptionDescription"


export const LandingPageView = () => {
    return (

        <>

            <HeroTopView />
            <FeaturedView /> 
            <InscriptionDescriptionView />
            <Diaporama />
            <CommanditairesView />
        </>
    )
}