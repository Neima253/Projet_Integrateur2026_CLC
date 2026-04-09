"use client";
import clsx from "clsx";
import Image from "next/image";

interface Props {
    size?: "small" | "medium" | "large" | "xlarge" | "xxlarge";
    src?: string;
    alt?: string;

}


export const Avatar = ({size="medium", src, alt}: Props) => {

    let sizeAvatar: string = "w-16 h-16";

    switch (size) {
        case "small":
            sizeAvatar = "w-16 h-16";
            break;
        case "medium":
            sizeAvatar = "w-32 h-32";  
            break;
        case "large":
            sizeAvatar = "w-48 h-48";
            break;
        case "xlarge":
            sizeAvatar = "w-64 h-64";
            break;
        case "xxlarge":
            sizeAvatar = "w-80 h-80";
            break;
        case "xxlarge":
            sizeAvatar = "w-96 h-96";
            break;
        default:
            sizeAvatar = "w-16 h-16";
    }

    return (
        <>
            <div className={clsx(sizeAvatar, "bg-[var(--secondary-color)] rounded-full overflow-hidden relative")}>
                {src && alt && (
                    <Image
                        fill
                        src={src}
                        alt={alt}
                        className="rounded-full object-cover object-center"
                    />
                )}
            </div>
            
        </>
        
    );
}
