import { useState } from 'react'
import type { FormEvent } from 'react'
import axios from 'axios'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { useDispatch } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { jwtKey, requestError, setToken } from '../../app/store'
import type { DsLoginResponse } from '../../shared/api/generated'
import { pagesMode } from '../../shared/deployment'

export function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { state } = useLocation()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (pagesMode) return <main className="p-3">
    <h1>Вход</h1>
    <Alert variant="info">Вход доступен в версии, подключённой к серверу ЖКХ.</Alert>
  </main>
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setError('')
    try {
      const { data } = await axios.post<DsLoginResponse>('/api/users/login', {
        login: form.get('login'), password: form.get('password'),
      }, { timeout: 5000 })
      if (!data.accessToken) throw new Error('Сервер не вернул токен.')
      localStorage.setItem(jwtKey, data.accessToken)
      dispatch(setToken(data.accessToken))
      navigate(state?.fromAddition ? '/utilities/add' : '/utilities')
    } catch (error) {
      setError(requestError(error).message)
    } finally {
      setBusy(false)
    }
  }

  return <main className="p-3 login-page">
    <h1>Вход</h1>
    <Form onSubmit={submit}>
      <fieldset disabled={busy}>
        <Form.Group controlId="login" className="mb-3">
          <Form.Label>Логин</Form.Label>
          <Form.Control name="login" autoComplete="username" required />
        </Form.Group>
        <Form.Group controlId="password" className="mb-3">
          <Form.Label>Пароль</Form.Label>
          <Form.Control name="password" autoComplete="current-password" type="password" required />
        </Form.Group>
        <Button type="submit" className="primary-button">{busy ? <Spinner size="sm" animation="border" aria-label="Вход выполняется" /> : 'Войти'}</Button>
      </fieldset>
    </Form>
    {error && <Alert className="mt-3" variant="danger">{error}</Alert>}
  </main>
}
