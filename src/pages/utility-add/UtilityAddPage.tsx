import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Form } from 'react-bootstrap'
import { useDispatch } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { createUtilityDraft, fetchUtilityDraft, publishUtility } from '../../app/store'
import type { AppDispatch, UtilityDraft } from '../../app/store'
import { UtilityImage, UtilityVideo } from '../../shared/ui/UtilityMedia'

function useFilePreview() {
  const [file, setFile] = useState<File>()
  const [url, setUrl] = useState('')

  useEffect(() => {
    if (!file) {
      setUrl('')
      return
    }
    const preview = URL.createObjectURL(file)
    setUrl(preview)
    return () => URL.revokeObjectURL(preview)
  }, [file])

  return { url, setFile }
}

export function UtilityAddPage({ signedIn }: { signedIn: boolean }) {
  const dispatch = useDispatch<AppDispatch>()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<UtilityDraft | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [rows, setRows] = useState<number[]>([])
  const nextRow = useRef(0)
  const imagePreview = useFilePreview()
  const videoPreview = useFilePreview()

  useEffect(() => {
    if (!signedIn) return
    const request = dispatch(fetchUtilityDraft())
    void request.unwrap().then(value => { setDraft(value); setLoaded(true) }).catch(() => undefined)
    return () => request.abort()
  }, [dispatch, signedIn])

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!signedIn) return
    const form = new FormData(event.currentTarget)
    const image = form.get('image')
    const video = form.get('video')
    try {
      setDraft(await dispatch(createUtilityDraft({
        name: String(form.get('name')).trim(),
        image: image instanceof File && image.size ? image : undefined,
        video: video instanceof File && video.size ? video : undefined,
      })).unwrap())
    } catch {
      const result = await dispatch(fetchUtilityDraft())
      if (fetchUtilityDraft.fulfilled.match(result) && result.payload) setDraft(result.payload)
    }
  }

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!draft?.id) return
    const form = new FormData(event.currentTarget)
    const result = await dispatch(publishUtility({
      id: draft.id,
      data: {
        description: String(form.get('description')).trim(),
        tariffRate: Number(form.get('tariffRate')),
        consumptionNorm: Number(form.get('consumptionNorm')),
        measurementUnit: String(form.get('measurementUnit')).trim(),
        attributes: rows.map(row => ({
          name: String(form.get(`name-${row}`)).trim(),
          value: String(form.get(`value-${row}`)).trim(),
        })),
      },
    }))
    if (publishUtility.fulfilled.match(result)) navigate(`/utilities/feed/${draft.id}`)
  }

  return <main className="p-3 utility-add-page">
    <h1>Добавление услуги</h1>
    {!signedIn && <p><Link to="/login" state={{ fromAddition: true }}>Войдите</Link>, чтобы создать услугу.</p>}
    {(!signedIn || loaded) && !draft && <Form onSubmit={create}>
      <div className="utility-draft-preview">
        <UtilityVideo source={videoPreview.url} poster={imagePreview.url}
          name={videoPreview.url ? 'Выбранное видео' : 'Видео по умолчанию'} />
      </div>
      <Form.Label className="d-block mb-2">Видео<Form.Control type="file" name="video" accept="video/mp4,video/webm"
        disabled={!signedIn} onChange={event => videoPreview.setFile((event.currentTarget as HTMLInputElement).files?.[0])} /></Form.Label>
      <div className="utility-draft-preview">
        <UtilityImage source={imagePreview.url}
          alt={imagePreview.url ? 'Выбранное изображение' : 'Изображение по умолчанию'} />
      </div>
      <Form.Label className="d-block mb-2">Изображение<Form.Control type="file" name="image" accept="image/*"
        disabled={!signedIn} onChange={event => imagePreview.setFile((event.currentTarget as HTMLInputElement).files?.[0])} /></Form.Label>
      <Form.Label className="d-block mb-2">Название<Form.Control name="name" required maxLength={100} disabled={!signedIn} /></Form.Label>
      <Button type="submit" className="primary-button" disabled={!signedIn}>Далее</Button>
    </Form>}
    {draft && <Form onSubmit={publish}>
      <h2>{draft.name}</h2>
      {draft.videoUrl && <div className="utility-draft-preview">
        <UtilityVideo source={draft.videoUrl} poster={draft.imageUrl ?? ''} name={draft.name ?? 'Черновик услуги'} />
      </div>}
      {draft.imageUrl && <div className="utility-draft-preview">
        <UtilityImage source={draft.imageUrl} alt="Изображение черновика" />
      </div>}
      <Form.Label className="d-block mb-3">Описание<Form.Control as="textarea" name="description" maxLength={500} defaultValue={draft.description} /></Form.Label>
      <Form.Label className="d-block mb-3">Тариф<Form.Control type="number" name="tariffRate" required min="0.01" max="99999999.99" step="0.01" /></Form.Label>
      <Form.Label className="d-block mb-3">Норматив<Form.Control type="number" name="consumptionNorm" required min="0.001" max="9999999.999" step="0.001" /></Form.Label>
      <Form.Label className="d-block mb-3">Единица измерения<Form.Control name="measurementUnit" required maxLength={20} /></Form.Label>
      <h2>Характеристики</h2>
      {rows.map((row, index) => <div key={row} className="border rounded p-2 mb-2">
        <Form.Label className="d-block">Название характеристики<Form.Control name={`name-${row}`} required maxLength={100} /></Form.Label>
        <Form.Label className="d-block">Значение<Form.Control name={`value-${row}`} required maxLength={255} /></Form.Label>
        <Button type="button" variant="outline-danger" aria-label={`Убрать характеристику ${index + 1}`}
          onClick={() => setRows(current => current.filter(value => value !== row))}>Убрать</Button>
      </div>)}
      <Button type="button" variant="outline-primary" className="me-2 mb-2" onClick={() => {
        const row = nextRow.current++
        setRows(current => [...current, row])
      }}>Добавить характеристику</Button>
      <Button type="submit" className="primary-button mb-2">Опубликовать</Button>
    </Form>}
  </main>
}
