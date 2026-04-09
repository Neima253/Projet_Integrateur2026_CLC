"use client";
import React from "react";
import { Container } from "@/ui/components/container/container";
import { Button } from "@/ui/design-system/button/button";
import { Typography } from "@/ui/design-system/typography/typography";
import Image from "next/image";
import Link from "next/link";
import { IconBase } from "react-icons/lib";
import { FaFacebook } from "react-icons/fa";
import { FaLinkedin } from "react-icons/fa";
import { FiInstagram, FiLinkedin } from "react-icons/fi";
import { FaTwitter } from "react-icons/fa6";
import { FooterLinksColumn} from "./foot-link";
import { LinkTypes } from "@/lib/link-type";
import { AppLinkGroup } from "@/types/app-links";
import { ActiveLink } from "../navigation/active-link";
import { SocialNetworksButtons } from "./socialNetworkButton/socialNetworkButtons";


interface Props {
    
}

export const Footer = ({}: Props) => {

    const currentYear: number = new Date().getFullYear();
    const FooterLinksNav = FooterLinksColumn.map((ColumnLinks) => (

        <FooterLinkTab key={ColumnLinks.title} data={ColumnLinks}/>
    ));
    
    return (
        // <footer className="bg-[var(--primary-color)] text-white py-4 text-center">
        //     <p>&copy; {currentYear} CLC Golf Tournament. Tous droits réservés.</p>
        // </footer>


        <div className=" text-white text-center bg-[var(--blackGreen)] px-10 py-10 space-y-4">
            <Container className="flex flex-row items-center justify-between" >
                <div className="flex flex-col gap-1 items-center">
                    <Typography variant="body-base" theme="septenary">
                        Tournoi de Golf {currentYear}!
                    </Typography>
                    <Typography variant="body-base" theme="septenary">
                        Visitez la Cite!
                    </Typography>
                    <a href="#" target ="_blank" className="text-white hover:text-[var(--tertiary-color)]">
                       <Image 
                            src="/assets/images/Logo-CLC5.png"
                            alt="Registration"
                            width={128}
                            height={128}
                        />
                    </a>
                </div>
             
                <div className="flex flex-row gap-20 items-center">
                       {FooterLinksNav}
                </div>  
                
            </Container>
            <Container className=" space-y-4">

                <hr className=" bg-[var(--tertiary-color)]"/>

                <div className=" flex flex-row justify-between items-center">

                    <Typography variant="body-base" theme="septenary">
                         &copy; {currentYear} Tournoi de Golf CLC. Fadimatou-Neima-Styve Tous droits réservés.
                    </Typography>
                    
                    <SocialNetworksButtons/>   
                    
                </div>
                
                
            </Container>
        </div>
    );
}

interface FooterLinkTabProps {
    data: AppLinkGroup;
}
export const FooterLinkTab = ({data}: FooterLinkTabProps) => {

    const linkList = data.links.map((link) => (

        <div key={link.label}>
            {link.type === LinkTypes.INTERNAL && (
                <ActiveLink href={link.baseUrl} className="text-white hover:text-[var(--tertiary-color)]">
                    {link.label}
                </ActiveLink>
            )}
            {link.type === LinkTypes.EXTERNAL && (
                <a href={link.baseUrl} target="_blank" className="text-white hover:text-[var(--tertiary-color)]">
                    {link.label}
                </a>
            )}      
        </div>
    )); 
    return (

        <div className="flex flex-col gap-1 items-center">
            <Typography
                variant="caption2"
                weight="bold"
                className="text-white"
            >
                {data.title}
            </Typography>

            <Typography variant="caption1" className="flex flex-col gap-1 items-center">
                 {linkList}
            </Typography>

        </div>
        
    );

}
   