import { useEffect } from 'react'
import { Alert } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { formatNumber, type Utility } from '../../entities/utility/model'
import { UtilityVideo } from '../../shared/ui/UtilityMedia'

interface Props {
  utility: Utility | null
  onLike?: (id: number, value: 0 | 1) => void
}

export function UtilityFeedPage({ utility, onLike }: Props) {
  useEffect(() => { document.title = utility ? `${utility.name} — Лента` : 'Лента коммунальных услуг' }, [utility])
  if (!utility) return <main className="feed-empty"><Alert variant="light">
    Услуга не найдена.
    <Link to="/utilities" className="d-block mt-3">Вернуться к плитке</Link>
  </Alert></main>

  return <main className="feed-page">
    <div className="feed-media">
      <UtilityVideo source={utility.videoUrl} poster={utility.imageUrl} name={utility.name} />
      <div className="feed-side-actions">
        {onLike ? <button type="button" className="feed-action feed-likes" aria-pressed={utility.liked === 1}
          aria-label={utility.liked ? 'Снять лайк' : 'Поставить лайк'}
          onClick={() => onLike(utility.id, utility.liked ? 0 : 1)}>
          <span className="feed-heart" aria-hidden="true">♥</span><small>{utility.likesCount}</small>
        </button>
          : <span className="feed-action feed-likes" aria-label={`Лайков: ${utility.likesCount}`}>
            <span className="feed-heart" aria-hidden="true">♥</span><small>{utility.likesCount}</small>
          </span>}
        <Link className="feed-action feed-next" to={`/utilities/feed/${utility.id}?next=true`} aria-label="Следующая услуга">↓</Link>
      </div>
      <p className="feed-tariff">{formatNumber(utility.tariffRate)} руб/{utility.measurementUnit}</p>
    </div>
    <div className="feed-info">
      <h1>{utility.name}</h1>
      <p>{utility.description}</p>
      <p className="consumption-norm">Норматив потребления: {formatNumber(utility.consumptionNorm)} {utility.measurementUnit}</p>
      {!!utility.attributes?.length && <section>
        <h2>Характеристики</h2>
        <dl>{utility.attributes.map(item => <div key={item.id}><dt>{item.attribute.name}</dt><dd>{item.value}</dd></div>)}</dl>
      </section>}
    </div>
  </main>
}
