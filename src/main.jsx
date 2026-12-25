import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { getBouquets } from './api'
import { useSaved } from './storage'
import { money, select, empty } from './catalog'
import { Order } from './Order'
import './style.css'

const paths = {
  heart: 'M12 21 3 12C-3 5 7 -1 12 6C17 -1 27 5 21 12Z',
  bag: 'M4 7H20L22 22H2ZM8 9V5A4 4 0 0 1 16 5V9',
  search: 'M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 1 1 18 10',
  filter:
    'M1 7H6M10 7H23M1 17H14M18 17H23M10 7A2 2 0 1 1 6 7A2 2 0 1 1 10 7M18 17A2 2 0 1 1 14 17A2 2 0 1 1 18 17',
}
function Icon({ type, filled }) {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d={paths[type]} />
    </svg>
  )
}
function Card({ item, open, liked, toggle }) {
  return (
    <article>
      <button className="product" onClick={open}>
        <img src={'./' + item.id + '.webp'} alt="" />
        <span>{item.name}</span>
        <span>{money(item.price)}</span>
      </button>
      <button
        className="like"
        aria-label={'В избранное: ' + item.name}
        aria-pressed={liked}
        onClick={toggle}
      >
        <Icon type="heart" filled={liked} />
      </button>
    </article>
  )
}
function Modal({ title, close, children }) {
  const ref = useRef()
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label="Закрыть" onClick={close}>
            ×
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}
function App() {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('loading')
  const [filter, set] = useState(empty)
  const [expanded, expand] = useState(false)
  const [favorites, fav] = useSaved('bloom.likes', [])
  const [cart, save] = useSaved('bloom.cart', {})
  const [panel, show] = useState('')
  const [current, choose] = useState(null)
  const [receipt, finish] = useState(null)
  function load() {
    setStatus('loading')
    getBouquets()
      .then((list) => {
        setItems(list)
        setStatus('ready')
      })
      .catch(() => setStatus('error'))
  }
  useEffect(() => {
    load()
  }, [])
  const update = (key) => (e) => set({ ...filter, [key]: e.target.value })
  const invalid =
    filter.min < 0 ||
    filter.max < 0 ||
    (filter.max !== '' && +filter.min > +filter.max)
  const list = select(items, filter)
  const basket = items.filter((p) => cart[p.id] > 0)
  const total = basket.reduce((sum, p) => sum + p.price * cart[p.id], 0)
  function change(id, delta) {
    save({ ...cart, [id]: Math.max(0, (cart[id] || 0) + delta) })
  }
  function card(p) {
    const liked = favorites.includes(p.id)
    return (
      <Card
        key={p.id}
        item={p}
        liked={liked}
        toggle={() =>
          fav(
            liked
              ? favorites.filter((id) => id !== p.id)
              : [...favorites, p.id],
          )
        }
        open={() => {
          choose(p)
          show('Букет')
        }}
      />
    )
  }
  return (
    <>
      <header>
        <a className="logo" href="#">
          BLOOM
        </a>
        <nav>
          <a href="#catalog" onClick={() => set(empty)}>
            Каталог
          </a>
          <button onClick={() => show('О мастерской')}>О мастерской</button>
          <button onClick={() => show('Самовывоз')}>Самовывоз</button>
        </nav>
        <div className="tools">
          <button aria-label="Избранное" onClick={() => show('Избранное')}>
            <Icon type="heart" filled={favorites.length > 0} />
          </button>
          <button aria-label="Корзина" onClick={() => show('Корзина')}>
            <Icon type="bag" />
            {basket.length > 0 && basket.reduce((s, p) => s + cart[p.id], 0)}
          </button>
        </div>
      </header>
      <h1>
        <a
          href="#catalog"
          aria-label="Цветочная мастерская. Смотреть коллекцию"
        >
          <img
            src="./hero.webp"
            alt="Цветочная мастерская. Смотреть коллекцию"
          />
        </a>
      </h1>
      <main id="catalog">
        <div className="bar">
          <h2>Букеты</h2>
          <label className="search">
            <Icon type="search" />
            <input
              type="search"
              placeholder="Поиск"
              aria-label="Поиск"
              value={filter.query}
              onChange={update('query')}
            />
          </label>
          <button aria-expanded={expanded} onClick={() => expand(!expanded)}>
            <Icon type="filter" />
            Фильтры
            {[filter.category, filter.color, filter.min, filter.max].some(
              Boolean,
            )
              ? ' •'
              : ''}
          </button>
          <select
            aria-label="Сортировка"
            value={filter.sort}
            onChange={(e) => set({ ...filter, sort: +e.target.value })}
          >
            <option value="0">По цене</option>
            <option value="1">Сначала дешевле</option>
            <option value="-1">Сначала дороже</option>
          </select>
        </div>
        {expanded && (
          <div className="filters">
            {['category', 'color'].map((key, i) => (
              <select
                key={key}
                aria-label={i ? 'Оттенок' : 'Категория'}
                value={filter[key]}
                onChange={update(key)}
              >
                <option value="">{i ? 'Все оттенки' : 'Все букеты'}</option>
                {[...new Set(items.map((p) => p[key]))].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            ))}
            <input
              aria-label="Цена от"
              type="number"
              placeholder="От, ₽"
              value={filter.min}
              onChange={update('min')}
            />
            <input
              aria-label="Цена до"
              type="number"
              placeholder="До, ₽"
              value={filter.max}
              onChange={update('max')}
            />
            <button onClick={() => set(empty)}>Сбросить</button>
          </div>
        )}
        {status === 'loading' ? (
          <p>Загружаем букеты…</p>
        ) : status === 'error' ? (
          <p>
            Не удалось загрузить каталог.{' '}
            <button onClick={load}>Повторить</button>
          </p>
        ) : invalid ? (
          <p>Проверьте диапазон цен</p>
        ) : list.length ? (
          <div className="grid">{list.map(card)}</div>
        ) : (
          <p>
            Ничего не найдено.{' '}
            <button onClick={() => set(empty)}>Сбросить поиск</button>
          </p>
        )}
      </main>
      {panel && (
        <Modal
          key={panel}
          title={panel === 'Букет' ? current.name : panel}
          close={() => show('')}
        >
          {panel === 'О мастерской' && (
            <p>
              В Bloom мы собираем букеты на заказ. В коллекции есть и лаконичные
              композиции из нескольких стеблей, и пышные свадебные букеты. Вазу
              используем для съёмки, в стоимость она не входит.
            </p>
          )}
          {panel === 'Самовывоз' && (
            <p>
              Москва, ул. Садовая, 12 · ежедневно с 10:00 до 20:00. Оплата при
              получении. Адрес и предзаказ учебные.
            </p>
          )}
          {panel === 'Избранное' &&
            (favorites.length ? (
              <div className="grid">
                {items.filter((p) => favorites.includes(p.id)).map(card)}
              </div>
            ) : (
              <p>
                Нажмите на сердце рядом с букетом, чтобы сохранить его здесь.
              </p>
            ))}
          {panel === 'Букет' && (
            <>
              <img
                className="detail"
                src={'./' + current.id + '.webp'}
                alt={current.name}
              />
              <p>
                {current.category} · {current.color}
              </p>
              <p>{current.flowers}</p>
              <button
                className="primary"
                onClick={() => {
                  change(current.id, 1)
                  show('Корзина')
                }}
              >
                В корзину · {money(current.price)}
              </button>
            </>
          )}
          {panel === 'Корзина' &&
            (basket.length ? (
              <>
                {basket.map((p) => (
                  <div className="line" key={p.id}>
                    <span>{p.name}</span>
                    <button
                      aria-label={'Уменьшить ' + p.name}
                      onClick={() => change(p.id, -1)}
                    >
                      −
                    </button>
                    {cart[p.id]}
                    <button
                      aria-label={'Увеличить ' + p.name}
                      onClick={() => change(p.id, 1)}
                    >
                      +
                    </button>
                    {money(p.price * cart[p.id])}
                  </div>
                ))}
                <p>Итого {money(total)}</p>
                <button className="primary" onClick={() => show('Предзаказ')}>
                  Оформить предзаказ
                </button>
              </>
            ) : (
              <p>Корзина пуста</p>
            ))}
          {panel === 'Предзаказ' && (
            <>
              <p>К оплате при получении {money(total)}</p>
              <Order
                confirm={(data) => {
                  finish({ ...data, total })
                  save({})
                  show('Предзаказ оформлен')
                }}
              />
            </>
          )}
          {panel === 'Предзаказ оформлен' && (
            <p>
              {receipt.name}, дата самовывоза{' '}
              {receipt.date.split('-').reverse().join('.')}. К оплате{' '}
              {money(receipt.total)}. Это учебная заявка, в магазин она не
              отправлена.
            </p>
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')).render(<App />)
