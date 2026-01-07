    import React, { createContext, useContext, useState } from "react";

    type ProfileContextType = {
    intro: string;
    setIntro: (text: string) => void;
    };

    const ProfileContext = createContext<ProfileContextType | null>(null);

    export function ProfileProvider({ children }: { children: React.ReactNode }) {
    const [intro, setIntro] = useState("");

    return (
        <ProfileContext.Provider value={{ intro, setIntro }}>
        {children}
        </ProfileContext.Provider>
    );
    }

    export function useProfile() {
    const context = useContext(ProfileContext);
    if (!context) {
        throw new Error("useProfile must be used within ProfileProvider");
    }
    return context;
    }
