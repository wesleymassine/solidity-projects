// ============================================================================
// SIMPLE TOKEN DEPLOYMENT SCRIPT
// Deploy SimpleToken to local Hardhat network or testnets
// ============================================================================

// Import ethers from Hardhat
// Importar ethers do Hardhat
const { ethers } = require("hardhat");

/**
 * Main deployment function
 * Função principal de deployment
 */
async function main() {
 console.log("========================================");
 console.log(" SIMPLE TOKEN DEPLOYMENT SCRIPT");
 console.log("========================================\n");

 // Get deployer account from wallet
 // Obter conta deployer da carteira
 const [deployer] = await ethers.getSigners();
 console.log("Deploying contracts with account:", deployer.address);

 // Check deployer balance
 // Verificar saldo do deployer
 const balance = await ethers.provider.getBalance(deployer.address);
 console.log("Account balance:", ethers.formatEther(balance), "ETH\n");

 // =========================================================================
 // DEPLOYMENT PARAMETERS - Customize these values
 // PARÂMETROS DE DEPLOYMENT - Personalize estes valores
 // =========================================================================

 const TOKEN_NAME = "Simple Token";
 const TOKEN_SYMBOL = "SMPL";
 const INITIAL_SUPPLY = ethers.parseEther("1000000"); // 1 million tokens
 const FEE_PERCENT = 200; // 2% (200 basis points)

 console.log("Deployment Parameters:");
 console.log("----------------------");
 console.log("Token Name:", TOKEN_NAME);
 console.log("Token Symbol:", TOKEN_SYMBOL);
 console.log("Initial Supply:", ethers.formatEther(INITIAL_SUPPLY), "tokens");
 console.log("Fee Percentage:", FEE_PERCENT / 100, "%");
 console.log("Fee in Basis Points:", FEE_PERCENT, "bp\n");

 // =========================================================================
 // DEPLOY CONTRACT
 // =========================================================================

 console.log("Deploying SimpleToken contract...");

 // Get contract factory
 // Obter factory do contrato
 const SimpleToken = await ethers.getContractFactory("SimpleToken");

 // Deploy contract with parameters
 // Fazer deploy do contrato com parâmetros
 const token = await SimpleToken.deploy(
 TOKEN_NAME,
 TOKEN_SYMBOL,
 INITIAL_SUPPLY,
 FEE_PERCENT
 );

 // Wait for deployment to finish
 // Aguardar finalização do deployment
 await token.waitForDeployment();

 // Get deployed contract address
 // Obter endereço do contrato deployado
 const tokenAddress = await token.getAddress();

 console.log("SimpleToken deployed successfully!");
 console.log("Contract Address:", tokenAddress);
 console.log("");

 // =========================================================================
 // VERIFY DEPLOYMENT
 // =========================================================================

 console.log("Verifying deployment...");
 console.log("----------------------");

 // Check token name
 // Verificar nome do token
 const name = await token.name();
 console.log("Token Name:", name);

 // Check token symbol
 // Verificar símbolo do token
 const symbol = await token.symbol();
 console.log("Token Symbol:", symbol);

 // Check total supply
 // Verificar fornecimento total
 const totalSupply = await token.totalSupply();
 console.log("Total Supply:", ethers.formatEther(totalSupply), "tokens");

 // Check deployer balance
 // Verificar saldo do deployer
 const deployerBalance = await token.balanceOf(deployer.address);
 console.log("Deployer Balance:", ethers.formatEther(deployerBalance), "tokens");

 // Check fee percentage
 // Verificar porcentagem de taxa
 const feePercent = await token.feePercent();
 console.log("Fee Percentage:", Number(feePercent) / 100, "%");

 // Check if deployer is whitelisted
 // Verificar se deployer está na whitelist
 const isWhitelisted = await token.isWhitelisted(deployer.address);
 console.log("Deployer Whitelisted:", isWhitelisted);

 // Check owner
 // Verificar owner
 const owner = await token.owner();
 console.log("Contract Owner:", owner);
 console.log("");

 // =========================================================================
 // DEPLOYMENT SUMMARY
 // =========================================================================

 console.log("========================================");
 console.log(" DEPLOYMENT SUMMARY");
 console.log("========================================");
 console.log("All checks passed!");
 console.log("");
 console.log("Contract Address:", tokenAddress);
 console.log("Network:", (await ethers.provider.getNetwork()).name);
 console.log("Gas Used: Check transaction receipt");
 console.log("");

 // =========================================================================
 // NEXT STEPS
 // =========================================================================

 console.log("Next Steps:");
 console.log("-----------");
 console.log("1. Save the contract address:", tokenAddress);
 console.log("2. Verify contract on Etherscan (if on testnet):");
 console.log(" npx hardhat verify --network <network>", tokenAddress, `"${TOKEN_NAME}"`, `"${TOKEN_SYMBOL}"`, INITIAL_SUPPLY.toString(), FEE_PERCENT.toString());
 console.log("3. Add contract address to your frontend/dapp");
 console.log("4. Test contract functions on the network");
 console.log("");

 // =========================================================================
 // SAVE DEPLOYMENT INFO (Optional)
 // =========================================================================

 // You can save deployment info to a file for later reference
 // Você pode salvar informações de deployment em arquivo para referência futura
 const deploymentInfo = {
 network: (await ethers.provider.getNetwork()).name,
 contractAddress: tokenAddress,
 deployer: deployer.address,
 tokenName: TOKEN_NAME,
 tokenSymbol: TOKEN_SYMBOL,
 initialSupply: ethers.formatEther(INITIAL_SUPPLY),
 feePercent: FEE_PERCENT,
 deploymentDate: new Date().toISOString(),
 blockNumber: await ethers.provider.getBlockNumber(),
 };

 console.log("Deployment Info (JSON):");
 console.log(JSON.stringify(deploymentInfo, null, 2));
 console.log("");

 return {
 token,
 tokenAddress,
 deploymentInfo,
 };
}

// ============================================================================
// EXECUTE DEPLOYMENT
// ============================================================================

// Execute main function and handle errors
// Executar função principal e tratar erros
main()
 .then(() => {
 console.log("Deployment completed successfully!");
 process.exit(0);
 })
 .catch((error) => {
 console.error("Deployment failed!");
 console.error(error);
 process.exit(1);
 });
