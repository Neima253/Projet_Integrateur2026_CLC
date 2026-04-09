"use client"
import { Container } from "@/ui/components/container/container"
import { Button } from "@/ui/design-system/button/button"
import { url } from "inspector";
import { text } from "stream/consumers";

// export const InscriptionDescriptionView = () => {

//     return (

//         <>
//             <Container className="w-full max-w-none grid grid-cols-24 items-center">
//                 <div className="w-full lg:col-span-12 gap-4 bg-[var(--secondary-color)]">
//                     <div className="w-full h-full flex flex-col items-center text-center gap-4">
//                         {/* <img src="/assets/images/pexels-styves.jpg" alt="Inscription" className="w-full h-auto object-cover"/> */}
//                         <h2 className="text-2xl font-bold text-[var(--text-primary-color)]">Défier vos collègues et réseauter avec d'anciens collègues et entreprises</h2>
//                         <p className="text-sm text-[var(--text-secondary-color)]">Rejoignez-nous pour une journée de golf, de réseautage et de plaisir au Collège La Cité. Inscrivez-vous dès aujourd'hui pour garantir votre place dans notre tournoi annuel de golf et vivre une expérience inoubliable sur le green !</p>
//                         <div className=" flex flex-row gap-10 items-center justify-between">

//                                 <Button
//                                 size="medium"
//                                 variant="blackButton"
                            
//                             >
//                                 S'inscrire
//                             </Button>
//                             <Button
//                                 size="medium"
//                                 variant="secondary"
                            
//                             >
//                                 En savoir plus
//                             </Button>
//                         </div>

//                     </div>
                    
//                 </div>
//                 <div className="w-full lg:col-span-12 gap-4 bg-[var(--secondary-color)]">
//                     <div className="w-full h-full flex flex-col items-center text-center gap-4">

//                         {/* <img src="/assets/images/pexels-styves.jpg" alt="Inscription" className="w-full h-auto object-cover"/> */}
//                         <h2 className="text-2xl font-bold text-[var(--text-primary-color)]">Sponsorisez notre événement</h2>
//                         <p className="text-sm text-[var(--text-secondary-color)]">Devenez partenaire de notre tournoi annuel de golf et bénéficiez d'une visibilité exceptionnelle. Contactez-nous pour découvrir nos options de sponsoring et soutenir cet événement unique !</p>
                        
//                         <div className=" flex flex-row gap-10 items-center justify-between">

//                                 <Button
//                                 size="medium"
//                                 variant="blackButton"
                            
//                             >
//                                 Sponsoriser
//                             </Button>
//                             <Button
//                                 size="medium"
//                                 variant="secondary"
                            
//                             >
//                                 En savoir plus
//                             </Button>
//                         </div>
//                     </div>
                    
//                 </div>
//             </Container>
//         </>
//     )

// }

const cards = [
  {
    title:
      "Défier vos collègues et réseauter avec d'anciens collègues et entreprises",
    description:
      "Rejoignez-nous pour une journée de golf, de réseautage et de plaisir au Collège La Cité. Inscrivez-vous dès aujourd'hui pour garantir votre place dans notre tournoi annuel de golf et vivre une expérience inoubliable sur le green !",
    ctaPrimary: "S'inscrire",
    ctaSecondary: "En savoir plus",
    backgroundColor: "bg-[var(--senary-color)]",
    textColor: "text-[var(--text-secondary-color)]",
    url1: "/Tournoi/inscription/inscriptionEmploye",
    url2: "/about",
  },
  {
    title: "Sponsorisez notre événement",
    description:
      "Devenez partenaire de notre tournoi annuel de golf et bénéficiez d'une visibilité exceptionnelle. Contactez-nous pour découvrir nos options de sponsoring et soutenir cet événement unique !",
    ctaPrimary: "Sponsoriser",
    ctaSecondary: "En savoir plus",
    backgroundColor: "bg-[var(--bg-quaternary-color)]",
    textColor: "text-[var(--text-primary-color)]",
    url1: "/Tournoi/inscription/inscriptionCommanditaire",
    url2: "/about",
  },
];

export const InscriptionDescriptionView = () => {
  return (
    <Container className="w-full max-w-none">
      <div className="grid grid-cols-1 lg:grid-cols-2 items-stretch auto-rows-fr">
        {cards.map((card, index) => (
          <div
            key={index}
            className={`h-full min-h-[360px] p-20 flex flex-col items-center text-center gap-10 ${card.backgroundColor}`}
          >
            <h2 className={`text-2xl font-bold ${card.textColor}`}>
              {card.title}
            </h2>

            <p className={`text-sm ${card.textColor} flex-1`}>
              {card.description}
            </p>

            <div className="flex flex-row gap-4 items-center justify-center">
              <Button 
                  size="medium" 
                  variant="blackButton" 
                  baseURL={card.url1}
                  action={onClick => window.location.href = card.url1}>
                {card.ctaPrimary}
              </Button>
              <Button 
                  size="medium" 
                  variant="secondary" 
                  baseURL={card.url2}
                  action={onClick => window.location.href = card.url2}>
                {card.ctaSecondary}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
};