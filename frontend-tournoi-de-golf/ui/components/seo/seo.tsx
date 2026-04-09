import Link from "next/link";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { useMemo } from "react";


interface Props {
    href: string;
    children: React.ReactNode;
    className?: string;
}

export const ActiveLink = ({ href, children, className }: Props) => {
    const pathname = usePathname();
    const isActive : boolean = useMemo(() => {return pathname === href }, [ pathname, href]);

    return (

        <Link href={href} className={clsx(isActive && "font-bold text-[var(--tertiary-color)]", className)}>
            {children}
        </Link>

    );
}