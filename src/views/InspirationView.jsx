function InspirationView() {
  return (
    <main id="contenido-restante" className="container py-4 flex-grow-1">
      <section className="text-center py-4 my-2">
        <div className="filosofia-amigos-container mx-auto px-3">
          <p className="filosofia-texto fs-5 fw-normal">
            <em>
              &ldquo;En Les fleurs de Nicole no creemos en clientes; para nosotros, cada persona que cruza la puerta de nuestro taller se convierte en un amigo. Nos apasiona escuchar sus anhelos, sentir sus emociones y compartir el entusiasmo de sus momentos más valiosos. Crear un diseño floral no es solo ensamblar pétalos, sino cultivar una amistad sincera para traducir sentimientos en creaciones inolvidables.&rdquo;
            </em>
          </p>
        </div>
      </section>

      {/* Bloque Historia 1 */}
      <section className="row align-items-center my-5 py-4">
        <div className="col-12 col-md-6 ps-md-4 pe-md-5">
          <span className="badge-subtitle text-uppercase">Proyecto Destacado</span>
          <h2 className="h3 my-3 block-title">Un ramo para Carlos &amp; Verónica</h2>
          <p className="block-paragraph">
            Cuando nuestros queridos amigos Carlos y Verónica visitaron nuestro taller, nos contaron el sueño del día de su boda. Buscaban un enlace íntimo, donde la elegancia y la calidez natural fueran las grandes protagonistas.
          </p>
          <p className="block-paragraph mb-0">
            Desde el primer encuentro, nos volcamos a acompañarlos paso a paso. Para Verónica, el ramo no era simplemente un complemento, sino el símbolo tangible de un camino compartido; por ello, nos tomamos el tiempo de conocer su personalidad para confeccionar una pieza cargada de afecto y significado.
          </p>
        </div>
        <div className="col-12 col-md-6 mt-4 mt-md-0 text-center">
          <div className="inspo-card-img">
            <img
              src="/imagenes/Inspiracion/Arreglo_Inspo_11.jpg"
              alt="Ramo de novia de Carlos y Verónica - Les fleurs de Nicole"
              className="img-fluid rounded-4 shadow-sm inspo-img"
            />
          </div>
        </div>
      </section>

      {/* Bloque Historia 2 */}
      <section className="row align-items-center my-5 py-4 flex-column-reverse flex-md-row">
        <div className="col-12 col-md-6 mb-4 mb-md-0 text-center">
          <div className="inspo-card-img">
            <img
              src="/imagenes/Inspiracion/Arreglo_Inspo_12.jpg"
              alt="Proceso floral ceremonial - Les fleurs de Nicole"
              className="img-fluid rounded-4 shadow-sm inspo-img"
            />
          </div>
        </div>
        <div className="col-12 col-md-6 ps-md-5 pe-md-4">
          <span className="badge-subtitle text-uppercase">Nuestro Proceso</span>
          <h2 className="h3 my-3 block-title">Cuidado artesanal y dedicación</h2>
          <p className="block-paragraph">
            Tratar a nuestros amigos como parte de nuestra familia significa cuidar cada flor con devoción. La víspera del enlace seleccionamos los mejores tallos en las horas más frescas de la mañana, asegurando que el bouquet irradiara vitalidad y armonía.
          </p>
          <ul className="inspo-list mb-0">
            <li>Selección de flores en su momento óptimo de apertura.</li>
            <li>Acondicionamiento hídrico con nutrientes especiales para garantizar durabilidad.</li>
            <li>Armado artesanal respetando la caída natural de los tallos.</li>
          </ul>
        </div>
      </section>

      {/* Bloque Historia 3 */}
      <section className="row align-items-center my-5 py-4">
        <div className="col-12 col-md-6 ps-md-4 pe-md-5">
          <span className="badge-subtitle text-uppercase">El Resultado</span>
          <h2 className="h3 my-3 block-title">Magia y gratitud compartida</h2>
          <p className="block-paragraph">
            Ver la sonrisa iluminada de Verónica al sostener sus flores por primera vez fue el mayor de los regalos. Una combinación etérea de rosas inglesas, ranúnculos y toques silvestres que acompañaron sus pasos hacia el altar.
          </p>
          <p className="block-paragraph mb-0">
            Cada arreglo cuenta una historia y sella un lazo entrañable que perdura mucho después de que los pétalos hayan cumplido su ciclo.
          </p>
        </div>
        <div className="col-12 col-md-6 mt-4 mt-md-0 text-center">
          <div className="inspo-card-img">
            <img
              src="/imagenes/Inspiracion/Arreglo_Inspo_13.jpg"
              alt="Resultado final del ramo nupcial - Les fleurs de Nicole"
              className="img-fluid rounded-4 shadow-sm inspo-img"
            />
          </div>
        </div>
      </section>
    </main>
  )
}

export default InspirationView

