import React, { useState } from 'react'
export function Order({ confirm }) {
  const [error, setError] = useState('')
  const now = new Date()
  const today = new Date(now - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
  function submit(e) {
    e.preventDefault()
    const { name, phone, date } = Object.fromEntries(new FormData(e.target))
    if (!/^[а-яёa-z][а-яёa-z -]{1,39}$/i.test(name.trim()))
      return setError('Укажите имя минимум из двух букв')
    if (!/^[78]\d{10}$/.test(phone.replace(/[ ()+-]/g, '')))
      return setError('Введите российский номер из 11 цифр с +7 или 8')
    if (!date || date < today)
      return setError('Выберите сегодняшнюю или будущую дату')
    confirm({ name: name.trim(), date })
  }
  return (
    <form onSubmit={submit} noValidate>
      <p>Самовывоз · Оплата при получении</p>
      <label>
        Имя
        <input name="name" autoComplete="given-name" maxLength="40" required />
      </label>
      <label>
        Телефон
        <input
          type="tel"
          name="phone"
          placeholder="+7 (999) 000-00-00"
          required
        />
      </label>
      <label>
        Дата самовывоза
        <input type="date" name="date" min={today} required />
      </label>
      <label>
        Пожелания флористу
        <textarea name="note" maxLength="250" />
      </label>
      <p role="alert">{error}</p>
      <small>Демонстрация. Данные не отправляются в магазин.</small>
      <button className="primary">Подтвердить предзаказ</button>
    </form>
  )
}
