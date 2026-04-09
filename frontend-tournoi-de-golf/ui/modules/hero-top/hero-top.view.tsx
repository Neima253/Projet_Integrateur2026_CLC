
import React from "react";
import { Container } from "@/ui/components/container/container";
import Image from "next/image";
import { Typography } from "@/ui/design-system/typography/typography";
import { Button } from "@/ui/design-system/button/button";
export const HeroTopView = () => {

    return (


            <Container className=" relative isolate pt-40 overflow-hidden pb-60">
                    {/* <div className= "absolute inset-0 z-[1]  bg-black/20"> */}
                        
                        <div className="w-full p-15 max-w-2xl justify-center space-y-5 text-center absolute inset-0 z-[1]  bg-black ">

                            <Typography
                                variant="h5"
                                component="h1"
                                theme="septenary"
                                className="max-w-lg"
                            >
                                Participez au tournoi de golf annuel du Collège La Cité!
                            </Typography>
                            <Typography
                                variant="body-lg"
                                component="p"
                                theme="septenary"
                                className="max-w-lg"
                            >
                                Rejoignez-nous pour une journée de compétition amicale, de réseautage et de plaisir sur le parcours de golf. Inscrivez-vous dès maintenant pour réserver votre place!
                            </Typography>
                            <div className="flex flex-row gap-4 justify-center">
                                <Button
                                    size="medium"
                                    variant="secondary"
                                    action={() => console.log("Inscrivez-vous maintenant!")}
                                >
                                    S'inscrire
                                </Button>
                                <Button
                                    size="medium"
                                    variant="accent"
                                    action={() => console.log("En savoir plus")}
                                >
                                    En savoir plus
                                </Button>
                            </div>
                        </div>
                        
                    {/* </div> */}
                    <Image
                        src="/assets/images/pexels-kampus1.jpg"
                        alt="Image de golf"
                        width={900}
                        height={600}
                        className="absolute top-0 right-0 z-0"
                    />
            </Container>

    )
}