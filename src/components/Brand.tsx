type BrandProps = {
  href?: string
  interactive?: boolean
  logoSrc?: string
}

export function Brand({ href = '#inicio', interactive = true, logoSrc = '/assets/siarre-logo-transparent.png' }: BrandProps) {
  const mark = (
    <>
      <span className="brand-seal" aria-hidden="true">
        <img src={logoSrc} alt="" />
      </span>
      <span className="brand-wordmark">
        <strong>SIARRE</strong>
        <small>Sirinhaém · PE</small>
      </span>
    </>
  )

  if (!interactive) return <div className="brand">{mark}</div>

  return (
    <a className="brand" href={href} aria-label="SIARRE, início">
      {mark}
    </a>
  )
}
