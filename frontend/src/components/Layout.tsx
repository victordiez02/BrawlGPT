import type { ReactNode } from "react";
import Footer from "./Footer";
import Header from "./Header";

interface LayoutProps {
  children: ReactNode;
  /** Qué se está viendo: al cambiar, el contenido vuelve arriba del todo. */
  view?: string;
}

/** La cabecera y el pie no se mueven: solo se desplaza lo que hay entre ellos. */
const Layout = ({ children, view }: LayoutProps) => (
  <div className="flex h-dvh flex-col overflow-hidden">
    <Header />
    <main
      key={view}
      className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden"
    >
      {children}
    </main>
    <Footer />
  </div>
);

export default Layout;
