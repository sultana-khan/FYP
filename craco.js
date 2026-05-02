const path = require('path');

module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      // Resolve fallback for polyfills
      webpackConfig.resolve.fallback = {
        ...webpackConfig.resolve.fallback,
        "process/browser": require.resolve("process/browser"),
        "buffer": require.resolve("buffer"),
        "stream": require.resolve("stream-browserify"),
        "util": require.resolve("util"),
        "assert": require.resolve("assert"),
        "http": require.resolve("stream-http"),
        "https": require.resolve("https-browserify"),
        "os": require.resolve("os-browserify/browser"),
        "path": require.resolve("path-browserify"),
        "crypto": require.resolve("crypto-browserify")
      }}}};
