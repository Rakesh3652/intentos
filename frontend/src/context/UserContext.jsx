import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getUsers } from "../api/client";

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [currentEmail, setCurrentEmail] = useState("support@novamart.in");
  const [status, setStatus] = useState("loading");

  const load = useCallback(() => {
    setStatus("loading");
    getUsers()
      .then((data) => {
        setUsers(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const currentUser = users.find((u) => u.email === currentEmail) || null;

  return (
    <UserContext.Provider
      value={{ users, currentUser, currentEmail, setCurrentEmail, status, reload: load }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}