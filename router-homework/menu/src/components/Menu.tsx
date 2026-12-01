import { NavLink } from 'react-router'

interface MenuItem {
  path: string
  label: string
}

const menuItems: MenuItem[] = [
  { path: '/', label: 'Главная' },
  { path: '/drift', label: 'Дрифт-такси' },
  { path: '/timeattack', label: 'Time Attack' },
  { path: '/forza', label: 'Forza Karting' },
]

export default function Menu() {
  return (
    <nav className="menu">
      {menuItems.map(({ path, label }) => (
        <NavLink
          key={path}
          to={path}
          end
          className={({ isActive }) =>
            isActive ? 'menu__item menu__item-active' : 'menu__item'
          }
        >
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
