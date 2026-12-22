import { createContext } from "react";

/**
 * Whether the request came with the customer's session cookie. Lets the server
 * render and hydration show the signed-in variant right away.
 */
export const HasSessionContext = createContext(false);
