"use client";
import React from "react";
import clsx from "clsx";
// import { IconProps } from "@/types/iconProps";


import { IconType } from "react-icons";

import Link from "next/link";
import { LinkType, LinkTypes } from "@/lib/link-type";
import { IconProps } from "@/types/iconProps";
import { Spinner } from "../spinner/spinner";
/* eslint-disable react/require-default-props */
interface Props {

    size?: "small" | "medium" | "large";
    variant?: "accent" | "secondary" | "tertiary" | "outline"|"disabled"|"icon"|"blackButton";
    // icon?:  IconProps;
    icon?:  IconProps;
    iconPosition?: "left" | "right" | "top" | "bottom" | "center";
    iconTheme?: "accent" | "secondary" | "tertiary" ;
    isloading?: boolean;
    children?: React.ReactNode;
    disabled?: boolean;
    baseURL?: string;
    linkType?: LinkType;
    action?: Function;


}

export const Button = ({
    size = "medium",
    variant = "accent",
    icon,
    disabled,
    iconPosition = "right",
    iconTheme = "accent",
    isloading,
    children,
    baseURL,
    linkType = "internal",
    action = () => {

    }
}: Props) => {

    let variantStyles = "", sizeStyles = "", iconSize = ""; 
    const IconComponent = icon?.icon as unknown as React.ComponentType<{ size: string }> | undefined;
    switch (variant) {
        case "accent":
            variantStyles = "bg-[var(--primary-color)] text-white hover:bg-[var(--secondary-color)] rounded-[var(--border-radius-perso2)] cursor-not-allowed";
            break;
        case "secondary":
            variantStyles = "bg-gray-500 text-white hover:bg-[var(--secondary-color)] disabled:bg-gray-400 disabled:text-gray-700 rounded-[var(--border-radius-perso2)] disabled:cursor-not-allowed";
            break;
        case "tertiary":
            variantStyles = "bg-[var(--tertiary-color)] text-[var(--text-tertiary-color)] hover:bg-white rounded-[var(--border-radius-perso2)] disabled:bg-gray-400 disabled:text-gray-700 disabled:cursor-not-allowed";
            break;
        case "blackButton":
            variantStyles = "bg-[var(--blackGreen)] text-white hover:bg-[var(--primary-color)] hover:text-white hover:bg-[var(--secondary-color)] rounded-[var(--border-radius-perso2)] disabled:bg-gray-400 disabled:text-gray-700 disabled:cursor-not-allowed";
            break;
        case "outline":
            variantStyles = "border border-[var(--primary-color)] text-[var(--primary-color)] hover:bg-[var(--primary-color)] hover:text-white disabled:border-gray-400 disabled:text-gray-700 rounded-[var(--border-radius-perso3)] disabled:cursor-not-allowed";
            break;
        case "disabled":
            variantStyles = "bg-gray-400 text-gray-700 rounded-[var(--border-radius-perso2)] cursor-not-allowed";
            break;
        case "icon":
                if (iconTheme === "accent") {
                    variantStyles = "bg-[var(--primary-color)] text-[var(--text-primary-color)] hover:text-[var(--secondary-color)] rounded-full";
                }
                if (iconTheme === "secondary") {
                    variantStyles = "bg-[var(--darkBlue)] text-[var(--text-secondary-color)] hover:text-[var(--primary-color)] rounded-full";
                }
                if (iconTheme === "tertiary") {
                    variantStyles = "bg-[var(--tertiary-color)] text-[var(--text-tertiary-color)] hover:text-[var(--quaternary-color)] rounded-full";
                }
            break;
        default:
            variantStyles = "bg-[var(--primary-color)] text-white hover:bg-[var(--primary-color)/90] disabled:bg-gray-400 disabled:text-gray-700 rounded-[var(--border-radius-perso2)] ";
    }
    
    switch (size) {
        case "small":
            sizeStyles = variant === "icon" ? "w-8 h-8 p-0 inline-flex items-center justify-center" : "px-2 py-1 text-sm";
            iconSize = "var(--icon-size-sm)";
            break;
        case "medium":
            sizeStyles = variant === "icon" ? "w-10 h-10 p-0 inline-flex items-center justify-center" : "px-4 py-2 text-base";
            iconSize = "var(--icon-size-md)";
            break;
        case "large":
            sizeStyles = variant === "icon" ? "w-12 h-12 p-0 inline-flex items-center justify-center" : "px-6 py-3 text-lg";
            iconSize = "var(--icon-size-lg)";
            break;
        default:
            sizeStyles = variant === "icon" ? "w-10 h-10 p-0 inline-flex items-center justify-center" : "px-4 py-2 text-base";
            iconSize = "var(--icon-size-md)";
    }

    const HandleClick = () => {

        if(action) {
            action();
        }
    }

    const ButtonContent = (

        <>
            {isloading && (    
                <div className="absolute inset-0 flex items-center justify-center">   
                    {variant === "accent" || variant === "icon" || variant === "secondary" ? 
                     (<Spinner size="small" variant="white"/>) : (<Spinner size="small"/>)}
                </div>
            )} 

            <div className={clsx(isloading && "invisible")}>

                {IconComponent && variant === "icon" ? (<IconComponent size={iconSize} />) : (
                
                
                
                    <div className={clsx(IconComponent && "flex items-center gap-1")}>
                        {children}
                        {IconComponent && iconPosition === "left" ? (<IconComponent size={iconSize} />) : null}

                        {IconComponent && iconPosition === "right" ? (<IconComponent size={iconSize} />) : null}

                        {IconComponent && iconPosition === "top" ? (<IconComponent size={iconSize} />) : null}

                        {IconComponent && iconPosition === "bottom" ? (<IconComponent size={iconSize} />) : null}
                    
                     </div>
                )}
            </div>
            
        </>

    );

    const ButtonElement = (
       <button
            type="button"
            className={clsx(sizeStyles, variantStyles, iconSize, isloading && "relative animate")}
            onClick={HandleClick}
            disabled={disabled}
        >
            {ButtonContent}
            
        </button>

    );
    
//   return (
    
//     <>
    
//         <button
//             type="button"
//             className={clsx(sizeStyles, variantStyles, iconSize, isloading && "cursor-wait", "relative")}
//             onClick={() => console.log("clicked")}
//             disabled={disabled}
//         >
          

//             {isloading && (    
//                 <div className="absolute inset-0 flex items-center justify-center">   
//                     {variant === "accent" || variant === "icon" || variant === "secondary" ? 
//                      (<Spinner size="small" variant="white"/>) : (<Spinner size="small"/>)}
//                 </div>
//             )} 

//             <div className={clsx(isloading && "invisible")}>

//                 {IconComponent && variant === "icon" ? (<IconComponent size={iconSize} />) : (
                
                
                
//                     <div className={clsx(IconComponent && "flex items-center gap-1")}>
//                         {children}
//                         {IconComponent && iconPosition === "left" ? (<IconComponent size={iconSize} />) : null}

//                         {IconComponent && iconPosition === "right" ? (<IconComponent size={iconSize} />) : null}

//                         {IconComponent && iconPosition === "top" ? (<IconComponent size={iconSize} />) : null}

//                         {IconComponent && iconPosition === "bottom" ? (<IconComponent size={iconSize} />) : null}
                    
//                      </div>
//                 )}


//                 {/* <div className={clsx(icon && "flex items-center gap-1")}>
//                     {children}
//                     {icon && iconPosition === "left" && <icon.icon size={iconSize} />}
//                     {icon && iconPosition === "right" && <icon.icon size={iconSize} />}
//                     {icon && iconPosition === "top" && <icon.icon size={iconSize} />}
//                     {icon && iconPosition === "bottom" && <icon.icon size={iconSize} />}
//                 </div> */}
                

//             </div>
            
        
//         </button>
//     </>
    
//   );

    if(baseURL) {

            if(linkType === LinkTypes.INTERNAL) {
                return (
                    <a href={baseURL} onClick={(e) => {
                        e.preventDefault();
                        action();
                    }}>
                        {ButtonElement}
                    </a>
                );
            }
            if(linkType === LinkTypes.EXTERNAL) {
                return (
                    <a href={baseURL} target="_blank">
                        {ButtonElement}
                    </a>
                );
            }
    }
    return ButtonElement;

}
