import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useCopy } from '../i18n/useTranslation';

const NOT_FOUND_COPY = {
  pt: {
    code: 'Erro 404',
    title: 'Página não encontrada',
    description:
      'O endereço que você tentou acessar não existe ou foi movido. Retorne para a página inicial ou confira as últimas novidades da casa.',
    homeCta: 'Voltar ao Início',
    newsCta: 'Ver Novidades',
  },
  en: {
    code: 'Error 404',
    title: 'Page not found',
    description:
      'The address you tried to visit does not exist or has moved. Return to the home page or explore our latest news.',
    homeCta: 'Back to Home',
    newsCta: 'View News',
  },
  es: {
    code: 'Error 404',
    title: 'Página no encontrada',
    description:
      'La dirección a la que intentaste acceder no existe o fue movida. Vuelve al inicio o revisa las últimas novedades de la casa.',
    homeCta: 'Volver al Inicio',
    newsCta: 'Ver Novedades',
  },
};

export function NotFoundPage() {
  const copy = useCopy(NOT_FOUND_COPY);

  return (
    <section className="mx-auto flex min-h-[75dvh] max-w-3xl flex-col items-center justify-center px-4 pt-28 pb-16 text-center sm:px-6 sm:pb-20 lg:px-12">
      <Compass className="h-9 w-9 text-gold-accent" aria-hidden="true" />
      <p className="mt-4 text-[11px] font-medium tracking-[0.24em] text-gold-accent uppercase tabular-nums">
        {copy.code}
      </p>
      <h1 className="mt-3 font-editorial text-balance text-3xl text-alabaster-bright sm:text-5xl">
        {copy.title}
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-[#A7A092]">
        {copy.description}
      </p>

      <div className="mt-8 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
        <Link to="/" className="btn-gold w-full px-5 py-2.5 text-xs sm:w-auto">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.homeCta}</span>
        </Link>
        <Link
          to="/novidades"
          className="button-glass w-full px-5 py-2.5 text-xs uppercase sm:w-auto"
        >
          {copy.newsCta}
        </Link>
      </div>
    </section>
  );
}