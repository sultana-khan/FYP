// config-overrides.js
const webpack = require('webpack');

module.exports = function override(config, env) {
    // Add the Fallback plugin
    config.resolve.fallback = {
        ...config.resolve.fallback,
        "process/browser": require.resolve("process/browser"),
        "assert": require.resolve("assert")
    };

    // Add the Process/Browser plugin
    config.plugins = [
        ...config.plugins,
        new webpack.ProvidePlugin({
            process: 'process/browser',
            Buffer: ['buffer', 'Buffer'],
        }),
    ];

    return config;
};