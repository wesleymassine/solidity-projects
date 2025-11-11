// ============================================================================
// SIMPLE TOKEN - COMPREHENSIVE TEST SUITE
// Testing all functionality from basic to advanced scenarios
// ============================================================================

// Import testing utilities from Hardhat
// Importar utilitários de teste do Hardhat
const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

// ============================================================================
// TEST SUITE
// ============================================================================

describe("SimpleToken", function () {
 // ==========================================================================
 // FIXTURES - Reusable deployment setup
 // ==========================================================================

 /**
 * Deploy SimpleToken with default parameters
 * Fazer deploy do SimpleToken com parâmetros padrão
 */
 async function deploySimpleTokenFixture() {
 // Get test accounts from Hardhat network
 // Obter contas de teste da rede Hardhat
 const [owner, addr1, addr2, addr3] = await ethers.getSigners();

 // Deploy contract parameters
 // Parâmetros de deploy do contrato
 const NAME = "Simple Token";
 const SYMBOL = "SMPL";
 const INITIAL_SUPPLY = ethers.parseEther("1000000"); // 1 million tokens
 const FEE_PERCENT = 200; // 2% (200 basis points)

 // Deploy SimpleToken contract
 // Fazer deploy do contrato SimpleToken
 const SimpleToken = await ethers.getContractFactory("SimpleToken");
 const token = await SimpleToken.deploy(NAME, SYMBOL, INITIAL_SUPPLY, FEE_PERCENT);

 return { token, owner, addr1, addr2, addr3, NAME, SYMBOL, INITIAL_SUPPLY, FEE_PERCENT };
 }

 /**
 * Deploy token with custom fee percentage
 * Fazer deploy do token com porcentagem de taxa customizada
 */
 async function deployWithCustomFee(customFeePercent) {
 const [owner, addr1, addr2] = await ethers.getSigners();
 const SimpleToken = await ethers.getContractFactory("SimpleToken");
 const token = await SimpleToken.deploy(
 "Simple Token",
 "SMPL",
 ethers.parseEther("1000000"),
 customFeePercent
 );
 return { token, owner, addr1, addr2 };
 }

 // ==========================================================================
 // 1. DEPLOYMENT TESTS
 // ==========================================================================

 describe("Deployment", function () {
 it("Should set the correct token name and symbol", async function () {
 // Load fixture to deploy contract
 // Carregar fixture para fazer deploy do contrato
 const { token, NAME, SYMBOL } = await loadFixture(deploySimpleTokenFixture);

 // Check token name and symbol
 // Verificar nome e símbolo do token
 expect(await token.name()).to.equal(NAME);
 expect(await token.symbol()).to.equal(SYMBOL);
 });

 it("Should mint initial supply to deployer", async function () {
 const { token, owner, INITIAL_SUPPLY } = await loadFixture(deploySimpleTokenFixture);

 // Check owner balance equals initial supply
 // Verificar que saldo do owner é igual ao fornecimento inicial
 const ownerBalance = await token.balanceOf(owner.address);
 expect(ownerBalance).to.equal(INITIAL_SUPPLY);
 });

 it("Should set correct total supply", async function () {
 const { token, INITIAL_SUPPLY } = await loadFixture(deploySimpleTokenFixture);

 // Check total supply
 // Verificar fornecimento total
 expect(await token.totalSupply()).to.equal(INITIAL_SUPPLY);
 });

 it("Should set correct fee percentage", async function () {
 const { token, FEE_PERCENT } = await loadFixture(deploySimpleTokenFixture);

 // Check fee percentage
 // Verificar porcentagem de taxa
 expect(await token.feePercent()).to.equal(FEE_PERCENT);
 });

 it("Should add deployer to whitelist automatically", async function () {
 const { token, owner } = await loadFixture(deploySimpleTokenFixture);

 // Check owner is whitelisted
 // Verificar que owner está na whitelist
 expect(await token.whitelist(owner.address)).to.be.true;
 });

 it("Should set owner correctly", async function () {
 const { token, owner } = await loadFixture(deploySimpleTokenFixture);

 // Check owner address
 // Verificar endereço do owner
 expect(await token.owner()).to.equal(owner.address);
 });

 it("Should revert if fee percentage exceeds maximum", async function () {
 const [owner] = await ethers.getSigners();
 const SimpleToken = await ethers.getContractFactory("SimpleToken");

 // Try to deploy with fee > 10% (1000 basis points)
 // Tentar fazer deploy com taxa > 10% (1000 pontos base)
 await expect(
 SimpleToken.deploy(
 "Simple Token",
 "SMPL",
 ethers.parseEther("1000000"),
 1001 // 10.01% - exceeds MAX_FEE_PERCENT
 )
 ).to.be.revertedWithCustomError(SimpleToken, "FeePercentTooHigh");
 });

 it("Should initialize with no max transaction limit", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Check max transaction amount is 0 (no limit)
 // Verificar que valor máximo de transação é 0 (sem limite)
 expect(await token.maxTransactionAmount()).to.equal(0);
 });

 it("Should start unpaused", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Check contract is not paused
 // Verificar que contrato não está pausado
 expect(await token.paused()).to.be.false;
 });
 });

 // ==========================================================================
 // 2. TRANSFER TESTS
 // ==========================================================================

 describe("Transfers", function () {
 it("Should transfer tokens between accounts with fee deduction", async function () {
 const { token, owner, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Remove owner from whitelist to test fee
 // Remover owner da whitelist para testar taxa
 await token.removeFromWhitelist(owner.address);

 const transferAmount = ethers.parseEther("1000");
 const feeAmount = (transferAmount * 200n) / 10000n; // 2% fee
 const expectedReceived = transferAmount - feeAmount;

 // Transfer tokens
 // Transferir tokens
 await token.transfer(addr1.address, transferAmount);

 // Check balances
 // Verificar saldos
 const addr1Balance = await token.balanceOf(addr1.address);
 expect(addr1Balance).to.equal(expectedReceived);
 });

 it("Should not charge fee for whitelisted sender", async function () {
 const { token, owner, addr1 } = await loadFixture(deploySimpleTokenFixture);

 const transferAmount = ethers.parseEther("1000");

 // Owner is whitelisted by default
 // Owner está na whitelist por padrão
 await token.transfer(addr1.address, transferAmount);

 // Check addr1 received full amount (no fee)
 // Verificar que addr1 recebeu valor total (sem taxa)
 const addr1Balance = await token.balanceOf(addr1.address);
 expect(addr1Balance).to.equal(transferAmount);
 });

 it("Should not charge fee for whitelisted receiver", async function () {
 const { token, owner, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Remove owner from whitelist
 // Remover owner da whitelist
 await token.removeFromWhitelist(owner.address);

 // Add addr1 to whitelist
 // Adicionar addr1 à whitelist
 await token.addToWhitelist(addr1.address);

 const transferAmount = ethers.parseEther("1000");

 // Transfer to whitelisted address
 // Transferir para endereço na whitelist
 await token.transfer(addr1.address, transferAmount);

 // Check addr1 received full amount (no fee)
 // Verificar que addr1 recebeu valor total (sem taxa)
 const addr1Balance = await token.balanceOf(addr1.address);
 expect(addr1Balance).to.equal(transferAmount);
 });

 it("Should burn fee amount and update totalFeesBurned", async function () {
 const { token, owner, addr1, INITIAL_SUPPLY } = await loadFixture(deploySimpleTokenFixture);

 // Remove owner from whitelist
 // Remover owner da whitelist
 await token.removeFromWhitelist(owner.address);

 const transferAmount = ethers.parseEther("1000");
 const feeAmount = (transferAmount * 200n) / 10000n; // 2% fee

 // Get initial total supply
 // Obter fornecimento total inicial
 const initialSupply = await token.totalSupply();

 // Transfer tokens
 // Transferir tokens
 await token.transfer(addr1.address, transferAmount);

 // Check total supply decreased by fee amount
 // Verificar que fornecimento total diminuiu pelo valor da taxa
 const newSupply = await token.totalSupply();
 expect(newSupply).to.equal(initialSupply - feeAmount);

 // Check totalFeesBurned was updated
 // Verificar que totalFeesBurned foi atualizado
 expect(await token.totalFeesBurned()).to.equal(feeAmount);
 });

 it("Should emit FeeBurned event", async function () {
 const { token, owner, addr1 } = await loadFixture(deploySimpleTokenFixture);

 await token.removeFromWhitelist(owner.address);
 const transferAmount = ethers.parseEther("1000");
 const feeAmount = (transferAmount * 200n) / 10000n;

 // Check FeeBurned event is emitted
 // Verificar que evento FeeBurned é emitido
 await expect(token.transfer(addr1.address, transferAmount))
 .to.emit(token, "FeeBurned")
 .withArgs(owner.address, addr1.address, feeAmount, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));
 });

 it("Should revert transfer to zero address", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 const transferAmount = ethers.parseEther("100");

 // Try to transfer to zero address
 // Tentar transferir para endereço zero
 await expect(
 token.transfer(ethers.ZeroAddress, transferAmount)
 ).to.be.revertedWithCustomError(token, "TransferToZeroAddress");
 });

 it("Should revert transfer of zero amount", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Try to transfer zero tokens
 // Tentar transferir zero tokens
 await expect(
 token.transfer(addr1.address, 0)
 ).to.be.revertedWithCustomError(token, "ZeroAmount");
 });

 it("Should revert if transfer amount exceeds max transaction amount", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 const maxAmount = ethers.parseEther("500");
 const transferAmount = ethers.parseEther("600");

 // Set max transaction amount
 // Definir valor máximo de transação
 await token.setMaxTransactionAmount(maxAmount);

 // Try to transfer more than max
 // Tentar transferir mais que o máximo
 await expect(
 token.transfer(addr1.address, transferAmount)
 ).to.be.revertedWithCustomError(token, "TransactionAmountTooHigh");
 });
 });

 // ==========================================================================
 // 3. TRANSFER FROM TESTS (Allowance mechanism)
 // ==========================================================================

 describe("TransferFrom", function () {
 it("Should transfer tokens using allowance with fee", async function () {
 const { token, owner, addr1, addr2 } = await loadFixture(deploySimpleTokenFixture);

 await token.removeFromWhitelist(owner.address);

 const transferAmount = ethers.parseEther("1000");
 const feeAmount = (transferAmount * 200n) / 10000n;
 const expectedReceived = transferAmount - feeAmount;

 // Approve addr1 to spend tokens
 // Aprovar addr1 para gastar tokens
 await token.approve(addr1.address, transferAmount);

 // Transfer from owner to addr2 using addr1's allowance
 // Transferir de owner para addr2 usando allowance de addr1
 await token.connect(addr1).transferFrom(owner.address, addr2.address, transferAmount);

 // Check addr2 balance
 // Verificar saldo de addr2
 expect(await token.balanceOf(addr2.address)).to.equal(expectedReceived);
 });

 it("Should decrease allowance after transferFrom", async function () {
 const { token, owner, addr1, addr2 } = await loadFixture(deploySimpleTokenFixture);

 const approveAmount = ethers.parseEther("2000");
 const transferAmount = ethers.parseEther("1000");

 // Approve tokens
 // Aprovar tokens
 await token.approve(addr1.address, approveAmount);

 // Transfer using allowance
 // Transferir usando allowance
 await token.connect(addr1).transferFrom(owner.address, addr2.address, transferAmount);

 // Check remaining allowance
 // Verificar allowance restante
 const remainingAllowance = await token.allowance(owner.address, addr1.address);
 expect(remainingAllowance).to.equal(approveAmount - transferAmount);
 });
 });

 // ==========================================================================
 // 4. WHITELIST MANAGEMENT TESTS
 // ==========================================================================

 describe("Whitelist Management", function () {
 it("Should allow owner to add address to whitelist", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Add to whitelist
 // Adicionar à whitelist
 await token.addToWhitelist(addr1.address);

 // Check address is whitelisted
 // Verificar que endereço está na whitelist
 expect(await token.whitelist(addr1.address)).to.be.true;
 });

 it("Should emit WhitelistAdded event", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Check event is emitted
 // Verificar que evento é emitido
 await expect(token.addToWhitelist(addr1.address))
 .to.emit(token, "WhitelistAdded");
 });

 it("Should allow owner to remove address from whitelist", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Add then remove from whitelist
 // Adicionar e então remover da whitelist
 await token.addToWhitelist(addr1.address);
 await token.removeFromWhitelist(addr1.address);

 // Check address is not whitelisted
 // Verificar que endereço não está na whitelist
 expect(await token.whitelist(addr1.address)).to.be.false;
 });

 it("Should emit WhitelistRemoved event", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 await token.addToWhitelist(addr1.address);

 // Check event is emitted
 // Verificar que evento é emitido
 await expect(token.removeFromWhitelist(addr1.address))
 .to.emit(token, "WhitelistRemoved");
 });

 it("Should revert if non-owner tries to add to whitelist", async function () {
 const { token, addr1, addr2 } = await loadFixture(deploySimpleTokenFixture);

 // Try to add to whitelist from non-owner account
 // Tentar adicionar à whitelist de conta não-owner
 await expect(
 token.connect(addr1).addToWhitelist(addr2.address)
 ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
 });

 it("Should revert if trying to whitelist zero address", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Try to whitelist zero address
 // Tentar adicionar endereço zero à whitelist
 await expect(
 token.addToWhitelist(ethers.ZeroAddress)
 ).to.be.revertedWithCustomError(token, "InvalidAddress");
 });
 });

 // ==========================================================================
 // 5. FEE MANAGEMENT TESTS
 // ==========================================================================

 describe("Fee Management", function () {
 it("Should allow owner to change fee percentage", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 const newFeePercent = 300; // 3%

 // Change fee percentage
 // Mudar porcentagem de taxa
 await token.setFeePercent(newFeePercent);

 // Check new fee percentage
 // Verificar nova porcentagem de taxa
 expect(await token.feePercent()).to.equal(newFeePercent);
 });

 it("Should emit FeePercentChanged event", async function () {
 const { token, FEE_PERCENT } = await loadFixture(deploySimpleTokenFixture);

 const newFeePercent = 300;

 // Check event is emitted with correct parameters
 // Verificar que evento é emitido com parâmetros corretos
 await expect(token.setFeePercent(newFeePercent))
 .to.emit(token, "FeePercentChanged")
 .withArgs(FEE_PERCENT, newFeePercent, await ethers.provider.getBlock('latest').then(b => b.timestamp + 1));
 });

 it("Should revert if new fee exceeds maximum", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Try to set fee > 10%
 // Tentar definir taxa > 10%
 await expect(
 token.setFeePercent(1001)
 ).to.be.revertedWithCustomError(token, "FeePercentTooHigh");
 });

 it("Should allow setting fee to zero", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Set fee to 0%
 // Definir taxa para 0%
 await token.setFeePercent(0);

 expect(await token.feePercent()).to.equal(0);
 });

 it("Should revert if non-owner tries to change fee", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Try to change fee from non-owner account
 // Tentar mudar taxa de conta não-owner
 await expect(
 token.connect(addr1).setFeePercent(300)
 ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
 });
 });

 // ==========================================================================
 // 6. MAX TRANSACTION AMOUNT TESTS
 // ==========================================================================

 describe("Max Transaction Amount", function () {
 it("Should allow owner to set max transaction amount", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 const maxAmount = ethers.parseEther("10000");

 // Set max transaction amount
 // Definir valor máximo de transação
 await token.setMaxTransactionAmount(maxAmount);

 expect(await token.maxTransactionAmount()).to.equal(maxAmount);
 });

 it("Should emit MaxTransactionAmountChanged event", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 const maxAmount = ethers.parseEther("10000");

 // Check event is emitted
 // Verificar que evento é emitido
 await expect(token.setMaxTransactionAmount(maxAmount))
 .to.emit(token, "MaxTransactionAmountChanged");
 });

 it("Should allow removing limit by setting to zero", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Set limit then remove it
 // Definir limite e então removê-lo
 await token.setMaxTransactionAmount(ethers.parseEther("5000"));
 await token.setMaxTransactionAmount(0);

 expect(await token.maxTransactionAmount()).to.equal(0);
 });

 it("Should revert if non-owner tries to set max amount", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Try to set max amount from non-owner account
 // Tentar definir valor máximo de conta não-owner
 await expect(
 token.connect(addr1).setMaxTransactionAmount(ethers.parseEther("5000"))
 ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
 });
 });

 // ==========================================================================
 // 7. PAUSABLE TESTS
 // ==========================================================================

 describe("Pausable", function () {
 it("Should allow owner to pause transfers", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Pause contract
 // Pausar contrato
 await token.pause();

 expect(await token.paused()).to.be.true;
 });

 it("Should prevent transfers when paused", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Pause contract
 // Pausar contrato
 await token.pause();

 // Try to transfer while paused
 // Tentar transferir enquanto pausado
 await expect(
 token.transfer(addr1.address, ethers.parseEther("100"))
 ).to.be.revertedWithCustomError(token, "EnforcedPause");
 });

 it("Should allow owner to unpause", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 // Pause then unpause
 // Pausar e então despausar
 await token.pause();
 await token.unpause();

 expect(await token.paused()).to.be.false;
 });

 it("Should allow transfers after unpause", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Pause then unpause
 // Pausar e então despausar
 await token.pause();
 await token.unpause();

 // Transfer should work now
 // Transferência deve funcionar agora
 await expect(
 token.transfer(addr1.address, ethers.parseEther("100"))
 ).to.not.be.reverted;
 });

 it("Should revert if non-owner tries to pause", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Try to pause from non-owner account
 // Tentar pausar de conta não-owner
 await expect(
 token.connect(addr1).pause()
 ).to.be.revertedWithCustomError(token, "OwnableUnauthorizedAccount");
 });
 });

 // ==========================================================================
 // 8. VIEW FUNCTIONS TESTS
 // ==========================================================================

 describe("View Functions", function () {
 it("Should calculate fee correctly", async function () {
 const { token } = await loadFixture(deploySimpleTokenFixture);

 const amount = ethers.parseEther("1000");
 const expectedFee = (amount * 200n) / 10000n; // 2%
 const expectedTransfer = amount - expectedFee;

 // Call calculateFee view function
 // Chamar função view calculateFee
 const [feeAmount, transferAmount] = await token.calculateFee(amount);

 expect(feeAmount).to.equal(expectedFee);
 expect(transferAmount).to.equal(expectedTransfer);
 });

 it("Should return correct whitelist status", async function () {
 const { token, owner, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Check owner is whitelisted
 // Verificar que owner está na whitelist
 expect(await token.isWhitelisted(owner.address)).to.be.true;

 // Check addr1 is not whitelisted
 // Verificar que addr1 não está na whitelist
 expect(await token.isWhitelisted(addr1.address)).to.be.false;
 });

 it("Should return correct contract info", async function () {
 const { token, NAME, SYMBOL, INITIAL_SUPPLY, FEE_PERCENT } = await loadFixture(deploySimpleTokenFixture);

 // Get contract info
 // Obter informações do contrato
 const [name, symbol, totalSupply, feePercent, maxTxAmount, totalBurned] =
 await token.getContractInfo();

 expect(name).to.equal(NAME);
 expect(symbol).to.equal(SYMBOL);
 expect(totalSupply).to.equal(INITIAL_SUPPLY);
 expect(feePercent).to.equal(FEE_PERCENT);
 expect(maxTxAmount).to.equal(0);
 expect(totalBurned).to.equal(0);
 });
 });

 // ==========================================================================
 // 9. EDGE CASES AND COMPLEX SCENARIOS
 // ==========================================================================

 describe("Edge Cases", function () {
 it("Should handle multiple transfers correctly", async function () {
 const { token, owner, addr1, addr2 } = await loadFixture(deploySimpleTokenFixture);

 await token.removeFromWhitelist(owner.address);

 const transferAmount = ethers.parseEther("100");

 // Multiple transfers
 // Múltiplas transferências
 await token.transfer(addr1.address, transferAmount);
 await token.transfer(addr2.address, transferAmount);

 // Check both addresses received correct amounts
 // Verificar que ambos endereços receberam valores corretos
 const feeAmount = (transferAmount * 200n) / 10000n;
 const expectedReceived = transferAmount - feeAmount;

 expect(await token.balanceOf(addr1.address)).to.equal(expectedReceived);
 expect(await token.balanceOf(addr2.address)).to.equal(expectedReceived);
 });

 it("Should accumulate total fees burned over multiple transfers", async function () {
 const { token, owner, addr1, addr2 } = await loadFixture(deploySimpleTokenFixture);

 await token.removeFromWhitelist(owner.address);

 const transferAmount = ethers.parseEther("100");
 const feePerTransfer = (transferAmount * 200n) / 10000n;

 // Make 3 transfers
 // Fazer 3 transferências
 await token.transfer(addr1.address, transferAmount);
 await token.transfer(addr2.address, transferAmount);
 await token.transfer(addr1.address, transferAmount);

 // Check total fees burned
 // Verificar total de taxas queimadas
 expect(await token.totalFeesBurned()).to.equal(feePerTransfer * 3n);
 });

 it("Should work with different fee percentages", async function () {
 // Test with 5% fee
 // Testar com taxa de 5%
 const { token, owner, addr1 } = await deployWithCustomFee(500);

 await token.removeFromWhitelist(owner.address);

 const transferAmount = ethers.parseEther("1000");
 const expectedFee = (transferAmount * 500n) / 10000n; // 5%
 const expectedReceived = transferAmount - expectedFee;

 await token.transfer(addr1.address, transferAmount);

 expect(await token.balanceOf(addr1.address)).to.equal(expectedReceived);
 });

 it("Should handle transfers with zero fee correctly", async function () {
 const { token, owner, addr1 } = await deployWithCustomFee(0);

 await token.removeFromWhitelist(owner.address);

 const transferAmount = ethers.parseEther("1000");

 // Transfer with 0% fee
 // Transferir com taxa de 0%
 await token.transfer(addr1.address, transferAmount);

 // Should receive full amount
 // Deve receber valor total
 expect(await token.balanceOf(addr1.address)).to.equal(transferAmount);
 });
 });

 // ==========================================================================
 // 10. GAS OPTIMIZATION TESTS (Optional but good practice)
 // ==========================================================================

 describe("Gas Optimization", function () {
 it("Should use custom errors for gas efficiency", async function () {
 const { token, addr1 } = await loadFixture(deploySimpleTokenFixture);

 // Custom errors are more gas efficient than require strings
 // Erros customizados são mais eficientes em gas que strings em require
 await expect(
 token.transfer(ethers.ZeroAddress, ethers.parseEther("100"))
 ).to.be.revertedWithCustomError(token, "TransferToZeroAddress");
 });
 });
});
