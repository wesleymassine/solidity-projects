// Hardhat Toolbox - includes ethers.js, chai, testing utilities
require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.33",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200, // Optimize for deployment cost vs runtime cost
        // Otimiza o custo de deployment vs custo de execução
      },
    },
  },
  networks: {
    // Local Hardhat network for development
    // Rede local Hardhat para desenvolvimento
    hardhat: {
      chainId: 31337,
    },
    // Sepolia testnet configuration (add private key in .env file)
    // Configuração da testnet Sepolia (adicionar chave privada no arquivo .env)
    // sepolia: {
    //   url: process.env.SEPOLIA_RPC_URL || "",
    //   accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    //   chainId: 11155111,
    // },
  },
  // Gas reporter for optimization analysis
  // Reporter de gas para análise de otimização
  gasReporter: {
    enabled: process.env.REPORT_GAS === "true",
    currency: "USD",
    coinmarketcap: process.env.COINMARKETCAP_API_KEY,
  },
  // Etherscan verification configuration
  // Configuração de verificação no Etherscan
  etherscan: {
    apiKey: process.env.ETHERSCAN_API_KEY,
  },
};   
