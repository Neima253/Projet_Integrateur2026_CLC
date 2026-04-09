interface Props {
    size?: "small" | "medium" | "large" | "xlarge" | "xxlarge";

}


export const Logo = ({size="medium"}: Props) => {

    let sizeLogo: number = 64;

    switch (size) {
        case "small":
            sizeLogo = 32;
            break;
        case "medium":
            sizeLogo = 64;  
            break;
        case "large":
            sizeLogo = 96;
            break;
        case "xlarge":
            sizeLogo = 128;
            break;
        case "xxlarge":
            sizeLogo = 160;
            break;
        default:
            sizeLogo = 64;
    }

    return (
        <svg
            width={sizeLogo}
            height={sizeLogo}
            viewBox="0 0 58 58"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            role="img"
            aria-label="Logo CLC"
        >
            <rect width="58" height="58" rx="29" fill="#33A25F" />
            <path d="M22.2832 18.1265H46.708V27.7916H22.2832V18.1265Z" fill="white" />
            <path d="M22.2832 30.2079H44.2655V39.8731H22.2832V30.2079Z" fill="white" />
            <path d="M33.2743 28.9998C33.2743 35.0049 28.3534 39.8731 22.2832 39.8731C16.2129 39.8731 11.292 35.0049 11.292 28.9998C11.292 22.9946 16.2129 18.1265 22.2832 18.1265C28.3534 18.1265 33.2743 22.9946 33.2743 28.9998Z" fill="#33A25F" />
            <path d="M27.6566 28.879C27.6566 31.8815 25.1962 34.3156 22.1611 34.3156C19.1259 34.3156 16.6655 31.8815 16.6655 28.879C16.6655 25.8764 19.1259 23.4423 22.1611 23.4423C25.1962 23.4423 27.6566 25.8764 27.6566 28.879Z" fill="white" />
        </svg>

    );
}
