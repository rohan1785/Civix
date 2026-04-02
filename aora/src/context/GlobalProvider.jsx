import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

import { getCurrentUser } from "../lib/appwrite";

const GlobalContext = createContext(null);

export const useGlobalContext = () => useContext(GlobalContext);

const GlobalProvider = ({ children }) => {
  const [isLogged, setIsLogged] = useState(() => Boolean(localStorage.getItem("civix.isLogged")));
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("civix.user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLogged) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    getCurrentUser()
      .then((currentUser) => {
        if (isMounted && currentUser) {
          setUser(currentUser);
          localStorage.setItem("civix.user", JSON.stringify(currentUser));
        }
      })
      .catch(() => null)
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo(
    () => ({ isLogged, setIsLogged, user, setUser, loading, setLoading }),
    [isLogged, user, loading]
  );

  return <GlobalContext.Provider value={value}>{children}</GlobalContext.Provider>;
};

export default GlobalProvider;
