import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, HashRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './app/styles.css'
import { App } from './app/App'
import { Provider } from 'react-redux'
import { store } from './app/store'
import { pagesMode } from './shared/deployment'

const Router = pagesMode ? HashRouter : BrowserRouter

if (pagesMode && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(error => {
      console.error('Ошибка регистрации Service Worker', error)
    })
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}><Router><App /></Router></Provider>
  </React.StrictMode>,
)
