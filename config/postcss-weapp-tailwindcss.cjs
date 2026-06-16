const { createStyleHandler } = require('@weapp-tailwindcss/postcss')

module.exports = function postcssWeappTailwindcss(options = {}) {
  return createStyleHandler(options)
}
