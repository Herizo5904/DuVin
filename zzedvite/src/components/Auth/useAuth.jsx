import { useEffect, useState } from "react";
import axios from "../../axios";

export default function useAuth() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    axios
      .get("/api/auth/me")
      .then((res) => setUser(res.data))
      .catch(() => setUser(null));
  }, []);

  return user;
}
