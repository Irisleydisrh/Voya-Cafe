/**
 * SEO Component — Setea title y meta tags en el head
 * Usa react-helmet-async para modificar el <head> del documento
 */
import { Helmet } from "react-helmet-async";

export default function SEO({ title, description }) {
  const siteName = "VOYA Café";
  const fullTitle = title ? `${title} | ${siteName}` : siteName;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      {description && <meta name="description" content={description} />}
      <meta property="og:title" content={fullTitle} />
      {description && <meta property="og:description" content={description} />}
    </Helmet>
  );
}
