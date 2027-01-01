import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { createCompany, getCompanies, updateCompany } from '../api/companies.api'

export const companyKeys = { all: ['companies'] }

// The largest page the API gives; enough to fill a drop-down.
const ALL_ON_ONE_PAGE = 500

export const useCompanyPage = ({ searchText, pageNumber, pageSize }) =>
  useQuery({
    queryKey: [...companyKeys.all, { searchText, pageNumber, pageSize }],
    queryFn: ({ signal }) => getCompanies({ searchText, pageNumber, pageSize, signal }),
    placeholderData: keepPreviousData,
  })

export const useCompanyOptions = () =>
  useQuery({
    queryKey: [...companyKeys.all, 'options'],
    queryFn: async ({ signal }) => (await getCompanies({ pageNumber: 1, pageSize: ALL_ON_ONE_PAGE, signal })).items,
  })

export const useSaveCompany = () =>
  useListMutation(
    ({ companyId, values }) =>
      // The update endpoint takes the id from the URL.
      companyId ? updateCompany(companyId, values) : createCompany(values),
    companyKeys.all,
  )
