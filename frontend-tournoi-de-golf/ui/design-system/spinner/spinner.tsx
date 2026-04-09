
import clsx from "clsx";
import { CgSpinner } from "react-icons/cg";

interface Props {
    size?: "small" | "medium" | "large";
    variant?: "primary" | "secondary" | "tertiary" | "white"| "red";
    className?: string;
}

export const Spinner = ({size="medium", variant="primary"}: Props) => {

    let variantStyles: string = "", sizeStryles: string = "";

    switch (variant) {
        case "primary":
            variantStyles = "text-[var(--primary-color)]";
            break;
        case "secondary":
            variantStyles = "text-[var(--secondary-color)]";
            break;
        case "tertiary":
            variantStyles = "text-[var(--tertiary-color)]";
            break;
        case "white":
            variantStyles = "text-white";
            break;
        case "red":
            variantStyles = "text-red-500";
            break;
        default:
            variantStyles = "text-black";
    }

    switch (size) {
        case "small":
            sizeStryles = "w-5 h-5";
            break;
        case "medium":
            sizeStryles = "w-9 h-9";    
            break;
        case "large":
            sizeStryles = "w-12 h-12";
            break;
        default:
            sizeStryles = "";
    }   

    return (
        <>
            
               

                {/* <svg 
                    role="spinner"
                    //className={`${variantStyles} ${sizeStryles} animate-spin`}
                    className={clsx(sizeStryles , variantStyles, "animate-spin")}
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24"
                    >
                
                    <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        >
                    </circle>

                    <path
                        
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z "
                        >
                    </path>

                </svg> */}
                <CgSpinner className={clsx(sizeStryles , variantStyles, "animate-spin")} />

            
        </>
    );
}