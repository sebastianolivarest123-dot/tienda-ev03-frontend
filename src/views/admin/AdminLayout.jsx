import { NavLink, Outlet } from 'react-router-dom'

function AdminLayout() {
  const navBtnClass = ({ isActive }) =>
    `btn btn-sm ${isActive ? 'custom-btn' : 'custom-btn-outline'} px-3 py-2`

  return (
    <main id="contenido-restante" className="container py-5 flex-grow-1">
      <section className="text-center mb-4">
        <span className="badge-subtitle text-uppercase">Administration</span>
        <h1 className="h2 page-title mt-2 mb-3">
          <em>Panel de Administración</em>
        </h1>

        <div className="d-flex flex-wrap justify-content-center gap-2 mt-3" role="navigation" aria-label="Secciones de administración">
          <NavLink to="/admin/productos" className={navBtnClass}>
            Productos
          </NavLink>
          <NavLink to="/admin/categorias" className={navBtnClass}>
            Categorías
          </NavLink>
          <NavLink to="/admin/usuarios" className={navBtnClass}>
            Usuarios
          </NavLink>
          <NavLink to="/admin/boletas" className={navBtnClass}>
            Boletas / Órdenes
          </NavLink>
        </div>
      </section>

      <Outlet />
    </main>
  )
}

export default AdminLayout
