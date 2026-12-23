import { configureStore, createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { isAxiosError } from 'axios'
import { Api } from '../shared/api/generated'
import type { DsPublishUtilityRequest, DsUtility } from '../shared/api/generated'
import type { Utility } from '../entities/utility/model'
import { UTILITIES_MOCK } from '../entities/utility/mock'
import { nextUtilityId, selectUtilities } from '../entities/utility/model'
import { pagesMode } from '../shared/deployment'

const api = new Api({ baseURL: '/api', timeout: 5000 }).utilities
export const jwtKey = 'utilities.jwt'
export const authorization = (token: string | null) =>
  token ? { headers: { Authorization: `Bearer ${token}` } } : {}

export function requestError(error: unknown) {
  return {
    message: isAxiosError<{ error?: string }>(error)
      ? error.response?.data?.error || 'Не удалось выполнить запрос. Проверьте подключение к серверу.'
      : error instanceof Error ? error.message : 'Не удалось выполнить запрос.',
  }
}

interface State {
  token: string | null
  tariff: number | null
  items: Utility[]
  feed: Utility | null
  mock: boolean
  loading: number
  error: string | null
}

type ThunkConfig = { state: { utilities: State } }
const utilityThunk = createAsyncThunk.withTypes<ThunkConfig>()
const options = { serializeError: requestError }

function useMock(error: unknown, token: string | null) {
  return !token && isAxiosError(error) && (!error.response || error.response.status >= 500)
}

function mockFeed(id?: number, next?: boolean) {
  const target = id && next ? nextUtilityId(UTILITIES_MOCK, id) : id
  const feed = target ? UTILITIES_MOCK.find(item => item.id === target) ?? null : UTILITIES_MOCK[0]
  return { feed, mock: true }
}

export const fetchUtilities = utilityThunk('utilities/fetchUtilities', async (_, { getState, signal }) => {
  const { tariff, token } = getState().utilities
  if (pagesMode) return { items: selectUtilities(UTILITIES_MOCK, tariff), mock: true }
  try {
    const { data } = await api.utilitiesList({ tariff: tariff ?? undefined }, { ...authorization(token), signal })
    return { items: data as Utility[], mock: false }
  } catch (error) {
    if (signal.aborted || !useMock(error, token)) throw error
    return { items: selectUtilities(UTILITIES_MOCK, tariff), mock: true }
  }
}, options)

export const fetchUtilityFeed = utilityThunk('utilities/fetchUtilityFeed', async (
  { id, next }: { id?: number; next?: boolean }, { getState, signal },
) => {
  const { token } = getState().utilities
  if (pagesMode) return mockFeed(id, next)
  const params = { ...authorization(token), signal }
  try {
    const { data } = id ? await api.feedDetail(id, { next }, params) : await api.feedList(params)
    return { feed: data as Utility, mock: false }
  } catch (error) {
    if (signal.aborted || !useMock(error, token)) throw error
    return mockFeed(id, next)
  }
}, options)

export const fetchUtilityDraft = utilityThunk('utilities/fetchUtilityDraft', async (_, { getState, signal }) => {
  try {
    return (await api.draftList({ ...authorization(getState().utilities.token), signal })).data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null
    throw error
  }
}, options)

export const createUtilityDraft = utilityThunk('utilities/createUtilityDraft', async (
  data: { name: string; image?: File; video?: File }, { getState },
) => (await api.utilitiesCreate(data, authorization(getState().utilities.token))).data, options)

export const publishUtility = utilityThunk('utilities/publishUtility', async (
  { id, data }: { id: number; data: DsPublishUtilityRequest }, { getState },
) => (await api.utilitiesUpdate(id, data, authorization(getState().utilities.token))).data, options)

export const deleteUtility = utilityThunk('utilities/deleteUtility', async (id: number, { getState }) => {
  await api.utilitiesDelete(id, authorization(getState().utilities.token))
  return id
}, options)

export const likeUtility = utilityThunk('utilities/likeUtility', async (
  { id, value }: { id: number; value: 0 | 1 }, { getState },
) => ({ id, ...(await api.likeCreate(id, { value }, authorization(getState().utilities.token))).data }), options)

const initialState: State = {
  token: null, tariff: null, items: [], feed: null, mock: pagesMode, loading: 0, error: null,
}
const requests = [fetchUtilities, fetchUtilityFeed, fetchUtilityDraft, createUtilityDraft, publishUtility, deleteUtility, likeUtility] as const

const slice = createSlice({
  name: 'utilities',
  initialState,
  reducers: {
    setTariff(state, action: PayloadAction<number | null>) { state.tariff = action.payload },
    setToken(state, action: PayloadAction<string | null>) {
      state.token = action.payload
      if (!action.payload) state.tariff = null
    },
  },
  extraReducers: builder => builder
    .addCase(fetchUtilityFeed.pending, state => { state.feed = null })
    .addCase(fetchUtilities.fulfilled, (state, { payload }) => {
      Object.assign(state, payload)
    })
    .addCase(fetchUtilityFeed.fulfilled, (state, { payload }) => {
      Object.assign(state, payload)
    })
    .addCase(deleteUtility.fulfilled, (state, { payload }) => {
      state.items = state.items.filter(item => item.id !== payload)
    })
    .addCase(likeUtility.fulfilled, (state, { payload }) => {
      if (state.feed?.id === payload.id) Object.assign(state.feed, payload)
    })
    .addMatcher(isAnyOf(...requests.map(request => request.pending)), state => {
      state.loading++
      state.error = null
    })
    .addMatcher(isAnyOf(...requests.map(request => request.fulfilled)), state => { state.loading-- })
    .addMatcher(isAnyOf(...requests.map(request => request.rejected)), (state, action) => {
      state.loading--
      if (!action.meta.aborted) state.error = action.error.message ?? 'Ошибка запроса'
    }),
})

export const { setTariff, setToken } = slice.actions
export const store = configureStore({ reducer: { utilities: slice.reducer } })
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type UtilityDraft = DsUtility
