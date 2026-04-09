"use client";

import { LinkType } from "@/lib/link-type";
import { IconType } from "react-icons";

export interface AppLink {
    baseUrl: string;
    label: string;
    type: LinkType;
    icon?: IconType; // Optionnel, pour les liens sociaux

}

export interface AppLinkGroup {
    title: string;
    links: AppLink[];
}