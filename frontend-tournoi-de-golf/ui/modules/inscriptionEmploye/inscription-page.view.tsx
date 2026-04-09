import { CommanditairesView } from "../commanditaires/commanditaires.view"
import { InscriptionDescriptionView } from "../inscriptionDescription/inscriptionDescription"
import { InscriptionHeroView } from "./inscription-hero/inscription-hero.view"

export const InscriptionPageView = () => {
    return (
        <>
            <InscriptionDescriptionView/>
            <InscriptionHeroView/>
            <CommanditairesView/>

        </>
    )
}