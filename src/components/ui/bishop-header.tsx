const navigation = [
  ["Book appointment", "/book/"],
  ["Gallery", "/#gallery"],
  ["Our Story", "/about/"],
  ["Contact", "/#contact"],
]

export function BishopHeader({ currentPage }: { currentPage?: "/about/" | "/book/" }) {
  return (
    <header className="bishop-landing-header">
      <a href="/" className="bishop-landing-brand" aria-label="Bishop Tattoo Studio home">
        <img src="/bishop-header.webp" width="48" height="48" alt="" />
      </a>
      <nav className="bishop-landing-nav" aria-label="Main">
        {navigation.map(([label, href]) => (
          <a key={label} href={href} aria-current={href === currentPage ? "page" : undefined}>{label}</a>
        ))}
      </nav>
    </header>
  )
}
