import { httpClient } from '@/shared/api'

// The server searches code and name, and returns one page plus the number of matches.
export const getCompanies = ({ searchText, pageNumber, pageSize, signal }) =>
  httpClient.getList('/companies/get-companies', { params: { searchText, pageNumber, pageSize }, signal })

export const createCompany = (company) => httpClient.post('/companies/create-company', company)

export const updateCompany = (companyId, company) => httpClient.put(`/companies/update-company/${companyId}`, company)

export const deleteCompany = (companyId) => httpClient.delete(`/companies/delete-company/${companyId}`)
