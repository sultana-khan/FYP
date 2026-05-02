// smart-contract/migrations/2_deploy_product_tracker.js

const ProductTracker = artifacts.require("ProductTracker");

// This function will deploy the ProductTracker contract.
// It receives the 'deployer' object from Truffle, and now also the 'network' and 'accounts' objects.
module.exports = function (deployer, network, accounts) {
    // For verification, you can log the account used for deployment.
    console.log("Deploying ProductTracker contract from account:", accounts[0]);

    // This command tells Truffle to deploy the ProductTracker contract.
    // The '{ from: accounts[0] }' part specifies which account should send the transaction.
    deployer.deploy(ProductTracker, { from: accounts[0] });
};