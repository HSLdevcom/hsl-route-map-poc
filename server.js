const fs = require("fs")
const path = require("path")
const express = require("express")
const env = require("./constants")

const app = express()

// Browser libraries are installed from npm and served from here, so the page
// does not depend on third-party CDNs being up.
const packageDir = (name) => path.dirname(require.resolve(`${name}/package.json`))
const vendor = {
  "maplibre-gl": "dist",
  lodash: "",
  "js-datepicker": "dist",
  moment: "min",
}
for (const [name, subdir] of Object.entries(vendor)) {
  app.use(`/vendor/${name}`, express.static(path.join(packageDir(name), subdir)))
}

!env.DIGITRANSIT_APIKEY &&
  console.warn("Missing Digitransit apikey. The map might not work correctly.")

app.get("/", function (req, res) {
  res.set("Content-Type", "text/html")
  const index = fs.readFileSync(path.join(__dirname, "index.html"), "utf8")
  res.send(index)
})

app.get("/index.js", function (req, res) {
  res.set("Content-Type", "application/javascript")
  let js = fs.readFileSync(path.join(__dirname, "index.js"), "utf8")

  for (const [name, value] of Object.entries(env)) {
    js = js.replace(new RegExp(`(\${)*(process\.env\.${name})(})*`, "gm"), `$1"${value}"$3`)
  }

  res.send(js)
})

app.get("/style.json/:date", function (req, res) {
  const style = require("hsl-map-style").generateStyle({
    sourcesUrl: env.DIGITRANSIT_URL,
    ...(env.DIGITRANSIT_APIKEY && {
      // Add parameter if apikey was given
      queryParams: [
        {
          url: env.DIGITRANSIT_URL,
          name: "digitransit-subscription-key",
          value: env.DIGITRANSIT_APIKEY,
        },
      ],
    }),
    components: {
      text_fisv: {enabled: true},
      routes: {enabled: true},
      stops: {enabled: true},
      citybikes: {enabled: true},
      icons: {enabled: true},
      print: {enabled: false},
      municipal_borders: {enabled: true},
    },
    joreDate: req.params.date,
  })

  res.set("Content-Type", "application/json")
  res.send(style)
})

app.get("/health", (req, res) => {
  res.sendStatus(200)
})

module.exports = app

if (require.main === module) {
  const port = env.PORT || 3000

  app.listen(port, function () {
    console.log(`Listening at localhost:${port}`)
  })
}
