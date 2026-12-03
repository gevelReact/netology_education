import { Link } from 'react-router-dom'

const FOOTER_LINKS = [
  { to: '/about.html', label: 'О магазине' },
  { to: '/catalog.html', label: 'Каталог' },
  { to: '/contacts.html', label: 'Контакты' },
]

const PAY_SYSTEMS = [
  'paypal',
  'master-card',
  'visa',
  'yandex',
  'webmoney',
  'qiwi',
]

const SOCIAL_LINKS = ['twitter', 'vk']

function Footer() {
  return (
    <footer className="container bg-light footer">
      <div className="row">
        <div className="col">
          <section>
            <h5>Информация</h5>
            <ul className="nav flex-column">
              {FOOTER_LINKS.map((link) => (
                <li key={link.to} className="nav-item">
                  <Link className="nav-link" to={link.to}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="col">
          <section>
            <h5>Принимаем к оплате:</h5>
            <div className="footer-pay">
              {PAY_SYSTEMS.map((system) => (
                <div
                  key={system}
                  className={`footer-pay-systems footer-pay-systems-${system}`}
                />
              ))}
            </div>
          </section>
          <section>
            <div className="footer-copyright">
              2009-2019 © BosaNoga.ru — модный интернет-магазин обуви и
              аксессуаров. Все права защищены.
              <br />
              Доставка по всей России!
            </div>
          </section>
        </div>
        <div className="col text-right">
          <section className="footer-contacts">
            <h5>Контакты:</h5>
            <a className="footer-contacts-phone" href="tel:+7-495-790-35-03">
              +7 495 79 03 5 03
            </a>
            <span className="footer-contacts-working-hours">
              Ежедневно: с 09-00 до 21-00
            </span>
            <a className="footer-contacts-email" href="mailto:office@bosanoga.ru">
              office@bosanoga.ru
            </a>
            <div className="footer-social-links">
              {SOCIAL_LINKS.map((social) => (
                <div
                  key={social}
                  className={`footer-social-link footer-social-link-${social}`}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </footer>
  )
}

export default Footer
