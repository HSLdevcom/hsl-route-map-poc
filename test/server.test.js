const {describe, it, before, after} = require("node:test")
const assert = require("node:assert/strict")

// Set before server.js loads constants.js. dotenv is not loaded in tests.
process.env.GRAPHQL_URL = "https://example.test/jore/graphql"
process.env.LINK_URL = "https://example.test"
process.env.DIGITRANSIT_URL = "https://cdn.example.test/"
process.env.DIGITRANSIT_APIKEY = "test-key"

const app = require("../server")

// Smoke tests for the HTTP layer. No external services are called.
describe("route map server", () => {
  let server
  let baseUrl

  before(async () => {
    server = app.listen(0)
    await new Promise((resolve) => {
      server.once("listening", resolve)
    })
    baseUrl = `http://127.0.0.1:${server.address().port}`
  })

  after(async () => {
    await new Promise((resolve) => {
      server.close(resolve)
    })
  })

  it("answers the health check", async () => {
    const res = await fetch(`${baseUrl}/health`)
    assert.equal(res.status, 200)
  })

  it("serves index.html", async () => {
    const res = await fetch(`${baseUrl}/`)
    assert.equal(res.status, 200)
    assert.match(res.headers.get("content-type"), /text\/html/)
    assert.match(await res.text(), /<script[^>]+index\.js/)
  })

  it("injects env values into index.js", async () => {
    const res = await fetch(`${baseUrl}/index.js`)
    assert.equal(res.status, 200)
    assert.match(res.headers.get("content-type"), /application\/javascript/)
    const js = await res.text()
    assert.doesNotMatch(js, /process\.env\./)
    assert.match(js, /const GRAPHQL_URL = "https:\/\/example\.test\/jore\/graphql"/)
    assert.match(js, /const DIGITRANSIT_APIKEY = "test-key"/)
  })

  it("generates a style for the given date", async () => {
    const res = await fetch(`${baseUrl}/style.json/2026-01-01`)
    assert.equal(res.status, 200)
    assert.match(res.headers.get("content-type"), /application\/json/)
    const style = await res.json()
    assert.equal(style.version, 8)
    assert.ok(style.sources.routes, "routes source is present")
    assert.match(JSON.stringify(style.sources), /2026-01-01/)
    assert.match(JSON.stringify(style.sources), /digitransit-subscription-key=test-key/)
  })
})
