"use client";

import React from "react";
import clsx from "clsx";
import { Container } from "@/ui/components/container/container";
import { Logo } from "@/ui/design-system/logo/logo";
import { Typography } from "@/ui/design-system/typography/typography";
import { Button } from "@/ui/design-system/button/button";
import { TbLogin2 } from "react-icons/tb";
import { FcRegisteredTrademark } from "react-icons/fc";
import Link from "next/link";
import { ActiveLink } from "./active-link";




interface Props {
    className?: string;
    
}

export const Navigation = ({ className }: Props) => {
    return (
        <Container className={clsx("flex flex-row items-center justify-between px-4 py-4 bg-[var(--blackGreen)]", className)}>
            <div className="flex flex-row gap-4 items-center">
                <Logo size="medium"/>
                <div className="flex flex-col items-start">
                    <div>
                        <h1 className="font-bold text-2xl text-[var(--text-primary-color)]"> Tournoi de Golf-CLC</h1>
                    </div>
                    <Typography 
                        variant="caption1" 
                        component="span"
                        weight="bold" 
                        theme="septenary"
                    > 
                        Bienvenue sur le site du tournoi de 
                        golf annuel du Collège La Cité
                    </Typography>

                </div>
                
            </div>
            <div className="flex flex-row gap-4 items-center">
                <Typography 
                    variant="body-lg" 
                    component="span"
                    weight="bold" 
                    theme="septenary"
                    className="flex flex-row gap-4"
                >
                    <ActiveLink href="/">Accueil</ActiveLink>
                    <ActiveLink href="/administrateur">Admin Dashbord</ActiveLink>
                    <ActiveLink href="/tournoi">Tournoi</ActiveLink>
                    <ActiveLink href="/about">À propos</ActiveLink>
                
                </Typography>
                
                <Button 
                    size="medium" 
                    variant="secondary" 
                    icon={{icon: FcRegisteredTrademark}}
                    baseURL="/Tournoi/inscription"
                    linkType="internal"
                    isloading={false}
                    action={() => {
                        window.location.href = "/Tournoi/inscription";
                        
                    }}
                    
                     >
                    S'inscrire
                </Button>
                <Button 
                    size="medium" 
                    variant="tertiary" 
                    icon={{icon: TbLogin2}} 
                    baseURL="/auth/login"
                    linkType="internal"
                    isloading={false}
                    action={() => {
                        window.location.href = "/auth/login";
                        
                    }}
                >
                    Se connecter
                </Button>


            </div>

        </Container>
    );
}