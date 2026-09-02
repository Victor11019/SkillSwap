import { describe, expect, it } from 'vitest'
import filtersReducer, {
  setSortBy,
  setGenderFilter,
  toggleCityFilter,
  setSearch,
  toggleCategoryFilter,
  resetFilters,
  selectActiveFiltersCount,
  type FiltersState,
} from './FiltersSlice'

const initialState: FiltersState = {
  sortBy: 'newest',
  genderFilter: 'doesntMatter',
  cityFilter: [],
  typeFilter: 'all',
  categoryFilter: [],
  search: '',
}

describe('FiltersSlice: экшены без прямого UI-покрытия', () => {
  it('возвращает начальное состояние по умолчанию', () => {
    expect(filtersReducer(undefined, { type: 'unknown' })).toEqual(initialState)
  })

  it('setSortBy переключает сортировку', () => {
    const state = filtersReducer(initialState, setSortBy('oldest'))
    expect(state.sortBy).toBe('oldest')
  })

  it('setGenderFilter меняет фильтр пола', () => {
    const state = filtersReducer(initialState, setGenderFilter('female'))
    expect(state.genderFilter).toBe('female')
  })

  it('toggleCityFilter добавляет и снимает город', () => {
    let state = filtersReducer(initialState, toggleCityFilter('moscow'))
    expect(state.cityFilter).toEqual(['moscow'])

    state = filtersReducer(state, toggleCityFilter('spb'))
    expect(state.cityFilter).toEqual(['moscow', 'spb'])

    state = filtersReducer(state, toggleCityFilter('moscow'))
    expect(state.cityFilter).toEqual(['spb'])
  })

  it('setSearch сохраняет строку поиска как есть', () => {
    const state = filtersReducer(initialState, setSearch('гитара'))
    expect(state.search).toBe('гитара')
  })

  it('sortBy и search не входят в selectActiveFiltersCount', () => {
    let state = filtersReducer(initialState, setSortBy('oldest'))
    state = filtersReducer(state, setSearch('гитара'))

    expect(selectActiveFiltersCount(state)).toBe(0)
  })

  it('cityFilter и genderFilter учитываются в счётчике активных фильтров', () => {
    let state = filtersReducer(initialState, toggleCityFilter('moscow'))
    expect(selectActiveFiltersCount(state)).toBe(1)

    state = filtersReducer(state, setGenderFilter('male'))
    expect(selectActiveFiltersCount(state)).toBe(2)
  })

  it('resetFilters возвращает всё к начальному состоянию, включая sortBy/search/city/gender', () => {
    let state = filtersReducer(initialState, setSortBy('oldest'))
    state = filtersReducer(state, setGenderFilter('female'))
    state = filtersReducer(state, toggleCityFilter('kazan'))
    state = filtersReducer(state, setSearch('текст'))
    state = filtersReducer(state, toggleCategoryFilter('team-management'))

    state = filtersReducer(state, resetFilters())

    expect(state).toEqual(initialState)
  })
})
