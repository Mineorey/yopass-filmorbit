// FilmOrbit Safe branding for the navbar: logo and app name form one link to
// the app's start page (the footer links to filmorbit.de). Hardcoded in the
// fork instead of the license-gated LOGO_URL / APP_NAME options.
//
// A plain href="/" (not a router <Link>): the result page lives on the same
// route as the create form, so only a fresh load clears a shown result and
// always lands on an empty create page, like "Weiteres Geheimnis erstellen".
const APP_NAME = 'FilmOrbit Safe';

export default function FilmOrbitBrand() {
  return (
    <a
      href="/"
      className="group flex items-center gap-2 sm:gap-3 min-w-0 rounded-field"
    >
      <span className="shrink-0 px-1 py-1 transition-opacity duration-200 group-hover:opacity-80">
        {/* Decorative: the link text already names FilmOrbit Safe. */}
        <img
          src="/filmorbit-logo.png"
          alt=""
          width={138}
          height={32}
          className="h-6 w-auto sm:h-8"
        />
      </span>
      <span aria-hidden="true" className="h-6 w-px shrink-0 bg-base-300" />
      <span className="truncate font-display text-lg sm:text-xl leading-none uppercase text-base-content group-hover:text-primary transition-colors duration-200">
        {APP_NAME}
      </span>
    </a>
  );
}
