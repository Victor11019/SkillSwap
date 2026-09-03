import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { CityKey } from '@/shared/lib/cities'
import type { SubcategoryKey } from '@/shared/lib/categories'
export type SortByOption = 'newest' | 'oldest'
export type GenderFilterOption = 'doesntMatter' | 'male' | 'female'
export type TypeFilterOption = 'all' | 'wantToLearn' | 'wantToTeach'
export type FiltersState = {
  sortBy: SortByOption
  genderFilter: GenderFilterOption
  cityFilter: CityKey[]
  typeFilter: TypeFilterOption
  categoryFilter: SubcategoryKey[]
  search: string
}
const initialState: FiltersState = {
  sortBy: 'newest',
  genderFilter: 'doesntMatter',
  cityFilter: [],
  typeFilter: 'all',
  categoryFilter: [],
  search: '',
}
const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setSortBy(state, action: PayloadAction<SortByOption>) {
      state.sortBy = action.payload
    },
    setGenderFilter(state, action: PayloadAction<GenderFilterOption>) {
      state.genderFilter = action.payload
    },
    toggleCityFilter(state, action: PayloadAction<CityKey>) {
      const index = state.cityFilter.indexOf(action.payload)
      if (index !== -1) {
        state.cityFilter.splice(index, 1)
      } else {
        state.cityFilter.push(action.payload)
      }
    },
    setTypeFilter(state, action: PayloadAction<TypeFilterOption>) {
      state.typeFilter = action.payload
    },
    toggleCategoryFilter(state, action: PayloadAction<SubcategoryKey>) {
      const index = state.categoryFilter.indexOf(action.payload)
      if (index !== -1) {
        state.categoryFilter.splice(index, 1)
      } else {
        state.categoryFilter.push(action.payload)
      }
    },
    // клик по чекбоксу категории: если выбраны все подкатегории — снимаем группу целиком,
    // иначе добираем недостающие (частичный выбор превращается в полный)
    toggleCategoryGroup(state, action: PayloadAction<SubcategoryKey[]>) {
      const subKeys = action.payload
      const allSelected = subKeys.every((key) => state.categoryFilter.includes(key))
      if (allSelected) {
        state.categoryFilter = state.categoryFilter.filter((key) => !subKeys.includes(key))
      } else {
        subKeys.forEach((key) => {
          if (!state.categoryFilter.includes(key)) {
            state.categoryFilter.push(key)
          }
        })
      }
    },
    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload
    },
    // в отличие от toggleCategoryFilter/toggleCategoryGroup (сайдбар, накопительный выбор) -
    // это замена целиком, для перехода "открыть каталог с этой категорией" из шапки
    setCategoryFilter(state, action: PayloadAction<SubcategoryKey[]>) {
      state.categoryFilter = action.payload
    },
    resetFilters() {
      return initialState
    },
  },
})
export const {
  setSortBy,
  setGenderFilter,
  toggleCityFilter,
  setTypeFilter,
  toggleCategoryFilter,
  toggleCategoryGroup,
  setCategoryFilter,
  setSearch,
  resetFilters,
} = filtersSlice.actions
// Счётчик для заголовка «Фильтры (N)»: каждый активный чекбокс — единица,
// радио считается только когда уведено со значения по умолчанию.
// Сортировка и поиск — не фильтры сайдбара и в счётчик не входят.
export const selectActiveFiltersCount = (state: FiltersState): number =>
  (state.typeFilter !== initialState.typeFilter ? 1 : 0) +
  state.categoryFilter.length +
  (state.genderFilter !== initialState.genderFilter ? 1 : 0) +
  state.cityFilter.length
export default filtersSlice.reducer
