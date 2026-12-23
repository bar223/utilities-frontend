import { useEffect } from 'react'
import { Alert, Button, Form } from 'react-bootstrap'
import { TariffFilter } from '../../features/tariff-filter/TariffFilter'
import { UtilityCard } from '../../entities/utility/UtilityCard'
import type { Utility } from '../../entities/utility/model'

interface Props {
  utilities: Utility[]
  appliedTariff: number | null
  onApply: (tariff: number | null) => void
  onlyMine: boolean
  onOnlyMine?: (checked: boolean) => void
  onDelete?: (id: number) => void
}

export function UtilityTilePage({ utilities, appliedTariff, onApply, onlyMine, onOnlyMine, onDelete }: Props) {
  useEffect(() => { document.title = 'Коммунальные услуги — Плитка' }, [])
  return <main className="tile-page">
    <h1 className="visually-hidden">Плитка коммунальных услуг</h1>
    <TariffFilter appliedTariff={appliedTariff} onApply={onApply} />
    {onOnlyMine && <Form.Check className="mb-2" label="Мои услуги" id="own-utilities" checked={onlyMine}
      onChange={event => onOnlyMine(event.target.checked)} />}
    <div className="utility-grid">{utilities.map(utility => <div key={utility.id}>
      <UtilityCard utility={utility} />
      {onDelete && utility.isMine === 1 && <Button variant="outline-danger" className="mt-1"
        aria-label={`Удалить услугу «${utility.name}»`} onClick={() => onDelete(utility.id)}>Удалить</Button>}
    </div>)}</div>
    {utilities.length === 0 && <Alert variant="light" role="status">По выбранному тарифу услуг нет. Передвиньте ползунок вправо и нажмите «Применить».</Alert>}
  </main>
}
