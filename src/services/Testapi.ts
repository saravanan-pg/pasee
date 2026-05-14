import api from "./api";

export const testHealth = () => api.get("/health");

// import { useEffect } from "react";
// import { testHealth } from "../services/testApi";

// export default function Test() {
//   useEffect(() => {
//     testHealth()
//       .then((res) => console.log("API OK:", res.data))
//       .catch((err) => console.error("API ERROR:", err));
//   }, []);

//   return <div>Testing API...</div>;
// }