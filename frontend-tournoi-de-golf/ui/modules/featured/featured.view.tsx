import { Container } from "@/ui/components/container/container"
import { Button } from "@/ui/design-system/button/button"


interface FeaturedProps {
    
    nom?: string;
    description?: string;
    yearOfVictory?: number;
    imageUrl?: string;
    imageAlt?: string;
}




const featuredData: FeaturedProps[] = [
    {
        nom: "Peuyo Ngassa",
        description: "Vainqueur du tournoi de golf",
        yearOfVictory: 2024,
        imageUrl: "/assets/images/pexels-styves.jpg",
        imageAlt: "Peuyo Ngassa",
    },
    
    {
        nom: "Pelena Fadimatou",
        description: "Vainqueur du tournoi de golf",
        yearOfVictory: 2025,
        imageUrl: "/assets/images/pexels-styves.jpg",
        imageAlt: "Pelena Fadimatou",
    },
    {
        nom: "Neima Mohamed",
        description: "Vainqueur du tournoi de golf",
        yearOfVictory: 2026,
        imageUrl: "/assets/images/pexels-styves.jpg",
        imageAlt: "Neima Mohamed",
    },

]

export const FeaturedView = () => {

    const featuredDataList = featuredData.map((item, index) => (
        <div key={index} className="flex flex-row items-center text-center">
            
               <div className="flex flex-col items-center bg-black gap-2"> 
                    <img src={item.imageUrl} alt={item.imageAlt} className=""/>
                
                    <h3 className="text-lg font-bold text-[var(--text-primary-color)]">{item.nom}</h3>
                    <p className="text-sm text-[var(--text-primary-color)]">{item.description}</p>
                    <p className="text-sm text-[var(--text-primary-color)]">{item.yearOfVictory}</p>
                </div>
            
        
            
        </div>
    ))

    return(
          <Container className="grid grid-cols-1 lg:grid-cols-24 lg:items-center grid-flow-col bg-[var(--darkBlue)]">
                <div className="col-span-18 ">
                    <div className="grid grid-rows-1 grid-flow-col gap-1 overflow-x-auto auto-cols-[minmax(220px,1fr)] ">
                        {featuredDataList}
                    </div>
               
                </div>
            
             <div className="lg:col-span-6  justify-center items-center flex flex-col gap-4 text-center">
                
                <h2 className="text-2xl font-bold text-[var(--text-primary-color)]">Nos Champions</h2>
                <p className="text-sm text-[var(--text-secondary-color)]">Découvrez les champions de notre tournoi de golf annuel</p>
                <Button
                    size="large"
                    variant="blackButton"
                    action={() => console.log("Voir tous les champions")}
                    baseURL="#/"   
                >
                    Voir tous les champions
                </Button>
             </div>
          </Container>
    )
}
        

