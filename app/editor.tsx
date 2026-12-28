"use client";
import dynamic from "next/dynamic";
import Loading from "../src/components/Loading";

/* The editor needs the browser, so all its pages have in their HTML is the loading picture. */
const App = dynamic(() => import("../src/App"), { ssr: false, loading: Loading });
export default App;
