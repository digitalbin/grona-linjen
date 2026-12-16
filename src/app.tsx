import { Loading } from "solid-js";
import { injectSpeedInsights } from "@vercel/speed-insights";
import { inject } from "@vercel/analytics";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Router } from "@/router";
import "@/styles/app.css";

if (import.meta.env.PROD) {
  injectSpeedInsights();
  inject({
    mode: "production",
  });
}

export default function App() {
  return (
    <Router>
      {(props) => (
        <>
          <Header />
          <Loading>{props.children}</Loading>
          <Footer />
        </>
      )}
    </Router>
  );
}
