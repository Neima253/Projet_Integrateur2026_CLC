import { Button } from "@/ui/design-system/button/button"
import { FaFacebook, FaTwitter } from "react-icons/fa"
import { FiLinkedin, FiInstagram } from "react-icons/fi"
import { FooterSocialLink } from "../foot-link"
import link from "next/dist/client/link"


interface Props {

    className?: string;

}

export const SocialNetworksButtons = () => {
    
    const actionTest = () => {
        console.log("Button clicked!");
    }

    const iconList = FooterSocialLink.map((socialNetwork) => (
        <Button 
            key={socialNetwork.label}
            size="medium"
            variant="icon"  
            icon={{icon: socialNetwork.icon ? socialNetwork.icon : FaFacebook }}
            baseURL={socialNetwork.baseUrl}
            linkType={socialNetwork.type}
            isloading={false}
            action={actionTest}
        />



    )    );



    return (

        <div className="">


            {iconList}


            {/* <Button 
            size="medium" 
            variant="icon"  
            icon={{icon:FaFacebook }} 
            isloading={false}>
            </Button>

            <Button 
            size="medium"
            variant="icon"  
            icon={{icon:FaTwitter }} 
            isloading={false}>
                           
            </Button>               
            <Button 
            size="medium" 
            variant="icon"  
            icon={{icon:FiLinkedin }} 
            isloading={false}>
                           
            </Button>
            <Button 
            size="medium" 
            variant="icon"  
            icon={{icon:FiInstagram }} 
            isloading={false}>   
            </Button> */}
                                 
        </div>

    )

}