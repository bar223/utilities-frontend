import { useEffect, useState } from 'react'
import axios from 'axios'
import { Alert, Spinner } from 'react-bootstrap'
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { UtilityTilePage } from '../pages/utility-tile/UtilityTilePage'
import { UtilityFeedPage } from '../pages/utility-feed/UtilityFeedPage'
import { UtilityAddPage } from '../pages/utility-add/UtilityAddPage'
import { LoginPage } from '../pages/login/LoginPage'
import { TabBar } from '../widgets/tab-bar/TabBar'
import { authorization, deleteUtility, fetchUtilities, fetchUtilityFeed, jwtKey, likeUtility, requestError, setTariff, setToken } from './store'
import type { AppDispatch, RootState } from './store'

export function App() {
  const dispatch = useDispatch<AppDispatch>()
  const { pathname, search } = useLocation()
  const { items, feed, tariff, token, loading, error, mock } = useSelector((state: RootState) => state.utilities)
  const [logoutBusy, setLogoutBusy] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)

  useEffect(() => {
    if (pathname === '/utilities') {
      const request = dispatch(fetchUtilities())
      return () => request.abort()
    }
    const match = pathname.match(/^\/utilities\/feed(?:\/(\d+))?$/)
    if (match) {
      const request = dispatch(fetchUtilityFeed({
        id: match[1] ? Number(match[1]) : undefined,
        next: new URLSearchParams(search).get('next') === 'true',
      }))
      return () => request.abort()
    }
  }, [dispatch, pathname, search, tariff, token])

  async function logout() {
    setLogoutBusy(true)
    setLogoutError('')
    try {
      await axios.post('/api/users/logout', null, { ...authorization(token), timeout: 5000 })
      localStorage.removeItem(jwtKey)
      dispatch(setToken(null))
      setOnlyMine(false)
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        localStorage.removeItem(jwtKey)
        dispatch(setToken(null))
        setOnlyMine(false)
      } else {
        setLogoutError(requestError(error).message)
      }
    } finally {
      setLogoutBusy(false)
    }
  }

  const widePage = pathname === '/utilities' || pathname.startsWith('/utilities/feed') || pathname === '/utilities/add'
  return <div className={widePage ? 'app-frame app-frame--wide' : 'app-frame'} aria-busy={loading > 0 || logoutBusy}>
    {mock && !token && <Alert className="mb-0 py-2" variant="info">Гостевой режим · локальные данные</Alert>}
    {(error || logoutError) && <Alert className="mb-0" variant="danger">{logoutError || error}</Alert>}
    {(loading > 0 || logoutBusy) && <div role="status" className="lab6-loading"><Spinner size="sm" animation="border" /> Выполняется запрос</div>}
    <fieldset disabled={loading > 0 || logoutBusy}
      ref={element => { if (element) element.inert = loading > 0 || logoutBusy }}>
      <Routes>
        <Route path="/" element={<Navigate to="/utilities" replace />} />
        <Route path="/utilities" element={<UtilityTilePage
          utilities={token && onlyMine ? items.filter(item => item.isMine === 1) : items}
          appliedTariff={tariff} onApply={value => dispatch(setTariff(value))}
          onlyMine={onlyMine} onOnlyMine={token ? setOnlyMine : undefined}
          onDelete={token ? id => { if (window.confirm('Удалить коммунальную услугу?')) void dispatch(deleteUtility(id)) } : undefined}
        />} />
        <Route path="/utilities/feed/:id?" element={<UtilityFeedPage utility={feed}
          onLike={token ? (id, value) => { void dispatch(likeUtility({ id, value })) } : undefined}
        />} />
        <Route path="/utilities/add" element={<UtilityAddPage key={token ?? 'guest'} signedIn={Boolean(token)} />} />
        <Route path="/login" element={token ? <main className="p-3">
          <h1>Учётная запись</h1>
          <button type="button" className="btn btn-primary primary-button" onClick={logout}>Выйти</button>
        </main> : <LoginPage />} />
        <Route path="*" element={<main className="not-found"><h1>Страница не найдена</h1><Link to="/utilities">Открыть коммунальные услуги</Link></main>} />
      </Routes>
      <TabBar signedIn={Boolean(token)} />
    </fieldset>
  </div>
}
