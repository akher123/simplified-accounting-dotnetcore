import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '@/test/server'
import { ApiError } from './ApiError'
import { configureHttpClient, httpClient } from './httpClient'

const api = (path) => `*/api/accounting${path}`
const ok = (result, extra) => HttpResponse.json({ result, isError: false, ...extra })
const fail = (status, errorMessage) => HttpResponse.json({ errorMessage, isError: true }, { status })
const signedIn = (onUnauthorized) => configureHttpClient({ tokenProvider: () => 'abc', onUnauthorized })

/** Captures the request the client sends to `path`. */
function capture(method, path) {
  const seen = {}
  server.use(
    http[method](api(path), async ({ request }) => {
      seen.url = new URL(request.url)
      seen.authorization = request.headers.get('Authorization')
      seen.body = await request.text()
      return ok(true)
    }),
  )
  return seen
}

describe('httpClient responses', () => {
  it('unwraps the result from the envelope', async () => {
    server.use(http.get(api('/currencies/get-currencies'), () => ok([{ currencyId: 1 }])))

    await expect(httpClient.get('/currencies/get-currencies')).resolves.toEqual([{ currencyId: 1 }])
  })

  it('keeps the total for lists', async () => {
    server.use(http.get(api('/companies/get-companies'), () => ok([{ companyId: 1 }], { total: 12 })))

    await expect(httpClient.getList('/companies/get-companies')).resolves.toEqual({
      items: [{ companyId: 1 }],
      total: 12,
    })
  })

  it('treats a 200 flagged as an error as a failure', async () => {
    server.use(http.get(api('/x'), () => fail(200, 'Nothing was saved.')))

    await expect(httpClient.get('/x')).rejects.toMatchObject({ messages: ['Nothing was saved.'] })
  })

  it('rejects a body that is not JSON', async () => {
    server.use(http.get(api('/x'), () => HttpResponse.html('<html></html>')))

    await expect(httpClient.get('/x')).rejects.toMatchObject({
      messages: ['The server returned an unexpected response.'],
    })
  })
})

describe('httpClient requests', () => {
  it('sends the bearer token', async () => {
    signedIn()
    const seen = capture('get', '/x')

    await httpClient.get('/x')

    expect(seen.authorization).toBe('Bearer abc')
  })

  it('omits the token when auth is off', async () => {
    signedIn()
    const seen = capture('post', '/auth/login')

    await httpClient.post('/auth/login', {}, { auth: false })

    expect(seen.authorization).toBeNull()
  })

  it('skips empty query values and formats dates', async () => {
    const seen = capture('get', '/x')

    await httpClient.get('/x', {
      params: { searchText: '', supplierId: undefined, status: null, page: 0, fromDate: new Date(2027, 0, 1) },
    })

    expect(seen.url.search).toBe('?page=0&fromDate=2027-01-01')
  })

  it('sends dates in a body as the local calendar date', async () => {
    const seen = capture('post', '/x')

    await httpClient.post('/x', { billDate: new Date(2027, 0, 1, 0, 30), lines: [{ date: new Date(2027, 1, 2) }] })

    expect(JSON.parse(seen.body)).toEqual({ billDate: '2027-01-01', lines: [{ date: '2027-02-02' }] })
  })
})

describe('httpClient errors', () => {
  it('splits validation messages into a list', async () => {
    server.use(http.post(api('/x'), () => fail(400, 'Name is required.<br>Code is required.')))

    await expect(httpClient.post('/x', {})).rejects.toMatchObject({
      status: 400,
      messages: ['Name is required.', 'Code is required.'],
    })
  })

  it('explains an empty 403', async () => {
    server.use(http.get(api('/x'), () => new HttpResponse(null, { status: 403 })))

    const error = await httpClient.get('/x').catch((caught) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error.messages).toEqual(['You do not have permission to do this.'])
  })

  it('ends the session when a token is rejected', async () => {
    const onUnauthorized = vi.fn()
    signedIn(onUnauthorized)
    server.use(http.get(api('/x'), () => new HttpResponse(null, { status: 401 })))

    await expect(httpClient.get('/x')).rejects.toMatchObject({ status: 401 })
    expect(onUnauthorized).toHaveBeenCalledOnce()
  })

  it('does not end the session for a failed login', async () => {
    const onUnauthorized = vi.fn()
    signedIn(onUnauthorized)
    server.use(http.post(api('/auth/login'), () => fail(401, 'Invalid user name or password.')))

    await expect(httpClient.post('/auth/login', {}, { auth: false })).rejects.toMatchObject({
      messages: ['Invalid user name or password.'],
    })
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it('reports an unreachable server as status 0', async () => {
    server.use(http.get(api('/x'), () => HttpResponse.error()))

    await expect(httpClient.get('/x')).rejects.toMatchObject({ name: 'ApiError', status: 0 })
  })

  it('lets a cancelled request stay an AbortError', async () => {
    server.use(http.get(api('/x'), () => ok(true)))
    const controller = new AbortController()
    controller.abort()

    await expect(httpClient.get('/x', { signal: controller.signal })).rejects.toMatchObject({ name: 'AbortError' })
  })
})

describe('httpClient downloads', () => {
  it('returns the file and its name', async () => {
    server.use(
      http.get(api('/reports/get-trial-balance-report'), () =>
        new HttpResponse('%PDF', {
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': "attachment; filename=TrialBalance.pdf; filename*=UTF-8''TrialBalance.pdf",
          },
        }),
      ),
    )

    const file = await httpClient.download('/reports/get-trial-balance-report')

    expect(file.fileName).toBe('TrialBalance.pdf')
    await expect(file.blob.text()).resolves.toBe('%PDF')
  })

  it('surfaces the API message when there is no report data', async () => {
    server.use(http.get(api('/reports/x'), () => fail(404, 'No report data for the selected filters.')))

    await expect(httpClient.download('/reports/x')).rejects.toMatchObject({
      status: 404,
      messages: ['No report data for the selected filters.'],
    })
  })
})
