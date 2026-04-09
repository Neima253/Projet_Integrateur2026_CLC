import Link from "next/link";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { AppLink } from "@/types/app-links";
import { FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa6";
import { FiLinkedin } from "react-icons/fi";


const FooterNavLink : AppLink[] = [

    {
        baseUrl: "/",
        label: "Accueil",
        type: "internal"
    },
    {
        baseUrl: "/dashboard",
        label: "Dashboard",
        type: "internal"
    },
    {
        baseUrl: "/tournoi",
        label: "Tournoi",
        type: "internal"
    },
    {
        baseUrl: "/about",
        label: "A propos",
        type: "internal"
    },
];

const FooterContactLink : AppLink[] = [
    
    {
        baseUrl: "#/",
        label: "Mon espace",
        type: "internal"
    },
    {
        baseUrl: "#/",
        label: "Inscription",
        type: "internal"
    },
    {
        baseUrl: "#/",
        label: "Contactez-nous",
        type: "internal"
    },
    {
        baseUrl: "#/",
        label: "Support",
        type: "internal"
    },

]

export const FooterSocialLink : AppLink[] = [

    {
        baseUrl: "https://www.facebook.com",
        label: "Facebook",
        type: "external",
        icon: FaFacebook
    },
    {
        baseUrl: "https://www.twitter.com",
        label: "Twitter",
        type: "external",
        icon: FaTwitter
    },
    {
        baseUrl: "https://www.linkedin.com",
        label: "LinkedIn",
        type: "external",
        icon: FiLinkedin
    },
    {
        baseUrl: "https://www.instagram.com",
        label: "Instagram",
        type: "external",
        icon: FaInstagram
    },

]

const FooterOtherLink : AppLink[] = [
    
    {
        baseUrl: "#/",
        label: "Politique de confidentialité",
        type: "internal"
    },
    {
        baseUrl: "#/",
        label: "Conditions d'utilisation",
        type: "internal"
    },
    {
        baseUrl: "#/",
        label: "FAQ",
        type: "internal"
    },
    {
        baseUrl: "#/",
        label: "Aide",
        type: "internal"
    },

]


export const FooterLinksColumn = [

    {
        title: "Navigation",
        links: FooterNavLink
    },
    {
        title: "Contact",
        links: FooterContactLink
    },
    {
        title: "Réseaux Sociaux",
        links: FooterSocialLink
    },
    {
        title: "Autres",
        links: FooterOtherLink
          
    },

];




// ({ href, children, className }: Props) => {
//     const pathname = usePathname();
//     const isActive : boolean = useMemo(() => {return pathname === href }, [ pathname, href]);

//     return (

//         <Link href={href} className={clsx(isActive && "font-bold text-[var(--tertiary-color)]", className)}>
//             {children}
//         </Link>

//     );
// }