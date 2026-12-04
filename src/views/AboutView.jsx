function AboutView() {
  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <section className="text-center mb-5">
        <span className="badge-subtitle text-uppercase">Notre Histoire</span>
        <h1 className="h2 mt-2 mb-4 page-title">Quiénes Somos</h1>

        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div
              className="mb-4 overflow-hidden rounded-4 shadow-sm"
              style={{ maxHeight: '450px' }}
            >
              <img
                src="/imagenes/imagen_quienes_somos.jpg"
                alt="Nicole Leon y Sebastián Olivares"
                className="img-fluid w-100"
                style={{ objectFit: 'cover', objectPosition: 'center' }}
              />
            </div>

            <p className="block-paragraph text-start text-md-center">
              Nuestra historia comenzó en el instituto. Entre pasillos y clases nos conocimos, nos enamoramos, y Sebastián adquirió la hermosa costumbre de sorprender a Nicole a menudo con flores.
            </p>
            <p className="block-paragraph text-start text-md-center">
              A través de esta experiencia, encontramos una idea compartida: formar un equipo para proveer arreglos florales verdaderamente especiales, elegantes y con personalidad. Así surgió la idea de <em>notre boutique</em>, un proyecto nacido del amor y dedicado a traducir tus emociones en arte floral.
            </p>
            <p className="mt-4" style={{ color: 'var(--color-primario)', letterSpacing: '1px' }}>
              <em><strong>Nicole Leon &amp; Sebastián Olivares</strong></em>
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

export default AboutView

