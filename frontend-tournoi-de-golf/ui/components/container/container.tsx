"use client";
import clsx from 'clsx';

interface Props {

    children?: React.ReactNode;
    className?: string;
}

export const Container = ({children, className}: Props) => {
    return (
        <div className={clsx("mx-auto", className)}>
            {children}
        </div>
    );
}